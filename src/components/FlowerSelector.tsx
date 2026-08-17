import { FLOWERS, MAX_PER_FLOWER } from '../data/flowers'
import type { FlowerId } from '../types'

interface Props {
  selected: Record<FlowerId, number>
  onAdd: (id: FlowerId) => void
  onRemove: (id: FlowerId) => void
  disabled: boolean
}

export function FlowerSelector({ selected, onAdd, onRemove, disabled }: Props) {
  return (
    <section className="tray">
      <h2 className="panel__title">Flowers</h2>
      <div className="flowers">
        {FLOWERS.map((flower) => {
          const count = selected[flower.id] ?? 0
          return (
            <div
              key={flower.id}
              className={`flower-card${count > 0 ? ' is-active' : ''}`}
              style={{ ['--accent' as string]: flower.color }}
            >
              <button
                type="button"
                className="flower-card__main"
                onClick={() => onAdd(flower.id)}
                disabled={disabled || count >= MAX_PER_FLOWER}
                aria-label={`Add ${flower.name}`}
              >
                <span className="flower-card__emoji" key={count}>
                  {flower.emoji}
                </span>
                <span className="flower-card__name">{flower.name}</span>
              </button>

              <div className="stepper">
                <button
                  type="button"
                  onClick={() => onRemove(flower.id)}
                  disabled={disabled || count === 0}
                  aria-label={`Remove one ${flower.name}`}
                >
                  −
                </button>
                <span className="stepper__count" key={`c${count}`}>
                  {count}
                </span>
                <button
                  type="button"
                  onClick={() => onAdd(flower.id)}
                  disabled={disabled || count >= MAX_PER_FLOWER}
                  aria-label={`Add one ${flower.name}`}
                >
                  +
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
