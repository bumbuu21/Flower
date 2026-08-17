export type FlowerId =
  | 'rose'
  | 'tulip'
  | 'sunflower'
  | 'daisy'
  | 'lavender'
  | 'lily'
  | 'babysBreath'

export type WrappingId = 'kraft' | 'pink' | 'white' | 'lavender' | 'premium'

export type RibbonId = 'red' | 'pink' | 'white' | 'purple' | 'gold'

export interface Flower {
  id: FlowerId
  name: string
  emoji: string
  /** Petal / bloom colour used by the bouquet preview. */
  color: string
}

export interface Wrapping {
  id: WrappingId
  name: string
  /** Paper colour behind the bouquet. */
  color: string
  /** Slightly darker edge tone for the paper cone. */
  edge: string
}

export interface Ribbon {
  id: RibbonId
  name: string
  color: string
}

/** Flower counts. A missing key means "zero of this flower". */
export type FlowerCounts = Partial<Record<FlowerId, number>>

export interface Recipe {
  id: string
  name: string
  flowers: FlowerCounts
  ribbon: RibbonId
  wrapping: WrappingId
  /** 1 = easy … 4 = very hard. Drives unlock order, patience and pay. */
  difficulty: 1 | 2 | 3 | 4
  baseScore: number
}

export type HairStyle = 'long' | 'bob' | 'bun' | 'curly' | 'short' | 'ponytail' | 'twintails'

export interface CustomerProfile {
  id: string
  name: string
  personality: string
  /** Palette for the little SVG character. */
  skin: string
  hair: string
  hairStyle: HairStyle
  shirt: string
  /** Spoken lines; one is picked at random when they walk in. */
  lines: string[]
}

/** Drives the character's face. */
export type CustomerMood = 'idle' | 'worried' | 'happy' | 'sad'

/** A customer standing at the counter, with their order and patience. */
export interface ActiveCustomer {
  key: number
  profile: CustomerProfile
  recipe: Recipe
  line: string
  patienceMs: number
  patienceMaxMs: number
  /** 'in' → walking in, 'idle' → waiting, 'happy' | 'sad' → leaving. */
  mood: 'in' | 'idle' | 'happy' | 'sad'
  /** Counts down the leave animation once mood is 'happy' or 'sad'. */
  leaveMs: number
}

export type MatchKind = 'perfect' | 'good' | 'poor'

export interface MatchResult {
  kind: MatchKind
  /** 0–1: how well the stems match, counting both missing and extra flowers. */
  flowerAccuracy: number
  wrappingMatch: boolean
  ribbonMatch: boolean
  /** 0–1 overall, blending flower accuracy with the wrapping and ribbon. */
  quality: number
}

export interface ScoreBreakdown {
  base: number
  perfectBonus: number
  speedBonus: number
  multiplier: number
  total: number
  timeBonusMs: number
}

export interface Popup {
  id: number
  text: string
  tone: 'score' | 'time' | 'bad' | 'combo'
  /** Horizontal offset in px so stacked popups don't overlap exactly. */
  offset: number
  /** Game-clock timestamp (elapsed ms) used to age the popup out. */
  bornAt: number
}

export type Phase = 'menu' | 'howto' | 'playing' | 'paused' | 'gameover'
