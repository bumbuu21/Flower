import { RIBBONS } from '../data/flowers'
import type { RibbonId } from '../types'

interface Props {
  selected: RibbonId | null
  onSelect: (id: RibbonId) => void
  disabled: boolean
}

/** Spools of ribbon on the bench. */
export function RibbonStation({ selected, onSelect, disabled }: Props) {
  return (
    <div className="bench">
      <span className="bench__title">🎀 Ribbon</span>
      <div className="bench__items">
        {RIBBONS.map((ribbon) => (
          <button
            key={ribbon.id}
            type="button"
            className={`spool${selected === ribbon.id ? ' is-selected' : ''}`}
            onClick={() => onSelect(ribbon.id)}
            disabled={disabled}
            aria-pressed={selected === ribbon.id}
            aria-label={`${ribbon.name} ribbon`}
          >
            <svg viewBox="0 0 44 44" aria-hidden="true">
              <circle cx="22" cy="22" r="17" fill={ribbon.color} />
              <circle cx="22" cy="22" r="17" fill="none" stroke="#000" strokeOpacity="0.12" strokeWidth="2" />
              <path d="M5 22h34" stroke="#fff" strokeOpacity="0.35" strokeWidth="3" />
              <circle cx="22" cy="22" r="6" fill="#fff" opacity="0.85" />
              <circle cx="22" cy="22" r="2.5" fill="#00000022" />
            </svg>
            <span>{ribbon.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
