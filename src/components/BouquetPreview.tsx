import { FLOWERS, RIBBON_BY_ID, WRAPPING_BY_ID } from '../data/flowers'
import type { FlowerId, RibbonId, WrappingId } from '../types'

interface Props {
  flowers: Record<FlowerId, number>
  wrapping: WrappingId | null
  ribbon: RibbonId | null
  burstKey: number
  shakeKey: number
}

/** Expand `{rose: 2}` into `['rose', 'rose']` so we can lay out real stems. */
function toStems(flowers: Record<FlowerId, number>): FlowerId[] {
  const stems: FlowerId[] = []
  for (const flower of FLOWERS) {
    for (let i = 0; i < (flowers[flower.id] ?? 0); i++) stems.push(flower.id)
  }
  return stems
}

export function BouquetPreview({ flowers, wrapping, ribbon, burstKey, shakeKey }: Props) {
  const stems = toStems(flowers)
  const paper = wrapping ? WRAPPING_BY_ID[wrapping] : null
  const bow = ribbon ? RIBBON_BY_ID[ribbon] : null
  const middle = (stems.length - 1) / 2

  return (
    <section className="preview">
      <h2 className="panel__title">Your Bouquet</h2>

      {/* Remounting on shakeKey replays the shake; key 0 is the calm first mount. */}
      <div className={`bouquet${shakeKey > 0 ? ' is-shaking' : ''}`} key={`shake-${shakeKey}`}>
        {burstKey > 0 && (
          <div className="burst" key={burstKey}>
            {['✨', '💫', '🌟', '✨', '💫', '🌟'].map((s, i) => (
              <span key={i} style={{ ['--i' as string]: i }}>
                {s}
              </span>
            ))}
          </div>
        )}

        <div className="bouquet__blooms">
          {stems.length === 0 && <p className="bouquet__hint">Pick some flowers 🌿</p>}
          {stems.map((id, i) => {
            const offset = i - middle
            const flower = FLOWERS.find((f) => f.id === id)!
            return (
              <span
                key={`${id}-${i}`}
                className="stem"
                style={{
                  ['--rot' as string]: `${offset * 7}deg`,
                  ['--lift' as string]: `${-Math.max(0, 16 - Math.abs(offset) * 7)}px`,
                  ['--glow' as string]: flower.color,
                  ['--d' as string]: `${i * 35}ms`,
                }}
              >
                {flower.emoji}
              </span>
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
          <span className="bouquet__bow">🎀</span>
        </div>
      </div>
    </section>
  )
}
