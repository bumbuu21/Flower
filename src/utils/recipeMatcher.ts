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
 * Compare a player's bouquet against the requested recipe.
 *
 * perfect → flowers, wrapping and ribbon all match
 * partial → flowers match but the wrapping and/or ribbon is off
 * wrong   → the flowers themselves are not what was asked for
 */
export function matchBouquet(recipe: Recipe, selection: Selection): MatchResult {
  const flowersOk = flowersMatch(recipe.flowers, selection.flowers)
  const wrappingOk = selection.wrapping === recipe.wrapping
  const ribbonOk = selection.ribbon === recipe.ribbon

  const kind = !flowersOk ? 'wrong' : wrappingOk && ribbonOk ? 'perfect' : 'partial'

  return { kind, flowersMatch: flowersOk, wrappingMatch: wrappingOk, ribbonMatch: ribbonOk }
}
