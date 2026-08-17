import { CONFIG } from '../data/config'
import type { MatchResult, Recipe, ScoreBreakdown } from '../types'

/**
 * Combo multiplier. Deliberately gentle so a long streak feels great
 * without letting one lucky run dwarf the whole scoreboard.
 */
export function comboMultiplier(combo: number): number {
  if (combo <= 1) return 1
  if (combo === 2) return 1.2
  if (combo === 3) return 1.5
  if (combo === 4) return 2
  return Math.min(3, 2 + (combo - 4) * 0.1)
}

export function patienceFraction(patienceMs: number, patienceMaxMs: number): number {
  if (patienceMaxMs <= 0) return 0
  return Math.max(0, Math.min(1, patienceMs / patienceMaxMs))
}

/**
 * Turn a match into points and time.
 * `combo` is the streak *after* this order is counted (1 for the first perfect).
 *
 * A good-but-imperfect bouquet still pays, scaled by quality — that's what
 * gives players room to learn instead of an all-or-nothing wall.
 */
export function computeScore(
  recipe: Recipe,
  match: MatchResult,
  patienceFrac: number,
  combo: number,
): ScoreBreakdown {
  if (match.kind === 'poor') {
    return {
      base: 0,
      perfectBonus: 0,
      speedBonus: 0,
      multiplier: 1,
      total: -CONFIG.wrongPenalty,
      timeBonusMs: 0,
    }
  }

  const isPerfect = match.kind === 'perfect'
  const base = Math.round(recipe.baseScore * match.quality)
  const perfectBonus = isPerfect ? CONFIG.perfectBonus : 0
  const speedBonus = Math.round(CONFIG.maxSpeedBonus * patienceFrac * match.quality)
  // Only a flawless bouquet cashes in the combo multiplier.
  const multiplier = isPerfect ? comboMultiplier(combo) : 1
  const total = Math.round((base + perfectBonus + speedBonus) * multiplier)

  return {
    base,
    perfectBonus,
    speedBonus,
    multiplier,
    total,
    timeBonusMs: isPerfect ? CONFIG.perfectTimeBonusMs : CONFIG.goodTimeBonusMs,
  }
}

export interface Rating {
  stars: number
  title: string
  blurb: string
}

/**
 * Cute end-of-run rating. Thresholds are tuned against simulated runs:
 * a hesitant first-timer lands ~800–2,000, a comfortable player ~4,000–6,000,
 * and a near-flawless combo run climbs past 20,000.
 */
export function rateRun(score: number): Rating {
  if (score >= 6500)
    return { stars: 5, title: 'Master Florist', blurb: 'The whole town is talking about your shop!' }
  if (score >= 3500)
    return { stars: 4, title: 'Bloom Star', blurb: 'Gorgeous work — regulars are lining up.' }
  if (score >= 1800)
    return { stars: 3, title: 'Lovely Florist', blurb: 'Sweet bouquets and happy faces.' }
  if (score >= 800)
    return { stars: 2, title: 'Budding Talent', blurb: 'You are getting the hang of it!' }
  return { stars: 1, title: 'Fresh Sprout', blurb: 'Every florist starts somewhere. 🌱' }
}
