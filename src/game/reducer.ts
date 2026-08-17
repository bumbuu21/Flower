import { CONFIG } from '../data/config'
import { pickCustomer, pickLine } from '../data/customers'
import { MAX_PER_FLOWER } from '../data/flowers'
import { pickRecipe } from '../data/recipes'
import type {
  ActiveCustomer,
  FlowerId,
  MatchKind,
  Phase,
  Popup,
  RibbonId,
  WrappingId,
} from '../types'
import { emptyFlowerCounts, matchBouquet, totalFlowers } from '../utils/recipeMatcher'
import { computeScore, patienceFraction } from '../utils/scoring'
import { saveBest, type BestRun } from '../utils/storage'

export const POPUP_LIFE_MS = 1300
export const FEEDBACK_LIFE_MS = 1100
export const WALK_IN_MS = 420
export const LEAVE_MS = 620

export interface GameState {
  phase: Phase
  timeMs: number
  elapsedMs: number
  score: number
  combo: number
  bestCombo: number
  completedOrders: number
  perfectOrders: number

  customer: ActiveCustomer | null
  /** Countdown until the next customer walks in, or until the current one exits. */
  spawnInMs: number

  selectedFlowers: Record<FlowerId, number>
  wrapping: WrappingId | null
  ribbon: RibbonId | null

  popups: Popup[]
  feedback: { text: string; tone: MatchKind | 'left'; key: number } | null
  /** Bumped on a wrong answer to retrigger the shake animation. */
  shakeKey: number
  /** Bumped on a perfect answer to retrigger the sparkle burst. */
  burstKey: number
  /** Bumped every time an order is resolved; drives one-shot sound effects. */
  resultKey: number
  lastResult: MatchKind | null

  best: BestRun
  isNewHighScore: boolean
}

export type Action =
  | { type: 'GOTO'; phase: Phase }
  | { type: 'START' }
  | { type: 'TICK'; dt: number }
  | { type: 'ADD_FLOWER'; id: FlowerId }
  | { type: 'REMOVE_FLOWER'; id: FlowerId }
  | { type: 'SET_WRAPPING'; id: WrappingId }
  | { type: 'SET_RIBBON'; id: RibbonId }
  | { type: 'CLEAR' }
  | { type: 'SERVE' }

/** Bookkeeping the UI never needs to see. */
interface Internals {
  popupSeq: number
  customerSeq: number
  feedbackMs: number
  lastRecipeId?: string
  lastCustomerId?: string
}

export type FullState = GameState & { _: Internals }

export function initialState(best: BestRun): FullState {
  return {
    phase: 'menu',
    timeMs: CONFIG.startTimeMs,
    elapsedMs: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    completedOrders: 0,
    perfectOrders: 0,
    customer: null,
    spawnInMs: 500,
    selectedFlowers: emptyFlowerCounts(),
    wrapping: null,
    ribbon: null,
    popups: [],
    feedback: null,
    shakeKey: 0,
    burstKey: 0,
    resultKey: 0,
    lastResult: null,
    best,
    isNewHighScore: false,
    _: { popupSeq: 0, customerSeq: 0, feedbackMs: 0 },
  }
}

/** Ramps 0 → 1 over `overMs` of elapsed play. */
function ramp(elapsedMs: number, overMs: number): number {
  return Math.max(0, Math.min(1, elapsedMs / overMs))
}

function spawnDelay(elapsedMs: number): number {
  const p = ramp(elapsedMs, CONFIG.spawnRampMs)
  return CONFIG.spawnDelayStartMs + (CONFIG.spawnDelayEndMs - CONFIG.spawnDelayStartMs) * p
}

function spawnCustomer(state: FullState): FullState {
  const recipe = pickRecipe(state.score, state._.lastRecipeId)
  const profile = pickCustomer(state._.lastCustomerId)
  const squeeze = 1 - CONFIG.patienceSqueeze * ramp(state.elapsedMs, CONFIG.patienceRampMs)
  const patienceMax = Math.round(CONFIG.patienceByDifficulty[recipe.difficulty] * squeeze)
  const key = state._.customerSeq + 1

  const customer: ActiveCustomer = {
    key,
    profile,
    recipe,
    line: pickLine(profile),
    patienceMs: patienceMax,
    patienceMaxMs: patienceMax,
    mood: 'in',
  }

  return {
    ...state,
    customer,
    spawnInMs: 0,
    selectedFlowers: emptyFlowerCounts(),
    wrapping: null,
    ribbon: null,
    _: { ...state._, customerSeq: key, lastRecipeId: recipe.id, lastCustomerId: profile.id },
  }
}

function addPopup(state: FullState, text: string, tone: Popup['tone']): FullState {
  const id = state._.popupSeq + 1
  const popup: Popup = {
    id,
    text,
    tone,
    offset: (state.popups.length % 3) * 26 - 26,
    bornAt: state.elapsedMs,
  }
  return { ...state, popups: [...state.popups, popup], _: { ...state._, popupSeq: id } }
}

function endGame(state: FullState): FullState {
  const isNew = state.score > state.best.highScore
  const best: BestRun = {
    highScore: Math.max(state.best.highScore, state.score),
    bestCombo: Math.max(state.best.bestCombo, state.bestCombo),
    bestPerfect: Math.max(state.best.bestPerfect, state.perfectOrders),
  }
  saveBest(best)
  return { ...state, phase: 'gameover', timeMs: 0, customer: null, best, isNewHighScore: isNew }
}

function tick(state: FullState, dt: number): FullState {
  let next: FullState = { ...state }

  // ── clock ───────────────────────────────────────────────────────────
  next.timeMs = Math.max(0, next.timeMs - dt)
  next.elapsedMs += dt

  // ── popups & banner age out ─────────────────────────────────────────
  if (next.popups.length > 0) {
    const alive = next.popups.filter((p) => next.elapsedMs - p.bornAt < POPUP_LIFE_MS)
    if (alive.length !== next.popups.length) next.popups = alive
  }
  if (next.feedback) {
    const remaining = next._.feedbackMs - dt
    next._ = { ...next._, feedbackMs: Math.max(0, remaining) }
    if (remaining <= 0) next.feedback = null
  }

  // ── customer lifecycle ──────────────────────────────────────────────
  const customer = next.customer
  if (customer) {
    if (customer.mood === 'in') {
      const patienceMs = customer.patienceMs - dt
      next.customer =
        patienceMs <= customer.patienceMaxMs - WALK_IN_MS
          ? { ...customer, mood: 'idle', patienceMs }
          : { ...customer, patienceMs }
    } else if (customer.mood === 'idle') {
      const patienceMs = customer.patienceMs - dt
      if (patienceMs <= 0) {
        // Out of patience — they wander off, and the combo goes with them.
        next.customer = { ...customer, patienceMs: 0, mood: 'sad' }
        next.spawnInMs = LEAVE_MS
        next.combo = 0
        next.lastResult = 'wrong'
        next.resultKey += 1
        next.feedback = { text: 'Aww… they left!', tone: 'left', key: next.resultKey }
        next._ = { ...next._, feedbackMs: FEEDBACK_LIFE_MS }
      } else {
        next.customer = { ...customer, patienceMs }
      }
    } else {
      // 'happy' or 'sad' — playing the leave animation before the next arrival.
      next.spawnInMs -= dt
      if (next.spawnInMs <= 0) {
        next.customer = null
        next.spawnInMs = spawnDelay(next.elapsedMs)
      }
    }
  } else {
    next.spawnInMs -= dt
    if (next.spawnInMs <= 0) next = spawnCustomer(next)
  }

  if (next.timeMs <= 0) next = endGame(next)
  return next
}

function serve(state: FullState): FullState {
  const customer = state.customer
  if (!customer || customer.mood === 'happy' || customer.mood === 'sad') return state
  if (totalFlowers(state.selectedFlowers) === 0) return state
  if (!state.wrapping || !state.ribbon) return state

  const match = matchBouquet(customer.recipe, {
    flowers: state.selectedFlowers,
    wrapping: state.wrapping,
    ribbon: state.ribbon,
  })

  const frac = patienceFraction(customer.patienceMs, customer.patienceMaxMs)
  const combo =
    match.kind === 'perfect' ? state.combo + 1 : match.kind === 'partial' ? state.combo : 0
  const breakdown = computeScore(customer.recipe, match.kind, frac, combo)

  let next: FullState = {
    ...state,
    score: Math.max(0, state.score + breakdown.total),
    combo,
    bestCombo: Math.max(state.bestCombo, combo),
    completedOrders: state.completedOrders + (match.kind === 'wrong' ? 0 : 1),
    perfectOrders: state.perfectOrders + (match.kind === 'perfect' ? 1 : 0),
    timeMs: Math.min(CONFIG.maxTimeMs, state.timeMs + breakdown.timeBonusMs),
    customer: { ...customer, mood: match.kind === 'wrong' ? 'sad' : 'happy' },
    spawnInMs: LEAVE_MS,
    selectedFlowers: emptyFlowerCounts(),
    wrapping: null,
    ribbon: null,
    lastResult: match.kind,
    resultKey: state.resultKey + 1,
    shakeKey: match.kind === 'wrong' ? state.shakeKey + 1 : state.shakeKey,
    burstKey: match.kind === 'perfect' ? state.burstKey + 1 : state.burstKey,
  }

  const feedbackText =
    match.kind === 'perfect'
      ? 'PERFECT! ✨'
      : match.kind === 'partial'
        ? match.wrappingMatch
          ? 'Lovely, but wrong ribbon 🎀'
          : 'Lovely, but wrong wrap 📦'
        : 'Wrong bouquet! 😢'

  next.feedback = { text: feedbackText, tone: match.kind, key: next.resultKey }
  next._ = { ...next._, feedbackMs: FEEDBACK_LIFE_MS }

  next = addPopup(
    next,
    breakdown.total >= 0 ? `+${breakdown.total} ✨` : `${breakdown.total}`,
    breakdown.total >= 0 ? 'score' : 'bad',
  )
  if (breakdown.timeBonusMs > 0) {
    const seconds = (breakdown.timeBonusMs / 1000).toFixed(1).replace(/\.0$/, '')
    next = addPopup(next, `+${seconds} SEC ⏱️`, 'time')
  }
  if (match.kind === 'perfect' && combo >= 2) {
    next = addPopup(next, `🔥 COMBO x${combo}!`, 'combo')
  }

  return next
}

export function reducer(state: FullState, action: Action): FullState {
  switch (action.type) {
    case 'GOTO':
      return { ...state, phase: action.phase }

    case 'START':
      return { ...initialState(state.best), phase: 'playing', spawnInMs: 350 }

    case 'TICK':
      return state.phase === 'playing' ? tick(state, action.dt) : state

    case 'ADD_FLOWER': {
      if (state.phase !== 'playing') return state
      const current = state.selectedFlowers[action.id]
      if (current >= MAX_PER_FLOWER) return state
      return { ...state, selectedFlowers: { ...state.selectedFlowers, [action.id]: current + 1 } }
    }

    case 'REMOVE_FLOWER': {
      if (state.phase !== 'playing') return state
      const current = state.selectedFlowers[action.id]
      if (current <= 0) return state
      return { ...state, selectedFlowers: { ...state.selectedFlowers, [action.id]: current - 1 } }
    }

    case 'SET_WRAPPING':
      if (state.phase !== 'playing') return state
      return { ...state, wrapping: state.wrapping === action.id ? null : action.id }

    case 'SET_RIBBON':
      if (state.phase !== 'playing') return state
      return { ...state, ribbon: state.ribbon === action.id ? null : action.id }

    case 'CLEAR':
      if (state.phase !== 'playing') return state
      return { ...state, selectedFlowers: emptyFlowerCounts(), wrapping: null, ribbon: null }

    case 'SERVE':
      return state.phase === 'playing' ? serve(state) : state

    default:
      return state
  }
}
