import type { Recipe } from '../types'

/**
 * Bouquet recipes, ordered easiest → hardest.
 * Adding a new bouquet is just adding an object here: the matcher, the order
 * card and the difficulty unlock system all read from this list.
 */
export const RECIPES: Recipe[] = [
  // ── EASY ──────────────────────────────────────────────────────────────
  {
    id: 'simple-daisy',
    name: 'Simple Daisy',
    flowers: { daisy: 3 },
    ribbon: 'white',
    wrapping: 'kraft',
    difficulty: 1,
    baseScore: 100,
  },
  {
    id: 'pink-tulips',
    name: 'Pink Tulips',
    flowers: { tulip: 4 },
    ribbon: 'pink',
    wrapping: 'pink',
    difficulty: 1,
    baseScore: 100,
  },
  {
    id: 'sunny-bouquet',
    name: 'Sunny Bouquet',
    flowers: { sunflower: 3 },
    ribbon: 'gold',
    wrapping: 'kraft',
    difficulty: 1,
    baseScore: 100,
  },
  {
    id: 'lavender-dream',
    name: 'Lavender Dream',
    flowers: { lavender: 4 },
    ribbon: 'purple',
    wrapping: 'lavender',
    difficulty: 1,
    baseScore: 100,
  },
  {
    id: 'sweet-lily',
    name: 'Sweet Lily',
    flowers: { lily: 3 },
    ribbon: 'white',
    wrapping: 'white',
    difficulty: 1,
    baseScore: 100,
  },
  {
    id: 'little-red',
    name: 'Little Red',
    flowers: { rose: 2 },
    ribbon: 'red',
    wrapping: 'kraft',
    difficulty: 1,
    baseScore: 100,
  },

  // ── MEDIUM ────────────────────────────────────────────────────────────
  {
    id: 'romantic-rose',
    name: 'Romantic Rose',
    flowers: { rose: 3, babysBreath: 2 },
    ribbon: 'pink',
    wrapping: 'pink',
    difficulty: 2,
    baseScore: 150,
  },
  {
    id: 'spring-mix',
    name: 'Spring Mix',
    flowers: { tulip: 2, daisy: 2, lily: 1 },
    ribbon: 'white',
    wrapping: 'white',
    difficulty: 2,
    baseScore: 150,
  },
  {
    id: 'sunset-bouquet',
    name: 'Sunset Bouquet',
    flowers: { rose: 2, sunflower: 2 },
    ribbon: 'gold',
    wrapping: 'kraft',
    difficulty: 2,
    baseScore: 150,
  },
  {
    id: 'purple-garden',
    name: 'Purple Garden',
    flowers: { lavender: 3, lily: 2 },
    ribbon: 'purple',
    wrapping: 'lavender',
    difficulty: 2,
    baseScore: 150,
  },
  {
    id: 'daisy-chain',
    name: 'Daisy Chain',
    flowers: { daisy: 4, babysBreath: 2 },
    ribbon: 'white',
    wrapping: 'kraft',
    difficulty: 2,
    baseScore: 150,
  },
  {
    id: 'tulip-twilight',
    name: 'Tulip Twilight',
    flowers: { tulip: 3, lavender: 2 },
    ribbon: 'purple',
    wrapping: 'white',
    difficulty: 2,
    baseScore: 150,
  },

  // ── HARD ──────────────────────────────────────────────────────────────
  {
    id: 'elegant-romance',
    name: 'Elegant Romance',
    flowers: { rose: 4, lily: 2, babysBreath: 2 },
    ribbon: 'gold',
    wrapping: 'premium',
    difficulty: 3,
    baseScore: 220,
  },
  {
    id: 'rainbow-garden',
    name: 'Rainbow Garden',
    flowers: { rose: 1, tulip: 1, sunflower: 1, daisy: 1, lavender: 1 },
    ribbon: 'pink',
    wrapping: 'premium',
    difficulty: 3,
    baseScore: 220,
  },
  {
    id: 'princess-bouquet',
    name: 'Princess Bouquet',
    flowers: { rose: 3, lily: 2, babysBreath: 3 },
    ribbon: 'pink',
    wrapping: 'premium',
    difficulty: 3,
    baseScore: 220,
  },
  {
    id: 'golden-hour',
    name: 'Golden Hour',
    flowers: { sunflower: 3, rose: 2, daisy: 2 },
    ribbon: 'gold',
    wrapping: 'premium',
    difficulty: 3,
    baseScore: 220,
  },

  // ── VERY HARD ─────────────────────────────────────────────────────────
  {
    id: 'luxury-garden',
    name: 'Luxury Garden',
    flowers: { rose: 4, lily: 3, lavender: 2, babysBreath: 2 },
    ribbon: 'gold',
    wrapping: 'premium',
    difficulty: 4,
    baseScore: 300,
  },
  {
    id: 'grand-blossom',
    name: 'Grand Blossom',
    flowers: { rose: 3, tulip: 3, lily: 2, daisy: 2, babysBreath: 3 },
    ribbon: 'pink',
    wrapping: 'premium',
    difficulty: 4,
    baseScore: 300,
  },
  {
    id: 'midnight-violet',
    name: 'Midnight Violet',
    flowers: { lavender: 4, lily: 3, babysBreath: 2, rose: 1 },
    ribbon: 'purple',
    wrapping: 'premium',
    difficulty: 4,
    baseScore: 300,
  },
]

/** Score at which each difficulty tier starts appearing. */
export const DIFFICULTY_UNLOCK: Record<number, number> = {
  1: 0,
  2: 500,
  3: 1200,
  4: 2500,
}

/** Highest difficulty tier unlocked at the given score. */
export function unlockedTier(score: number): number {
  let tier = 1
  for (const [level, threshold] of Object.entries(DIFFICULTY_UNLOCK)) {
    if (score >= threshold) tier = Math.max(tier, Number(level))
  }
  return tier
}

/**
 * Pick the next order. Recipes from the newest unlocked tier are weighted
 * most heavily so the game keeps ramping without ever repeating the last one.
 */
export function pickRecipe(score: number, lastRecipeId?: string): Recipe {
  const tier = unlockedTier(score)
  const pool: Recipe[] = []

  for (const recipe of RECIPES) {
    if (recipe.difficulty > tier) continue
    // Newest tier appears 3x as often as the tier below it, and so on.
    const weight = Math.max(1, 3 - (tier - recipe.difficulty))
    for (let i = 0; i < weight; i++) pool.push(recipe)
  }

  const fresh = pool.filter((r) => r.id !== lastRecipeId)
  const choices = fresh.length > 0 ? fresh : pool
  return choices[Math.floor(Math.random() * choices.length)]
}
