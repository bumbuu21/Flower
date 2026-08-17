import { FLOWER_BY_ID, RIBBON_BY_ID, WRAPPING_BY_ID } from '../data/flowers'
import type { FlowerId, Recipe, RibbonId, WrappingId } from '../types'

interface Props {
  recipe: Recipe | null
  selectedFlowers: Record<FlowerId, number>
  wrapping: WrappingId | null
  ribbon: RibbonId | null
}

const DIFFICULTY_LABEL: Record<number, string> = {
  1: 'Easy',
  2: 'Medium',
  3: 'Hard',
  4: 'Deluxe',
}

export function OrderCard({ recipe, selectedFlowers, wrapping, ribbon }: Props) {
  if (!recipe) {
    return (
      <section className="order order--empty">
        <h2 className="panel__title">Order</h2>
        <p className="order__idle">Waiting for an order…</p>
      </section>
    )
  }

  const entries = Object.entries(recipe.flowers) as [FlowerId, number][]

  return (
    <section className="order">
      <div className="order__head">
        <h2 className="panel__title">{recipe.name}</h2>
        <span className={`chip chip--diff diff-${recipe.difficulty}`}>
          {DIFFICULTY_LABEL[recipe.difficulty]}
        </span>
      </div>

      <ul className="order__list">
        {entries.map(([id, needed]) => {
          const have = selectedFlowers[id] ?? 0
          const state = have === needed ? 'is-ok' : have > needed ? 'is-over' : ''
          return (
            <li key={id} className={`order__item ${state}`}>
              <span className="order__emoji">{FLOWER_BY_ID[id].emoji}</span>
              <span className="order__name">{FLOWER_BY_ID[id].name}</span>
              <span className="order__count">
                {have}/{needed}
              </span>
            </li>
          )
        })}
      </ul>

      <div className="order__finish">
        <span className={`chip${wrapping === recipe.wrapping ? ' is-ok' : ''}`}>
          <i className="swatch" style={{ background: WRAPPING_BY_ID[recipe.wrapping].color }} />
          📦 {WRAPPING_BY_ID[recipe.wrapping].name}
        </span>
        <span className={`chip${ribbon === recipe.ribbon ? ' is-ok' : ''}`}>
          <i className="swatch" style={{ background: RIBBON_BY_ID[recipe.ribbon].color }} />
          🎀 {RIBBON_BY_ID[recipe.ribbon].name}
        </span>
      </div>
    </section>
  )
}
