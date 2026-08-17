import { FLOWER_BY_ID, RIBBON_BY_ID, WRAPPING_BY_ID } from '../data/flowers'
import type { FlowerId, Recipe, RibbonId, WrappingId } from '../types'

interface Props {
  recipe: Recipe
  /** The bouquet in progress, so the ticket can tick itself off live. */
  selectedFlowers: Record<FlowerId, number>
  wrapping: WrappingId | null
  ribbon: RibbonId | null
  /** Only the focused customer's ticket shows live progress. */
  active: boolean
}

export function OrderBubble({ recipe, selectedFlowers, wrapping, ribbon, active }: Props) {
  const entries = Object.entries(recipe.flowers) as [FlowerId, number][]

  return (
    <div className={`ticket${active ? ' is-active' : ''}`}>
      <span className="ticket__name">{recipe.name}</span>

      <ul className="ticket__flowers">
        {entries.map(([id, needed]) => {
          const have = active ? (selectedFlowers[id] ?? 0) : 0
          const state = !active ? '' : have === needed ? ' is-done' : have > needed ? ' is-over' : ''
          return (
            <li key={id} className={`ticket__row${state}`}>
              <span className="ticket__emoji">{FLOWER_BY_ID[id].emoji}</span>
              <span className="ticket__count">×{needed}</span>
              {active && have > 0 && <span className="ticket__have">{have}</span>}
            </li>
          )
        })}
      </ul>

      <div className="ticket__finish">
        <span className={`ticket__chip${active && wrapping === recipe.wrapping ? ' is-done' : ''}`}>
          <i style={{ background: WRAPPING_BY_ID[recipe.wrapping].color }} />
          {WRAPPING_BY_ID[recipe.wrapping].name}
        </span>
        <span className={`ticket__chip${active && ribbon === recipe.ribbon ? ' is-done' : ''}`}>
          <i style={{ background: RIBBON_BY_ID[recipe.ribbon].color }} />
          {RIBBON_BY_ID[recipe.ribbon].name}
        </span>
      </div>

      <span className="ticket__tail" aria-hidden="true" />
    </div>
  )
}
