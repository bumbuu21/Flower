interface Props {
  onResume: () => void
  onMenu: () => void
}

export function PauseOverlay({ onResume, onMenu }: Props) {
  return (
    <div className="overlay">
      <div className="overlay__card">
        <h2 className="overlay__title">Shop on a break ☕</h2>
        <p className="overlay__text">Your flowers will wait for you.</p>
        <div className="menu-card__buttons">
          <button className="btn btn--primary btn--xl" onClick={onResume}>
            Resume
          </button>
          <button className="btn btn--ghost" onClick={onMenu}>
            Quit to Menu
          </button>
        </div>
      </div>
    </div>
  )
}
