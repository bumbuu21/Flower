/**
 * Headless smoke test: plays full games against the real reducer.
 * Run with:  npm run simulate
 */
import { CONFIG } from '../src/data/config'
import { customerLimit, initialState, reducer, type Action, type FullState } from '../src/game/reducer'
import type { FlowerId } from '../src/types'
import { matchBouquet, totalFlowers } from '../src/utils/recipeMatcher'
import { rateRun } from '../src/utils/scoring'

const DT = 16
const MAX_STEPS = 400_000

type Bot = 'perfect' | 'partial' | 'wrong' | 'idle' | 'casual' | 'slow' | 'switcher'

/** Rough human speed: a beat to read the ticket, then a tap per stem/wrap/ribbon. */
function buildTimeMs(stems: number, pace: number): number {
  return (900 + stems * 320 + 2 * 300) * pace
}

/** How fast each bot works, how often it fumbles, how often it changes its mind. */
const PROFILE: Record<Bot, { pace: number; slipRate: number; switchRate: number }> = {
  perfect: { pace: 1, slipRate: 0, switchRate: 0 },
  partial: { pace: 1, slipRate: 1, switchRate: 0 },
  wrong: { pace: 1, slipRate: 0, switchRate: 0 },
  idle: { pace: 1, slipRate: 0, switchRate: 0 },
  casual: { pace: 1.9, slipRate: 0.2, switchRate: 0 },
  slow: { pace: 3.1, slipRate: 0.35, switchRate: 0 },
  switcher: { pace: 1.3, slipRate: 0.1, switchRate: 0.25 },
}

function play(bot: Bot) {
  let state: FullState = initialState({ highScore: 0, bestCombo: 0, bestPerfect: 0 })
  const send = (action: Action) => {
    state = reducer(state, action)
  }

  send({ type: 'START' })

  const profile = PROFILE[bot]
  let steps = 0
  let maxTimeSeen = 0
  let maxWaiting = 0
  let overLimit = 0
  let preparedFor: number | null = null
  let readyAt = 0
  let servedWhileEmpty = 0
  const walkedOut = new Set<number>()
  const seenCustomers = new Set<number>()

  while (state.phase === 'playing' && steps++ < MAX_STEPS) {
    send({ type: 'TICK', dt: DT })
    maxTimeSeen = Math.max(maxTimeSeen, state.timeMs)

    const waiting = state.customers.filter((c) => c.mood === 'in' || c.mood === 'idle')
    maxWaiting = Math.max(maxWaiting, waiting.length)
    if (waiting.length > customerLimit(state.elapsedMs)) overLimit++
    for (const c of state.customers) {
      seenCustomers.add(c.key)
      if (c.mood === 'sad' && c.patienceMs === 0) walkedOut.add(c.key)
    }

    if (bot === 'idle') continue

    const active = waiting.find((c) => c.key === state.activeKey)
    if (!active) {
      if (state.activeKey !== null) servedWhileEmpty++
      preparedFor = null
      continue
    }

    // Occasionally change your mind and start on someone else instead.
    if (
      profile.switchRate > 0 &&
      preparedFor === active.key &&
      waiting.length > 1 &&
      Math.random() < profile.switchRate * (DT / 1000)
    ) {
      const other = waiting.find((c) => c.key !== active.key)!
      send({ type: 'FOCUS_CUSTOMER', key: other.key })
      preparedFor = null
      continue
    }

    if (preparedFor !== active.key) {
      preparedFor = active.key
      const recipe = active.recipe

      // The table keeps whatever was on it, so sweep it first.
      send({ type: 'CLEAR' })

      if (bot === 'wrong') {
        send({ type: 'ADD_FLOWER', id: 'rose' })
        send({ type: 'SET_WRAPPING', id: 'kraft' })
        send({ type: 'SET_RIBBON', id: 'red' })
      } else {
        for (const [id, count] of Object.entries(recipe.flowers) as [FlowerId, number][]) {
          for (let i = 0; i < count; i++) send({ type: 'ADD_FLOWER', id })
        }
        const slips = Math.random() < profile.slipRate
        send({ type: 'SET_WRAPPING', id: recipe.wrapping })
        send({
          type: 'SET_RIBBON',
          id: slips ? (recipe.ribbon === 'gold' ? 'pink' : 'gold') : recipe.ribbon,
        })

        const expected = matchBouquet(recipe, {
          flowers: state.selectedFlowers,
          wrapping: state.wrapping,
          ribbon: state.ribbon,
        })
        const wantKind = slips ? 'good' : 'perfect'
        if (expected.kind !== wantKind) {
          throw new Error(`matcher disagrees on ${recipe.id}: wanted ${wantKind}, got ${expected.kind}`)
        }
      }

      readyAt = state.elapsedMs + buildTimeMs(totalFlowers(active.recipe.flowers), profile.pace)
      continue
    }

    if (state.elapsedMs >= readyAt) send({ type: 'SERVE' })
  }

  return {
    bot,
    steps,
    phase: state.phase,
    score: state.score,
    completed: state.completedOrders,
    perfect: state.perfectOrders,
    bestCombo: state.bestCombo,
    maxTimeSeen,
    maxWaiting,
    overLimit,
    walkedOut: walkedOut.size,
    seen: seenCustomers.size,
    elapsedSec: Math.round(state.elapsedMs / 1000),
    timeGainedSec: Math.round(state.timeGainedMs / 1000),
    popupsLeft: state.popups.length,
    customersAfterEnd: state.customers.length,
    activeAfterEnd: state.activeKey,
    servedWhileEmpty,
    savedHigh: state.best.highScore,
    newHigh: state.isNewHighScore,
  }
}

const failures: string[] = []
const check = (label: string, ok: boolean, detail = '') => {
  if (!ok) failures.push(`${label} ${detail}`)
  console.log(`${ok ? ' ok  ' : 'FAIL '} ${label} ${detail}`)
}

const bots: Bot[] = ['perfect', 'partial', 'wrong', 'idle', 'casual', 'slow', 'switcher']

for (const bot of bots) {
  const r = play(bot)
  console.log(`\n── ${bot} bot ──`)
  console.log(
    `phase=${r.phase} score=${r.score} completed=${r.completed} perfect=${r.perfect} ` +
      `combo=x${r.bestCombo} seen=${r.seen} maxQueue=${r.maxWaiting} walkedOut=${r.walkedOut} ` +
      `shift=${r.elapsedSec}s timeWon=+${r.timeGainedSec}s`,
  )

  check(`${bot}: reaches gameover`, r.phase === 'gameover')
  check(`${bot}: loop terminates`, r.steps < MAX_STEPS, `(${r.steps} ticks)`)
  check(`${bot}: timer never exceeds 60s`, r.maxTimeSeen <= 60_000, `max=${r.maxTimeSeen}ms`)
  check(`${bot}: queue respects the limit`, r.overLimit === 0, `(${r.overLimit} frames over)`)
  check(`${bot}: queue never exceeds 3`, r.maxWaiting <= CONFIG.maxCustomerSlots, `${r.maxWaiting}`)
  check(`${bot}: popups don't leak`, r.popupsLeft <= 4, `(${r.popupsLeft})`)
  check(`${bot}: counter clears at end`, r.customersAfterEnd === 0 && r.activeAfterEnd === null)
  check(`${bot}: high score persisted`, r.savedHigh === r.score, `${r.savedHigh}`)

  if (bot !== 'idle') {
    check(`${bot}: never served an empty counter`, r.servedWhileEmpty === 0)
  }

  if (bot === 'perfect') {
    check('perfect: queue actually fills up', r.maxWaiting >= 2, `max=${r.maxWaiting}`)
    check('perfect: time bonus extends the shift', r.elapsedSec > 70, `${r.elapsedSec}s`)
    check('perfect: but the shift still ends', r.elapsedSec < 900, `${r.elapsedSec}s`)
    check('perfect: combo builds', r.bestCombo >= 5, `x${r.bestCombo}`)
    check('perfect: all orders perfect', r.perfect === r.completed, `${r.perfect}/${r.completed}`)
    check('perfect: flags new high score', r.newHigh)
  }
  if (bot === 'partial') {
    check('partial: no perfect orders', r.perfect === 0)
    check('partial: still completes orders', r.completed > 0, `${r.completed}`)
    check('partial: combo never starts', r.bestCombo === 0)
    check('partial: still scores', r.score > 0, `score=${r.score}`)
  }
  if (bot === 'wrong') {
    // A single rose still scrapes partial credit against the smallest recipes,
    // so this bot is allowed a few lucky orders — just never a real score.
    check('wrong: never perfect', r.perfect === 0)
    check('wrong: barely completes anything', r.completed <= 10, `${r.completed}`)
    check('wrong: scores almost nothing', r.score < 400, `score=${r.score}`)
    check('wrong: shift barely extends', r.elapsedSec <= 75, `${r.elapsedSec}s`)
    check('wrong: rated 1 star', rateRun(r.score).stars === 1, `score=${r.score}`)
  }
  if (bot === 'idle') {
    check('idle: customers walk out', r.walkedOut > 0, `${r.walkedOut}`)
    check('idle: shift is only 60s', r.elapsedSec >= 59 && r.elapsedSec <= 62, `${r.elapsedSec}s`)
  }
  if (bot === 'switcher') {
    check('switcher: survives constant re-targeting', r.completed > 0, `${r.completed}`)
  }
  if (bot === 'casual' || bot === 'slow') {
    check(`${bot}: rating ${rateRun(r.score).stars}★ "${rateRun(r.score).title}"`, true)
  }
}

console.log(`\n${failures.length === 0 ? '✅ ALL CHECKS PASSED' : `❌ ${failures.length} FAILURES`}`)
if (failures.length > 0) {
  for (const f of failures) console.log(`   - ${f}`)
  process.exit(1)
}
