import { CONFIG } from '../data/config'
import { FLOWERS } from '../data/flowers'
import type {
  FlowerCounts,
  FlowerId,
  MatchResult,
  Recipe,
  RibbonId,
  WrappingId,
} from '../types'

export interface Selection {
  flowers: FlowerCounts
  wrapping: WrappingId | null
  ribbon: RibbonId | null
}

export function emptyFlowerCounts(): Record<FlowerId, number> {
  return Object.fromEntries(FLOWERS.map((f) => [f.id, 0])) as Record<FlowerId, number>
}

export function totalFlowers(counts: FlowerCounts): number {
  return Object.values(counts).reduce<number>((sum, n) => sum + (n ?? 0), 0)
}

/** Do the two flower bundles hold exactly the same stems? */
export function flowersMatch(a: FlowerCounts, b: FlowerCounts): boolean {
  return FLOWERS.every((f) => (a[f.id] ?? 0) === (b[f.id] ?? 0))
}

/**
 * How closely the player's stems match the request, from 0 to 1.
 *
 * Counts the stems that line up, then divides by whichever bundle is larger —
 * so both missing flowers *and* extra ones cost accuracy. Asking for 3 roses
 * and 2 baby's breath but handing over 3 roses and 1 baby's breath gives
 * 4 matched of 5 requested → 0.8.
 */
export function flowerAccuracy(requested: FlowerCounts, given: FlowerCounts): number {
  let matched = 0
  let requestedTotal = 0
  let givenTotal = 0

  for (const flower of FLOWERS) {
    const want = requested[flower.id] ?? 0
    const have = given[flower.id] ?? 0
    matched += Math.min(want, have)
    requestedTotal += want
    givenTotal += have
  }

  const denominator = Math.max(requestedTotal, givenTotal)
  return denominator === 0 ? 0 : matched / denominator
}

/**
 * Compare a player's bouquet against the requested recipe.
 *
 * perfect → every stem right, plus the right wrapping and ribbon
 * good    → close enough to pay out, scaled by how close
 * poor    → not really the bouquet they asked for
 */
export function matchBouquet(recipe: Recipe, selection: Selection): MatchResult {
  const accuracy = flowerAccuracy(recipe.flowers, selection.flowers)
  const wrappingMatch = selection.wrapping === recipe.wrapping
  const ribbonMatch = selection.ribbon === recipe.ribbon

  // Flowers carry most of the weight; the finishing touches split the rest.
  const finish = (wrappingMatch ? 0.5 : 0) + (ribbonMatch ? 0.5 : 0)
  const quality = accuracy * CONFIG.flowerWeight + finish * (1 - CONFIG.flowerWeight)

  const kind: MatchResult['kind'] =
    accuracy === 1 && wrappingMatch && ribbonMatch
      ? 'perfect'
      : accuracy >= CONFIG.goodAccuracyFloor
        ? 'good'
        : 'poor'

  return { kind, flowerAccuracy: accuracy, wrappingMatch, ribbonMatch, quality }
}
