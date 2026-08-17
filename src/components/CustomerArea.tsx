import { CONFIG } from '../data/config'
import type { ActiveCustomer, FlowerId, RibbonId, WrappingId } from '../types'
import { Customer } from './Customer'
import { ShopBackground } from './ShopBackground'
import { ShopSign } from './ShopSign'

interface Props {
  customers: ActiveCustomer[]
  activeKey: number | null
  slots: number
  selectedFlowers: Record<FlowerId, number>
  wrapping: WrappingId | null
  ribbon: RibbonId | null
  onFocus: (key: number) => void
}

export function CustomerArea({
  customers,
  activeKey,
  slots,
  selectedFlowers,
  wrapping,
  ribbon,
  onFocus,
}: Props) {
  // Reserve the slots the shop is currently open to, so customers hold their
  // place instead of sliding around as neighbours come and go.
  const placeholders = Math.max(0, Math.min(slots, CONFIG.maxCustomerSlots) - customers.length)

  return (
    <section className="shop">
      <ShopBackground />

      <div className="shop__signboard">
        <ShopSign variant="wall" />
      </div>

      <div className="shop__queue">
        {customers.map((customer) => (
          <Customer
            key={customer.key}
            customer={customer}
            active={customer.key === activeKey}
            selectedFlowers={selectedFlowers}
            wrapping={wrapping}
            ribbon={ribbon}
            onFocus={onFocus}
          />
        ))}

        {Array.from({ length: placeholders }, (_, i) => (
          <div key={`slot-${i}`} className="customer-slot" aria-hidden="true">
            <span>🌿</span>
          </div>
        ))}
      </div>
    </section>
  )
}
