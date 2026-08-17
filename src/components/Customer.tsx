import type { ActiveCustomer } from '../types'
import { patienceFraction } from '../utils/scoring'

const HEARTS = 5

interface Props {
  customer: ActiveCustomer | null
}

export function Customer({ customer }: Props) {
  if (!customer) {
    return (
      <div className="customer customer--empty">
        <div className="customer__waiting">
          <span className="customer__dots">
            <i /> <i /> <i />
          </span>
          <p>Next customer is on the way…</p>
        </div>
      </div>
    )
  }

  const frac = patienceFraction(customer.patienceMs, customer.patienceMaxMs)
  const heartsLeft = Math.ceil(frac * HEARTS)
  const worried = frac <= 0.35 && customer.mood === 'idle'

  const face =
    customer.mood === 'happy' ? '😍' : customer.mood === 'sad' ? '😞' : worried ? '😰' : '🙂'

  return (
    <div
      className={`customer customer--${customer.mood}${worried ? ' is-worried' : ''}`}
      key={customer.key}
    >
      <div className="customer__avatar" style={{ background: customer.profile.tint }}>
        <span className="customer__person">{customer.profile.avatar}</span>
        <span className="customer__mood">{face}</span>
      </div>

      <div className="customer__info">
        <div className="customer__nameline">
          <span className="customer__name">{customer.profile.name}</span>
          <span className="customer__tag">{customer.profile.personality}</span>
        </div>

        <div className="bubble">{customer.line}</div>

        <div className="patience" aria-label={`Patience ${heartsLeft} of ${HEARTS}`}>
          {Array.from({ length: HEARTS }, (_, i) => (
            <span key={i} className={`patience__heart${i < heartsLeft ? '' : ' is-gone'}`}>
              {i < heartsLeft ? '❤️' : '🤍'}
            </span>
          ))}
          {worried && <span className="patience__hurry">Hurry!</span>}
        </div>
      </div>
    </div>
  )
}
