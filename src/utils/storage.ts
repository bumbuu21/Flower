import { CONFIG } from '../data/config'

export interface BestRun {
  highScore: number
  bestCombo: number
  bestPerfect: number
}

const EMPTY: BestRun = { highScore: 0, bestCombo: 0, bestPerfect: 0 }

export function loadBest(): BestRun {
  try {
    const raw = localStorage.getItem(CONFIG.storageKey)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw) as Partial<BestRun>
    return {
      highScore: Number(parsed.highScore) || 0,
      bestCombo: Number(parsed.bestCombo) || 0,
      bestPerfect: Number(parsed.bestPerfect) || 0,
    }
  } catch {
    // Private mode / disabled storage — the game still plays fine.
    return EMPTY
  }
}

export function saveBest(best: BestRun): void {
  try {
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(best))
  } catch {
    /* ignore */
  }
}
