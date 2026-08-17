interface Props {
  onBack: () => void
  onStart: () => void
}

const STEPS = [
  { icon: '👀', text: 'Read the customer’s request.' },
  { icon: '🌷', text: 'Pick the correct flowers — quantities matter!' },
  { icon: '📦', text: 'Choose the ribbon and the wrapping.' },
  { icon: '💐', text: 'Tap Make Bouquet to serve them.' },
  { icon: '✨', text: 'Earn points, and win seconds back on the clock.' },
  { icon: '🔥', text: 'Keep your combo alive for a big multiplier!' },
]

export function Tutorial({ onBack, onStart }: Props) {
  return (
    <div className="screen screen--howto">
      <div className="menu-card menu-card--wide">
        <h1 className="title title--sm">
          <span className="title__text">How to Play</span>
        </h1>

        <ol className="steps">
          {STEPS.map((step, i) => (
            <li key={i} className="steps__item" style={{ ['--i' as string]: i }}>
              <span className="steps__icon">{step.icon}</span>
              <span className="steps__text">{step.text}</span>
            </li>
          ))}
        </ol>

        <div className="rules">
          <p>
            ⏱️ You start with <strong>60 seconds</strong>. A perfect bouquet gives{' '}
            <strong>+3s</strong> (capped at 60s), a near-miss gives <strong>+1.5s</strong>.
          </p>
          <p>
            ❤️ Every customer has patience. If it runs out they leave — and your combo resets.
          </p>
          <p>🌟 Bigger, fancier bouquets unlock as your score climbs.</p>
        </div>

        <div className="menu-card__buttons">
          <button className="btn btn--primary btn--xl" onClick={onStart}>
            Let’s Go!
          </button>
          <button className="btn btn--ghost" onClick={onBack}>
            Back
          </button>
        </div>
      </div>
    </div>
  )
}
