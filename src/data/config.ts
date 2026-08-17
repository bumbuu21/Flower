/** Every tunable number in one place. */
export const CONFIG = {
  /** Starting clock, and the ceiling time bonuses can never exceed. */
  startTimeMs: 60_000,
  maxTimeMs: 60_000,

  /** Time awarded back to the player. */
  perfectTimeBonusMs: 3_000,
  partialTimeBonusMs: 1_500,

  /** Scoring. */
  perfectBonus: 50,
  maxSpeedBonus: 50,
  /** A partial match (right flowers, wrong wrap or ribbon) pays this fraction. */
  partialScoreRatio: 0.4,
  /** Points lost for handing over completely the wrong flowers. */
  wrongPenalty: 25,

  /** Patience in ms by recipe difficulty, before the late-game squeeze. */
  patienceByDifficulty: { 1: 15_000, 2: 19_000, 3: 24_000, 4: 29_000 } as Record<number, number>,
  /**
   * A skilled player keeps buying seconds back, so the shift can run well past
   * 60s. Patience keeps tightening over this much *elapsed* play, down to
   * `1 - patienceSqueeze` of the base — that's what eventually ends a great run.
   */
  patienceSqueeze: 0.6,
  patienceRampMs: 180_000,

  /** Gap between one customer leaving and the next arriving. */
  spawnDelayStartMs: 900,
  spawnDelayEndMs: 400,
  spawnRampMs: 60_000,

  /** Clock is styled as urgent below this. */
  urgentTimeMs: 10_000,

  /** localStorage key for the best run. */
  storageKey: 'bloom-and-bouquet:v1',
} as const
