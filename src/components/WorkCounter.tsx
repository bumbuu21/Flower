import { FLOWERS } from '../data/flowers'
import type { FlowerId, RibbonId, WrappingId } from '../types'
import { BouquetPreview } from './BouquetPreview'
import { FlowerStation } from './FlowerStation'
import { RibbonStation } from './RibbonStation'
import { ServeButton } from './ServeButton'
import { WrappingStation } from './WrappingStation'

interface Props {
  selectedFlowers: Record<FlowerId, number>
  wrapping: WrappingId | null
  ribbon: RibbonId | null
  burstKey: number
  shakeKey: number
  hasCustomer: boolean
  serveReady: boolean
  serveHint: string | null
  canClear: boolean
  onAddFlower: (id: FlowerId) => void
  onRemoveFlower: (id: FlowerId) => void
  onSetWrapping: (id: WrappingId) => void
  onSetRibbon: (id: RibbonId) => void
  onClear: () => void
  onServe: () => void
}

/** The player's side of the shop: buckets, bench, bouquet table, serve. */
export function WorkCounter(props: Props) {
  const {
    selectedFlowers,
    wrapping,
    ribbon,
    burstKey,
    shakeKey,
    hasCustomer,
    serveReady,
    serveHint,
    canClear,
    onAddFlower,
    onRemoveFlower,
    onSetWrapping,
    onSetRibbon,
    onClear,
    onServe,
  } = props

  return (
    <section className="counter">
      <div className="counter__edge" aria-hidden="true" />

      <div className="counter__inner">
        <div className="counter__stations">
          <div className="buckets">
            {FLOWERS.map((flower) => (
              <FlowerStation
                key={flower.id}
                flower={flower}
                count={selectedFlowers[flower.id] ?? 0}
                disabled={!hasCustomer}
                onAdd={onAddFlower}
              />
            ))}
          </div>

          <div className="benches">
            <WrappingStation selected={wrapping} onSelect={onSetWrapping} disabled={!hasCustomer} />
            <RibbonStation selected={ribbon} onSelect={onSetRibbon} disabled={!hasCustomer} />
          </div>
        </div>

        <div className="counter__assembly">
          <BouquetPreview
            flowers={selectedFlowers}
            wrapping={wrapping}
            ribbon={ribbon}
            burstKey={burstKey}
            shakeKey={shakeKey}
            onRemove={onRemoveFlower}
            hasCustomer={hasCustomer}
          />
          <ServeButton
            ready={serveReady}
            hint={serveHint}
            onServe={onServe}
            onClear={onClear}
            canClear={canClear}
          />
        </div>
      </div>
    </section>
  )
}
