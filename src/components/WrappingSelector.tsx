import { WRAPPINGS } from '../data/flowers'
import type { WrappingId } from '../types'

interface Props {
  selected: WrappingId | null
  onSelect: (id: WrappingId) => void
  disabled: boolean
}

export function WrappingSelector({ selected, onSelect, disabled }: Props) {
  return (
    <section className="tray tray--half">
      <h2 className="panel__title">📦 Wrapping</h2>
      <div className="options">
        {WRAPPINGS.map((wrap) => (
          <button
            key={wrap.id}
            type="button"
            className={`option${selected === wrap.id ? ' is-selected' : ''}`}
            onClick={() => onSelect(wrap.id)}
            disabled={disabled}
            aria-pressed={selected === wrap.id}
          >
            <i
              className="option__swatch"
              style={{ background: `linear-gradient(140deg, ${wrap.color}, ${wrap.edge})` }}
            />
            {wrap.name}
          </button>
        ))}
      </div>
    </section>
  )
}
