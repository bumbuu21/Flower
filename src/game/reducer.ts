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

export interface GameState {
  phase: Phase
  timeMs: number
  elapsedMs: number
  score: number
  combo: number
  bestCombo: number
  completedOrders: number
  perfectOrders: number
  /** Total seconds won back over the run, for the results screen. */
  timeGainedMs: number

  /** Everyone at the counter, including those playing their leave animation. */
  customers: ActiveCustomer[]
  /** Which customer the bouquet on the table is being built for. */
  activeKey: number | null
  spawnInMs: number

  selectedFlowers: Record<FlowerId, number>
  wrapping: WrappingId | null
  ribbon: RibbonId | null

  popups: Popup[]
  feedback: { text: string; tone: MatchKind | 'left'; key: number } | null
  /** Bumped on a bad order to retrigger the shake animation. */
  shakeKey: number
  /** Bumped on a perfect order to retrigger the sparkle burst. */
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
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'TICK'; dt: number }
  | { type: 'FOCUS_CUSTOMER'; key: number }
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
    timeGainedMs: 0,
    customers: [],
    activeKey: null,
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

/** A customer who is still waiting — not one on their way out. */
function isWaiting(customer: ActiveCustomer): boolean {
  return customer.mood === 'in' || customer.mood === 'idle'
}

/** How many customers the shop lets in at once right now. */
export function customerLimit(elapsedMs: number): number {
  let max = 1
  for (const step of CONFIG.customerRamp) {
    if (elapsedMs >= step.afterMs) max = step.max
  }
  return Math.min(max, CONFIG.maxCustomerSlots)
}

function spawnDelay(elapsedMs: number): number {
  const p = ramp(elapsedMs, CONFIG.spawnRampMs)
  return CONFIG.spawnDelayStartMs + (CONFIG.spawnDelayEndMs - CONFIG.spawnDelayStartMs) * p
}

/**
 * Keeps `activeKey` pointing at someone who is actually still waiting.
 * The bouquet on the table is deliberately left alone — it belongs to the
 * table, not to a customer, so nobody loses their work when the queue shifts.
 */
function normalizeActive(state: FullState): FullState {
  const stillThere = state.customers.some((c) => c.key === state.activeKey && isWaiting(c))
  if (stillThere) return state

  const next = state.customers.find(isWaiting) ?? null
  if ((next?.key ?? null) === state.activeKey) return state

  return { ...state, activeKey: next?.key ?? null }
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
    leaveMs: 0,
  }

  return {
    ...state,
    customers: [...state.customers, customer],
    spawnInMs: spawnDelay(state.elapsedMs),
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
  return { ...state, phase: 'gameover', timeMs: 0, customers: [], activeKey: null, best, isNewHighScore: isNew }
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
  let walkedOut = 0
  const customers: ActiveCustomer[] = []

  for (const customer of next.customers) {
    if (customer.mood === 'in') {
      const patienceMs = customer.patienceMs - dt
      const arrived = patienceMs <= customer.patienceMaxMs - CONFIG.walkInMs
      customers.push({ ...customer, patienceMs, mood: arrived ? 'idle' : 'in' })
      continue
    }

    if (customer.mood === 'idle') {
      const patienceMs = customer.patienceMs - dt
      if (patienceMs > 0) {
        customers.push({ ...customer, patienceMs })
      } else {
        // Out of patience — they wander off, and the combo goes with them.
        walkedOut += 1
        customers.push({ ...customer, patienceMs: 0, mood: 'sad', leaveMs: CONFIG.leaveMs })
      }
      continue
    }

    // 'happy' or 'sad' — playing the leave animation, then gone.
    const leaveMs = customer.leaveMs - dt
    if (leaveMs > 0) customers.push({ ...customer, leaveMs })
  }

  next.customers = customers

  if (walkedOut > 0) {
    next.combo = 0
    next.score = Math.max(0, next.score - CONFIG.walkOutPenalty * walkedOut)
    next.lastResult = 'poor'
    next.resultKey += 1
    next.feedback = { text: 'Aww… they left!', tone: 'left', key: next.resultKey }
    next._ = { ...next._, feedbackMs: FEEDBACK_LIFE_MS }
    next = addPopup(next, `-${CONFIG.walkOutPenalty * walkedOut}`, 'bad')
  }

  // ── arrivals ────────────────────────────────────────────────────────
  const waiting = next.customers.filter(isWaiting).length
  if (waiting < customerLimit(next.elapsedMs)) {
    next.spawnInMs -= dt
    if (next.spawnInMs <= 0) next = spawnCustomer(next)
  }

  next = normalizeActive(next)

  if (next.timeMs <= 0) next = endGame(next)
  return next
}

function serve(state: FullState): FullState {
  const customer = state.customers.find((c) => c.key === state.activeKey && isWaiting(c))
  if (!customer) return state
  if (totalFlowers(state.selectedFlowers) === 0) return state
  if (!state.wrapping || !state.ribbon) return state

  const match = matchBouquet(customer.recipe, {
    flowers: state.selectedFlowers,
    wrapping: state.wrapping,
    ribbon: state.ribbon,
  })

  const frac = patienceFraction(customer.patienceMs, customer.patienceMaxMs)
  const combo = match.kind === 'perfect' ? state.combo + 1 : match.kind === 'good' ? state.combo : 0
  const breakdown = computeScore(customer.recipe, match, frac, combo)

  let next: FullState = {
    ...state,
    score: Math.max(0, state.score + breakdown.total),
    combo,
    bestCombo: Math.max(state.bestCombo, combo),
    completedOrders: state.completedOrders + (match.kind === 'poor' ? 0 : 1),
    perfectOrders: state.perfectOrders + (match.kind === 'perfect' ? 1 : 0),
    timeMs: Math.min(CONFIG.maxTimeMs, state.timeMs + breakdown.timeBonusMs),
    timeGainedMs:
      state.timeGainedMs +
      Math.min(breakdown.timeBonusMs, CONFIG.maxTimeMs - state.timeMs),
    customers: state.customers.map((c) =>
      c.key === customer.key
        ? { ...c, mood: match.kind === 'poor' ? 'sad' : 'happy', leaveMs: CONFIG.leaveMs }
        : c,
    ),
    selectedFlowers: emptyFlowerCounts(),
    wrapping: null,
    ribbon: null,
    lastResult: match.kind,
    resultKey: state.resultKey + 1,
    shakeKey: match.kind === 'poor' ? state.shakeKey + 1 : state.shakeKey,
    burstKey: match.kind === 'perfect' ? state.burstKey + 1 : state.burstKey,
  }

  const percent = Math.round(match.flowerAccuracy * 100)
  const feedbackText =
    match.kind === 'perfect'
      ? 'PERFECT! ✨'
      : match.kind === 'good'
        ? `Good! ${percent}% match`
        : 'Oops! Wrong bouquet 😢'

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

  return normalizeActive(next)
}

export function reducer(state: FullState, action: Action): FullState {
  switch (action.type) {
    case 'GOTO':
      return { ...state, phase: action.phase }

    case 'START':
      return { ...initialState(state.best), phase: 'playing', spawnInMs: 350 }

    case 'PAUSE':
      return state.phase === 'playing' ? { ...state, phase: 'paused' } : state

    case 'RESUME':
      return state.phase === 'paused' ? { ...state, phase: 'playing' } : state

    case 'TICK':
      return state.phase === 'playing' ? tick(state, action.dt) : state

    case 'FOCUS_CUSTOMER': {
      if (state.phase !== 'playing' || action.key === state.activeKey) return state
      const target = state.customers.find((c) => c.key === action.key)
      if (!target || !isWaiting(target)) return state
      // The bouquet stays on the table — you're just choosing who to hand it to.
      return { ...state, activeKey: action.key }
    }

    case 'ADD_FLOWER': {
      if (state.phase !== 'playing' || state.activeKey === null) return state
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
      if (state.phase !== 'playing' || state.activeKey === null) return state
      return { ...state, wrapping: state.wrapping === action.id ? null : action.id }

    case 'SET_RIBBON':
      if (state.phase !== 'playing' || state.activeKey === null) return state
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
