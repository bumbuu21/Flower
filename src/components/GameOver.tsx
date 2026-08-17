import { rateRun } from '../utils/scoring'
import type { BestRun } from '../utils/storage'

interface Props {
  score: number
  completedOrders: number
  perfectOrders: number
  bestCombo: number
  timeGainedMs: number
  best: BestRun
  isNewHighScore: boolean
  onPlayAgain: () => void
  onMenu: () => void
}

export function GameOver({
  score,
  completedOrders,
  perfectOrders,
  bestCombo,
  timeGainedMs,
  best,
  isNewHighScore,
  onPlayAgain,
  onMenu,
}: Props) {
  const rating = rateRun(score)

  return (
    <div className="screen screen--over">
      <div className="menu-card menu-card--wide results">
        <h1 className="title title--sm">
          <span className="title__flower">🌸</span>
          <span className="title__text">Shop Closed</span>
          <span className="title__flower">🌸</span>
        </h1>

        <p className="results__label">Final Score</p>
        <p className="results__score">{score.toLocaleString()}</p>

        <div className="results__stars" aria-label={`${rating.stars} out of 5 stars`}>
          {Array.from({ length: 5 }, (_, i) => (
            <span
              key={i}
              className={`star${i < rating.stars ? '' : ' is-dim'}`}
              style={{ ['--i' as string]: i }}
            >
              ⭐
            </span>
          ))}
        </div>

        <p className="results__rating">{rating.title}</p>
        <p className="results__blurb">{rating.blurb}</p>

        {isNewHighScore && <p className="results__new">🎉 NEW HIGH SCORE! 🎉</p>}

        <div className="results__grid">
          <div>
            <span>Orders completed</span>
            <strong>{completedOrders}</strong>
          </div>
          <div>
            <span>Perfect bouquets</span>
            <strong>{perfectOrders}</strong>
          </div>
          <div>
            <span>Best combo</span>
            <strong>x{bestCombo}</strong>
          </div>
          <div>
            <span>Time bonuses</span>
            <strong>+{Math.round(timeGainedMs / 1000)}s</strong>
          </div>
          <div className="results__grid-wide">
            <span>Best ever</span>
            <strong>{best.highScore.toLocaleString()}</strong>
          </div>
        </div>

        <div className="menu-card__buttons">
          <button className="btn btn--primary btn--xl" onClick={onPlayAgain}>
            Play Again
          </button>
          <button className="btn btn--ghost" onClick={onMenu}>
            Main Menu
          </button>
        </div>
      </div>
    </div>
  )
}
