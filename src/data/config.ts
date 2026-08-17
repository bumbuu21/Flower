/** Every tunable number in one place. */
export const CONFIG = {
  /** Starting clock, and the ceiling time bonuses can never exceed. */
  startTimeMs: 60_000,
  maxTimeMs: 60_000,

  /** Time awarded back to the player. */
  perfectTimeBonusMs: 3_000,
  goodTimeBonusMs: 1_500,

  /** Scoring. */
  perfectBonus: 50,
  maxSpeedBonus: 50,
  /** Share of an order's quality that comes from the flowers themselves;
   *  the rest is split evenly between the wrapping and the ribbon. */
  flowerWeight: 0.75,
  /** Below this flower accuracy the bouquet just isn't what they asked for. */
  goodAccuracyFloor: 0.5,
  /** Points lost for a badly wrong bouquet, and for letting someone walk out. */
  wrongPenalty: 25,
  walkOutPenalty: 20,

  /** Patience in ms by recipe difficulty, before the late-game squeeze. */
  patienceByDifficulty: { 1: 17_000, 2: 21_000, 3: 26_000, 4: 31_000 } as Record<number, number>,
  /**
   * A skilled player keeps buying seconds back, so the shift can run well past
   * 60s. Patience keeps tightening over this much *elapsed* play, down to
   * `1 - patienceSqueeze` of the base — that's what eventually ends a great run.
   */
  patienceSqueeze: 0.6,
  patienceRampMs: 180_000,

  /**
   * How busy the counter gets. One customer to start, then the shop fills up.
   * Read newest-first, so keep this sorted by `afterMs` ascending.
   */
  customerRamp: [
    { afterMs: 0, max: 1 },
    { afterMs: 16_000, max: 2 },
    { afterMs: 38_000, max: 3 },
  ] as { afterMs: number; max: number }[],
  maxCustomerSlots: 3,

  /** Gap between arrivals, tightening as the shift goes on. */
  spawnDelayStartMs: 2_600,
  spawnDelayEndMs: 1_000,
  spawnRampMs: 75_000,

  /** Animation windows for a customer arriving and leaving. */
  walkInMs: 420,
  leaveMs: 700,

  /** Clock is styled as urgent below this. */
  urgentTimeMs: 10_000,

  /** Score target shown as the level goal bar in the HUD. */
  levelGoal: 2_000,

  /** localStorage key for the best run. */
  storageKey: 'bloom-and-bouquet:v1',
} as const
