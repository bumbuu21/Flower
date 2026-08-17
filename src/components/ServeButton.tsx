interface Props {
  ready: boolean
  hint: string | null
  onServe: () => void
  onClear: () => void
  canClear: boolean
}

export function ServeButton({ ready, hint, onServe, onClear, canClear }: Props) {
  return (
    <div className="serve">
      <button className="btn btn--ghost btn--sm" onClick={onClear} disabled={!canClear}>
        Clear
      </button>

      <button
        className={`serve__btn${ready ? ' is-ready' : ''}`}
        onClick={onServe}
        disabled={!ready}
      >
        <span className="serve__icon" aria-hidden="true">
          💐
        </span>
        <span className="serve__text">{ready ? 'Serve Customer' : (hint ?? 'Serve')}</span>
      </button>
    </div>
  )
}
