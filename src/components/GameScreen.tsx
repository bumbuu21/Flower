import { useEffect } from 'react'
import type { GameState } from '../hooks/useGameState'
import type { FlowerId, Phase, RibbonId, WrappingId } from '../types'
import { totalFlowers } from '../utils/recipeMatcher'
import { BouquetPreview } from './BouquetPreview'
import { Customer } from './Customer'
import { FlowerSelector } from './FlowerSelector'
import { Header } from './Header'
import { OrderCard } from './OrderCard'
import { RibbonSelector } from './RibbonSelector'
import { ScorePopup } from './ScorePopup'
import { WrappingSelector } from './WrappingSelector'

interface Props {
  state: GameState
  muted: boolean
  onToggleMute: () => void
  actions: {
    goto: (phase: Phase) => void
    addFlower: (id: FlowerId) => void
    removeFlower: (id: FlowerId) => void
    setWrapping: (id: WrappingId) => void
    setRibbon: (id: RibbonId) => void
    clear: () => void
    serve: () => void
  }
}

export function GameScreen({ state, muted, onToggleMute, actions }: Props) {
  const customer = state.customer
  const servable = customer !== null && (customer.mood === 'in' || customer.mood === 'idle')
  const hasFlowers = totalFlowers(state.selectedFlowers) > 0
  const canServe = servable && hasFlowers && state.wrapping !== null && state.ribbon !== null

  // Enter is a nice desktop shortcut for the big button.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Enter' && canServe) {
        event.preventDefault()
        actions.serve()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [canServe, actions])

  const hint = !servable
    ? 'Waiting…'
    : !hasFlowers
      ? 'Add flowers first'
      : !state.wrapping
        ? 'Pick a wrapping'
        : !state.ribbon
          ? 'Pick a ribbon'
          : null

  return (
    <div className="screen screen--game">
      <Header
        score={state.score}
        timeMs={state.timeMs}
        combo={state.combo}
        muted={muted}
        onToggleMute={onToggleMute}
        onQuit={() => actions.goto('menu')}
      />

      <main className="game">
        <div className="game__top">
          <div className="panel panel--counter">
            <Customer customer={customer} />
            <OrderCard
              recipe={customer?.recipe ?? null}
              selectedFlowers={state.selectedFlowers}
              wrapping={state.wrapping}
              ribbon={state.ribbon}
            />
          </div>

          <div className="panel panel--preview">
            <BouquetPreview
              flowers={state.selectedFlowers}
              wrapping={state.wrapping}
              ribbon={state.ribbon}
              burstKey={state.burstKey}
              shakeKey={state.shakeKey}
            />
          </div>
        </div>

        <div className="panel panel--tray">
          <FlowerSelector
            selected={state.selectedFlowers}
            onAdd={actions.addFlower}
            onRemove={actions.removeFlower}
            disabled={!servable}
          />

          <div className="tray-row">
            <WrappingSelector
              selected={state.wrapping}
              onSelect={actions.setWrapping}
              disabled={!servable}
            />
            <RibbonSelector
              selected={state.ribbon}
              onSelect={actions.setRibbon}
              disabled={!servable}
            />
          </div>

          <div className="actions">
            <button
              className="btn btn--ghost btn--sm"
              onClick={actions.clear}
              disabled={!servable || (!hasFlowers && !state.wrapping && !state.ribbon)}
            >
              Clear
            </button>
            <button className="btn btn--primary btn--xl" onClick={actions.serve} disabled={!canServe}>
              {canServe ? '💐 Make Bouquet' : (hint ?? 'Make Bouquet')}
            </button>
          </div>
        </div>
      </main>

      <ScorePopup popups={state.popups} feedback={state.feedback} />
    </div>
  )
}
