import { comboMultiplier } from '../utils/scoring'

interface Props {
  combo: number
}

/** Only shows up once a streak is actually going, then bounces on every step. */
export function ComboDisplay({ combo }: Props) {
  if (combo < 2) return null

  return (
    <div className={`combo${combo >= 5 ? ' combo--blazing' : ''}`} key={combo}>
      <span className="combo__flame" aria-hidden="true">
        🔥
      </span>
      <span className="combo__count">x{combo}</span>
      <span className="combo__mult">{comboMultiplier(combo).toFixed(1)}×</span>
    </div>
  )
}
