import type { ActiveCustomer, CustomerMood, FlowerId, RibbonId, WrappingId } from '../types'
import { patienceFraction } from '../utils/scoring'
import { CustomerAvatar } from './CustomerAvatar'
import { OrderBubble } from './OrderBubble'

interface Props {
  customer: ActiveCustomer
  active: boolean
  selectedFlowers: Record<FlowerId, number>
  wrapping: WrappingId | null
  ribbon: RibbonId | null
  onFocus: (key: number) => void
}

const WORRY_AT = 0.35

export function Customer({ customer, active, selectedFlowers, wrapping, ribbon, onFocus }: Props) {
  const frac = patienceFraction(customer.patienceMs, customer.patienceMaxMs)
  const worried = frac <= WORRY_AT && customer.mood === 'idle'
  const leaving = customer.mood === 'happy' || customer.mood === 'sad'

  const mood: CustomerMood =
    customer.mood === 'happy'
      ? 'happy'
      : customer.mood === 'sad'
        ? 'sad'
        : worried
          ? 'worried'
          : 'idle'

  return (
    <button
      type="button"
      className={[
        'customer',
        `customer--${customer.mood}`,
        active ? 'is-active' : '',
        worried ? 'is-worried' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={() => onFocus(customer.key)}
      disabled={leaving}
      aria-pressed={active}
      aria-label={`${customer.profile.name} — ${customer.recipe.name}`}
    >
      <OrderBubble
        recipe={customer.recipe}
        selectedFlowers={selectedFlowers}
        wrapping={wrapping}
        ribbon={ribbon}
        active={active}
      />

      <div className="customer__person">
        <CustomerAvatar profile={customer.profile} mood={mood} />
        {worried && <span className="customer__hurry">Hurry!</span>}
        {customer.mood === 'happy' && (
          <span className="customer__reaction" aria-hidden="true">
            💖
          </span>
        )}
      </div>

      <div className="customer__foot">
        <span className="customer__name">{customer.profile.name}</span>
        <div className={`patience${worried ? ' is-low' : ''}`}>
          <div className="patience__fill" style={{ transform: `scaleX(${frac})` }} />
        </div>
      </div>
    </button>
  )
}
