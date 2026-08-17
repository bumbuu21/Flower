import type { Flower } from '../types'

interface Props {
  flower: Flower
  /** How many of this flower are already on the bouquet table. */
  count: number
  disabled: boolean
  onAdd: (id: Flower['id']) => void
}

/** A bucket of stems on the counter. Tapping it drops one into the bouquet. */
export function FlowerStation({ flower, count, disabled, onAdd }: Props) {
  return (
    <button
      type="button"
      className={`station${count > 0 ? ' is-stocked' : ''}`}
      style={{ ['--accent' as string]: flower.color }}
      onClick={() => onAdd(flower.id)}
      disabled={disabled}
      aria-label={`Add ${flower.name}`}
    >
      <span className="station__blooms" aria-hidden="true">
        <i>{flower.emoji}</i>
        <i>{flower.emoji}</i>
        <i>{flower.emoji}</i>
      </span>

      <svg className="station__bucket" viewBox="0 0 100 64" aria-hidden="true">
        <path d="M8 12h84l-9 46a8 8 0 0 1-8 6H25a8 8 0 0 1-8-6z" fill="var(--accent)" />
        <path d="M8 12h84l-2 10H10z" fill="#000" opacity="0.16" />
        <path d="M4 4h92a4 4 0 0 1 0 10H4a4 4 0 0 1 0-10z" fill="var(--accent)" />
        <path d="M4 4h92a4 4 0 0 1 0 10H4a4 4 0 0 1 0-10z" fill="#fff" opacity="0.28" />
        <ellipse cx="30" cy="40" rx="7" ry="14" fill="#fff" opacity="0.2" />
      </svg>

      <span className="station__label">{flower.name}</span>

      {count > 0 && (
        <span className="station__badge" key={count}>
          {count}
        </span>
      )}
    </button>
  )
}
