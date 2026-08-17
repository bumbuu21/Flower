import { CONFIG } from '../data/config'
import { ComboDisplay } from './ComboDisplay'

interface Props {
  score: number
  timeMs: number
  combo: number
  completedOrders: number
  waitingCount: number
  muted: boolean
  onToggleMute: () => void
  onPause: () => void
}

export function GameHUD({
  score,
  timeMs,
  combo,
  completedOrders,
  waitingCount,
  muted,
  onToggleMute,
  onPause,
}: Props) {
  const seconds = Math.ceil(timeMs / 1000)
  const urgent = timeMs <= CONFIG.urgentTimeMs
  const clockFill = Math.max(0, Math.min(1, timeMs / CONFIG.maxTimeMs))

  // The goal bar keeps stepping up so there is always a target just ahead.
  const tier = Math.floor(score / CONFIG.levelGoal)
  const goal = (tier + 1) * CONFIG.levelGoal
  const goalFill = (score - tier * CONFIG.levelGoal) / CONFIG.levelGoal

  return (
    <header className="hud">
      <div className="hud__side">
        <div className="hud__logo">
          <span className="hud__logo-mark">🌸</span>
          <span className="hud__logo-text">
            Bloom
            <small>&amp; Bouquet</small>
          </span>
        </div>

        <div className="pill" title="Customers waiting">
          <span aria-hidden="true">👥</span> {waitingCount}
        </div>
        <div className="pill" title="Orders served">
          <span aria-hidden="true">💐</span> {completedOrders}
        </div>
      </div>

      <div className="hud__center">
        <div className="hud__score">
          <span className="hud__score-label">Score</span>
          <span className="hud__score-value">{score.toLocaleString()}</span>
        </div>
        <div className="goal">
          <div className="goal__track">
            <div className="goal__fill" style={{ transform: `scaleX(${goalFill})` }} />
          </div>
          <span className="goal__text">
            Level {tier + 1} · next {goal.toLocaleString()}
          </span>
        </div>
      </div>

      <div className="hud__side hud__side--end">
        <ComboDisplay combo={combo} />

        <div className={`clock${urgent ? ' is-urgent' : ''}`}>
          <svg className="clock__ring" viewBox="0 0 44 44" aria-hidden="true">
            <circle className="clock__track" cx="22" cy="22" r="19" />
            <circle
              className="clock__progress"
              cx="22"
              cy="22"
              r="19"
              style={{ strokeDashoffset: 119.4 * (1 - clockFill) }}
            />
          </svg>
          <span className="clock__value">{seconds}</span>
        </div>

        <button className="icon-btn" onClick={onToggleMute} aria-label={muted ? 'Unmute' : 'Mute'}>
          {muted ? '🔇' : '🔊'}
        </button>
        <button className="icon-btn" onClick={onPause} aria-label="Pause">
          ❚❚
        </button>
      </div>
    </header>
  )
}
