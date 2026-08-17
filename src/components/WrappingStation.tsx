import { WRAPPINGS } from '../data/flowers'
import type { WrappingId } from '../types'

interface Props {
  selected: WrappingId | null
  onSelect: (id: WrappingId) => void
  disabled: boolean
}

/** Rolls of wrapping paper standing in a rack. */
export function WrappingStation({ selected, onSelect, disabled }: Props) {
  return (
    <div className="bench">
      <span className="bench__title">📦 Wrapping</span>
      <div className="bench__items">
        {WRAPPINGS.map((wrap) => (
          <button
            key={wrap.id}
            type="button"
            className={`roll${selected === wrap.id ? ' is-selected' : ''}`}
            onClick={() => onSelect(wrap.id)}
            disabled={disabled}
            aria-pressed={selected === wrap.id}
            aria-label={`${wrap.name} wrapping`}
          >
            <svg viewBox="0 0 40 56" aria-hidden="true">
              <rect x="8" y="6" width="24" height="46" rx="6" fill={wrap.color} />
              <rect x="8" y="6" width="9" height="46" rx="5" fill="#fff" opacity="0.3" />
              <ellipse cx="20" cy="7" rx="12" ry="5" fill={wrap.edge} />
              <ellipse cx="20" cy="7" rx="6" ry="2.4" fill="#000" opacity="0.16" />
            </svg>
            <span>{wrap.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
