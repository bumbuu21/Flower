import { CONFIG } from '../data/config'
import { comboMultiplier } from '../utils/scoring'

interface Props {
  score: number
  timeMs: number
  combo: number
  muted: boolean
  onToggleMute: () => void
  onQuit: () => void
}

export function Header({ score, timeMs, combo, muted, onToggleMute, onQuit }: Props) {
  const seconds = Math.ceil(timeMs / 1000)
  const urgent = timeMs <= CONFIG.urgentTimeMs
  const fill = Math.max(0, Math.min(1, timeMs / CONFIG.maxTimeMs))

  return (
    <header className="header">
      <div className="header__row">
        <button className="icon-btn" onClick={onQuit} aria-label="Back to menu">
          ‹
        </button>

        <div className="header__brand">🌸 Bloom &amp; Bouquet 🌸</div>

        <button
          className="icon-btn"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute' : 'Mute'}
          aria-pressed={muted}
        >
          {muted ? '🔇' : '🔊'}
        </button>
      </div>

      <div className="header__stats">
        <div className="stat">
          <span className="stat__label">Score</span>
          <span className="stat__value" key={score}>
            {score.toLocaleString()}
          </span>
        </div>

        <div className={`stat stat--time${urgent ? ' is-urgent' : ''}`}>
          <span className="stat__label">Time</span>
          <span className="stat__value">{seconds}s</span>
        </div>

        <div className={`stat stat--combo${combo >= 2 ? ' is-hot' : ''}`}>
          <span className="stat__label">Combo</span>
          <span className="stat__value">
            {combo >= 2 ? `🔥 x${combo}` : `x${Math.max(1, combo)}`}
          </span>
          {combo >= 2 && (
            <span className="stat__hint">{comboMultiplier(combo).toFixed(1)}× points</span>
          )}
        </div>
      </div>

      <div className={`timebar${urgent ? ' is-urgent' : ''}`}>
        <div className="timebar__fill" style={{ transform: `scaleX(${fill})` }} />
      </div>
    </header>
  )
}
