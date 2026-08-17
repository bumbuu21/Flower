import type { Flower, FlowerId, Ribbon, RibbonId, Wrapping, WrappingId } from '../types'

export const FLOWERS: Flower[] = [
  { id: 'rose', name: 'Rose', emoji: '🌹', color: '#e2607a' },
  { id: 'tulip', name: 'Tulip', emoji: '🌷', color: '#ef8fb0' },
  { id: 'sunflower', name: 'Sunflower', emoji: '🌻', color: '#eab547' },
  { id: 'daisy', name: 'Daisy', emoji: '🌼', color: '#f2d06b' },
  { id: 'lavender', name: 'Lavender', emoji: '💜', color: '#a68ad4' },
  { id: 'lily', name: 'Lily', emoji: '🌸', color: '#f0a8c0' },
  { id: 'babysBreath', name: "Baby's Breath", emoji: '🤍', color: '#dfe6df' },
]

export const WRAPPINGS: Wrapping[] = [
  { id: 'kraft', name: 'Kraft', color: '#d8b894', edge: '#bd996f' },
  { id: 'pink', name: 'Pink', color: '#f6c3d2', edge: '#e79db3' },
  { id: 'white', name: 'White', color: '#f4f1ec', edge: '#dcd5c9' },
  { id: 'lavender', name: 'Lavender', color: '#d6cbee', edge: '#b7a7dd' },
  { id: 'premium', name: 'Premium', color: '#c9d8c5', edge: '#a3bb9d' },
]

export const RIBBONS: Ribbon[] = [
  { id: 'red', name: 'Red', color: '#d05265' },
  { id: 'pink', name: 'Pink', color: '#ef92b3' },
  { id: 'white', name: 'White', color: '#f3efe8' },
  { id: 'purple', name: 'Purple', color: '#9b7fd0' },
  { id: 'gold', name: 'Gold', color: '#dfb457' },
]

export const FLOWER_BY_ID: Record<FlowerId, Flower> = Object.fromEntries(
  FLOWERS.map((f) => [f.id, f]),
) as Record<FlowerId, Flower>

export const WRAPPING_BY_ID: Record<WrappingId, Wrapping> = Object.fromEntries(
  WRAPPINGS.map((w) => [w.id, w]),
) as Record<WrappingId, Wrapping>

export const RIBBON_BY_ID: Record<RibbonId, Ribbon> = Object.fromEntries(
  RIBBONS.map((r) => [r.id, r]),
) as Record<RibbonId, Ribbon>

/** Max of any single flower the player can add — keeps the counter tidy. */
export const MAX_PER_FLOWER = 6
