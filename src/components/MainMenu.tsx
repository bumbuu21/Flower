import { useState } from 'react'
import type { BestRun } from '../utils/storage'
import { ShopSign } from './ShopSign'

interface Props {
  best: BestRun
  onStart: () => void
  onHowTo: () => void
  muted: boolean
  onToggleMute: () => void
}

const PETALS = ['🌸', '🌷', '🌼', '💜', '🌹', '🌿', '🌻', '🤍']

export function MainMenu({ best, onStart, onHowTo, muted, onToggleMute }: Props) {
  const [showScores, setShowScores] = useState(false)

  return (
    <div className="screen screen--menu">
      <div className="menu-scene" aria-hidden="true">
        <img src="/shop-front.png" alt="" decoding="async" />
        <div className="menu-scene__scrim" />
      </div>

      <div className="petals" aria-hidden="true">
        {PETALS.map((petal, i) => (
          <span key={i} className="petals__item" style={{ ['--i' as string]: i }}>
            {petal}
          </span>
        ))}
      </div>

      <button
        className="icon-btn icon-btn--float"
        onClick={onToggleMute}
        aria-label={muted ? 'Unmute' : 'Mute'}
      >
        {muted ? '🔇' : '🔊'}
      </button>

      <ShopSign variant="hero" />

      <div className="menu-card">
        <h1 className="title">
          <span className="title__flower">🌸</span>
          <span className="title__text">Bloom &amp; Bouquet</span>
          <span className="title__flower">🌸</span>
        </h1>
        <p className="subtitle">“Create something beautiful.”</p>

        <p className="greeting">Hi Indira, ready to sell some bouquets?</p>

        <div className="menu-card__buttons">
          <button className="btn btn--primary btn--xl" onClick={onStart}>
            Start Game
          </button>
          <button className="btn btn--ghost" onClick={onHowTo}>
            How to Play
          </button>
          <button className="btn btn--ghost" onClick={() => setShowScores((v) => !v)}>
            High Score
          </button>
        </div>

        {showScores && (
          <div className="scores-card">
            {best.highScore > 0 ? (
              <>
                <div className="scores-card__row">
                  <span>Best score</span>
                  <strong>{best.highScore.toLocaleString()}</strong>
                </div>
                <div className="scores-card__row">
                  <span>Best combo</span>
                  <strong>x{best.bestCombo}</strong>
                </div>
                <div className="scores-card__row">
                  <span>Most perfect bouquets</span>
                  <strong>{best.bestPerfect}</strong>
                </div>
              </>
            ) : (
              <p className="scores-card__empty">No bouquets sold yet — your shop awaits! 🌿</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
