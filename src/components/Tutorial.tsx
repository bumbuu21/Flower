interface Props {
  onBack: () => void
  onStart: () => void
}

const STEPS = [
  { icon: '👀', text: 'Read the order ticket above each customer.' },
  { icon: '🪣', text: 'Tap the flower buckets — quantities matter!' },
  { icon: '📦', text: 'Pick the wrapping roll and the ribbon spool.' },
  { icon: '💐', text: 'Hit Serve Customer to hand the bouquet over.' },
  { icon: '👥', text: 'Busy? Tap another customer to switch to their order.' },
  { icon: '🔥', text: 'Perfect bouquets build your combo multiplier!' },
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
          <p>
            🌼 Close counts! A bouquet that isn’t quite right still pays, scaled by how well it
            matches. Only a flawless one cashes in the combo.
          </p>
          <p>🌟 Bigger bouquets and busier queues unlock as your score climbs.</p>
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
