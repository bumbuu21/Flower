import { RIBBONS } from '../data/flowers'
import type { RibbonId } from '../types'

interface Props {
  selected: RibbonId | null
  onSelect: (id: RibbonId) => void
  disabled: boolean
}

export function RibbonSelector({ selected, onSelect, disabled }: Props) {
  return (
    <section className="tray tray--half">
      <h2 className="panel__title">🎀 Ribbon</h2>
      <div className="options">
        {RIBBONS.map((ribbon) => (
          <button
            key={ribbon.id}
            type="button"
            className={`option${selected === ribbon.id ? ' is-selected' : ''}`}
            onClick={() => onSelect(ribbon.id)}
            disabled={disabled}
            aria-pressed={selected === ribbon.id}
          >
            <i className="option__swatch option__swatch--ribbon" style={{ background: ribbon.color }} />
            {ribbon.name}
          </button>
        ))}
      </div>
    </section>
  )
}
