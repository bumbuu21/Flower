/**
 * Headless smoke test: plays full games against the real reducer.
 * Run with:  npx esbuild scripts/simulate.ts --bundle --platform=node --format=esm --outfile=<tmp> && node <tmp>
 */
import { initialState, reducer, type Action, type FullState } from '../src/game/reducer'
import type { FlowerId } from '../src/types'
import { matchBouquet, totalFlowers } from '../src/utils/recipeMatcher'
import { rateRun } from '../src/utils/scoring'

const DT = 16
const MAX_STEPS = 400_000

type Bot = 'perfect' | 'partial' | 'wrong' | 'idle' | 'casual' | 'slow'

/** Rough human speed: a beat to read the order, then a tap per stem/wrap/ribbon. */
function buildTimeMs(stems: number, pace: number): number {
  return (900 + stems * 320 + 2 * 300) * pace
}

/** How fast each bot works, and how often it fumbles the ribbon. */
const PROFILE: Record<Bot, { pace: number; slipRate: number }> = {
  perfect: { pace: 1, slipRate: 0 },
  partial: { pace: 1, slipRate: 0 },
  wrong: { pace: 1, slipRate: 0 },
  idle: { pace: 1, slipRate: 0 },
  casual: { pace: 1.9, slipRate: 0.2 },
  slow: { pace: 3.1, slipRate: 0.35 },
}

function play(bot: Bot) {
  let state: FullState = initialState({ highScore: 0, bestCombo: 0, bestPerfect: 0 })
  const send = (action: Action) => {
    state = reducer(state, action)
  }

  send({ type: 'START' })

  let steps = 0
  let maxTimeSeen = 0
  let handledKey = -1
  let readyAt = 0
  const walkedOut = new Set<number>()

  while (state.phase === 'playing' && steps++ < MAX_STEPS) {
    send({ type: 'TICK', dt: DT })
    maxTimeSeen = Math.max(maxTimeSeen, state.timeMs)

    const customer = state.customer
    if (!customer) continue
    if (customer.mood === 'sad' && customer.patienceMs === 0) walkedOut.add(customer.key)
    if (bot === 'idle') continue
    if (customer.mood !== 'in' && customer.mood !== 'idle') continue

    const recipe = customer.recipe

    // Start on a new customer: lay out the bouquet, then "think" before serving.
    if (customer.key !== handledKey) {
      handledKey = customer.key

      if (bot === 'wrong') {
        send({ type: 'ADD_FLOWER', id: 'rose' })
        send({ type: 'SET_WRAPPING', id: 'kraft' })
        send({ type: 'SET_RIBBON', id: 'red' })
      } else {
        for (const [id, count] of Object.entries(recipe.flowers) as [FlowerId, number][]) {
          for (let i = 0; i < count; i++) send({ type: 'ADD_FLOWER', id })
        }
        // The partial bot always slips; casual/slow bots slip some of the time.
        const slips = bot === 'partial' || Math.random() < PROFILE[bot].slipRate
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
        const wantKind = slips ? 'partial' : 'perfect'
        if (expected.kind !== wantKind) {
          throw new Error(`matcher disagrees on ${recipe.id}: wanted ${wantKind}, got ${expected.kind}`)
        }
      }

      readyAt = state.elapsedMs + buildTimeMs(totalFlowers(recipe.flowers), PROFILE[bot].pace)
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
    walkedOut: walkedOut.size,
    elapsedSec: Math.round(state.elapsedMs / 1000),
    popupsLeft: state.popups.length,
    customerAfterEnd: state.customer,
    savedHigh: state.best.highScore,
    newHigh: state.isNewHighScore,
  }
}

const failures: string[] = []
const check = (label: string, ok: boolean, detail = '') => {
  if (!ok) failures.push(`${label} ${detail}`)
  console.log(`${ok ? ' ok  ' : 'FAIL '} ${label} ${detail}`)
}

for (const bot of ['perfect', 'partial', 'wrong', 'idle', 'casual', 'slow'] as Bot[]) {
  const r = play(bot)
  console.log(`\n── ${bot} bot ──`)
  console.log(
    `phase=${r.phase} score=${r.score} completed=${r.completed} perfect=${r.perfect} ` +
      `bestCombo=x${r.bestCombo} walkedOut=${r.walkedOut} shift=${r.elapsedSec}s ticks=${r.steps}`,
  )

  check(`${bot}: reaches gameover`, r.phase === 'gameover')
  check(`${bot}: loop terminates`, r.steps < MAX_STEPS, `(${r.steps} ticks)`)
  check(`${bot}: timer never exceeds 60s`, r.maxTimeSeen <= 60_000, `max=${r.maxTimeSeen}ms`)
  check(`${bot}: popups don't leak`, r.popupsLeft <= 4, `(${r.popupsLeft})`)
  check(`${bot}: customer cleared at end`, r.customerAfterEnd === null)
  check(`${bot}: high score persisted`, r.savedHigh === r.score, `${r.savedHigh}`)

  if (bot === 'perfect') {
    check('perfect: time bonus extends the shift', r.elapsedSec > 70, `shift=${r.elapsedSec}s`)
    check('perfect: but the shift still ends', r.elapsedSec < 900, `shift=${r.elapsedSec}s`)
    check('perfect: scores well', r.score > 1500, `score=${r.score}`)
    check('perfect: combo builds', r.bestCombo >= 5, `x${r.bestCombo}`)
    check('perfect: all orders perfect', r.perfect === r.completed, `${r.perfect}/${r.completed}`)
    check('perfect: reaches hard tier', r.score >= 1200, `score=${r.score}`)
    check('perfect: flags new high score', r.newHigh)
  }
  if (bot === 'partial') {
    check('partial: no perfect orders', r.perfect === 0)
    check('partial: still completes orders', r.completed > 0, `${r.completed}`)
    check('partial: combo never starts', r.bestCombo === 0)
    check('partial: scores something', r.score > 0, `score=${r.score}`)
  }
  if (bot === 'wrong') {
    check('wrong: score floors at 0', r.score === 0, `score=${r.score}`)
    check('wrong: nothing completed', r.completed === 0)
    check('wrong: shift is only 60s', r.elapsedSec >= 59 && r.elapsedSec <= 62, `${r.elapsedSec}s`)
  }
  if (bot === 'idle') {
    check('idle: customers walk out', r.walkedOut > 0, `${r.walkedOut}`)
    check('idle: shift is only 60s', r.elapsedSec >= 59 && r.elapsedSec <= 62, `${r.elapsedSec}s`)
    check('idle: score stays 0', r.score === 0)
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
