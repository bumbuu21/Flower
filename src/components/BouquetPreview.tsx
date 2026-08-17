import { FLOWERS, FLOWER_BY_ID, RIBBON_BY_ID, WRAPPING_BY_ID } from '../data/flowers'
import type { FlowerId, RibbonId, WrappingId } from '../types'

interface Props {
  flowers: Record<FlowerId, number>
  wrapping: WrappingId | null
  ribbon: RibbonId | null
  burstKey: number
  shakeKey: number
  /** Tapping a stem takes it back off the table. */
  onRemove: (id: FlowerId) => void
  hasCustomer: boolean
}

/** Expand `{rose: 2}` into `['rose', 'rose']` so we can lay out real stems. */
function toStems(flowers: Record<FlowerId, number>): FlowerId[] {
  const stems: FlowerId[] = []
  for (const flower of FLOWERS) {
    for (let i = 0; i < (flowers[flower.id] ?? 0); i++) stems.push(flower.id)
  }
  return stems
}

export function BouquetPreview({
  flowers,
  wrapping,
  ribbon,
  burstKey,
  shakeKey,
  onRemove,
  hasCustomer,
}: Props) {
  const stems = toStems(flowers)
  const paper = wrapping ? WRAPPING_BY_ID[wrapping] : null
  const bow = ribbon ? RIBBON_BY_ID[ribbon] : null
  const middle = (stems.length - 1) / 2

  return (
    <div className="bouquet-table">
      <span className="bouquet-table__label">Bouquet Table</span>

      {/* Remounting on shakeKey replays the shake; key 0 is the calm first mount. */}
      <div className={`bouquet${shakeKey > 0 ? ' is-shaking' : ''}`} key={`shake-${shakeKey}`}>
        {burstKey > 0 && (
          <div className="burst" key={burstKey} aria-hidden="true">
            {['✨', '💫', '🌟', '✨', '💫', '🌟'].map((s, i) => (
              <span key={i} style={{ ['--i' as string]: i }}>
                {s}
              </span>
            ))}
          </div>
        )}

        <div className="bouquet__blooms">
          {stems.length === 0 && (
            <p className="bouquet__hint">
              {hasCustomer ? 'Tap the buckets to add flowers 🌿' : 'Waiting for a customer…'}
            </p>
          )}

          {stems.map((id, i) => {
            const offset = i - middle
            const flower = FLOWER_BY_ID[id]
            return (
              <button
                type="button"
                key={`${id}-${i}`}
                className="stem"
                onClick={() => onRemove(id)}
                title={`Remove ${flower.name}`}
                aria-label={`Remove ${flower.name}`}
                style={{
                  ['--rot' as string]: `${offset * 7}deg`,
                  ['--lift' as string]: `${-Math.max(0, 18 - Math.abs(offset) * 7)}px`,
                  ['--glow' as string]: flower.color,
                  ['--d' as string]: `${i * 35}ms`,
                }}
              >
                {flower.emoji}
              </button>
            )
          })}
        </div>

        <div
          className={`bouquet__wrap${paper ? ' is-set' : ''}`}
          style={
            paper
              ? { background: `linear-gradient(160deg, ${paper.color}, ${paper.edge})` }
              : undefined
          }
        >
          <span className="bouquet__wrapname">{paper ? paper.name : 'no wrap'}</span>
        </div>

        <div
          className={`bouquet__ribbon${bow ? ' is-set' : ''}`}
          style={bow ? { background: bow.color } : undefined}
        >
          <span className="bouquet__bow" aria-hidden="true">
            🎀
          </span>
        </div>
      </div>
    </div>
  )
}
