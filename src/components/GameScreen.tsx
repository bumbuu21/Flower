import { useEffect } from 'react'
import { customerLimit, type GameState } from '../game/reducer'
import type { FlowerId, Phase, RibbonId, WrappingId } from '../types'
import { totalFlowers } from '../utils/recipeMatcher'
import { CustomerArea } from './CustomerArea'
import { GameHUD } from './GameHUD'
import { PauseOverlay } from './PauseOverlay'
import { ScorePopup } from './ScorePopup'
import { WorkCounter } from './WorkCounter'

interface Props {
  state: GameState
  muted: boolean
  onToggleMute: () => void
  actions: {
    goto: (phase: Phase) => void
    pause: () => void
    resume: () => void
    focusCustomer: (key: number) => void
    addFlower: (id: FlowerId) => void
    removeFlower: (id: FlowerId) => void
    setWrapping: (id: WrappingId) => void
    setRibbon: (id: RibbonId) => void
    clear: () => void
    serve: () => void
  }
}

export function GameScreen({ state, muted, onToggleMute, actions }: Props) {
  const waiting = state.customers.filter((c) => c.mood === 'in' || c.mood === 'idle')
  const hasCustomer = state.activeKey !== null
  const hasFlowers = totalFlowers(state.selectedFlowers) > 0
  const serveReady = hasCustomer && hasFlowers && state.wrapping !== null && state.ribbon !== null
  const paused = state.phase === 'paused'

  const serveHint = !hasCustomer
    ? 'Waiting…'
    : !hasFlowers
      ? 'Add flowers'
      : !state.wrapping
        ? 'Pick a wrap'
        : !state.ribbon
          ? 'Pick a ribbon'
          : null

  // Enter serves, Escape pauses — nice on desktop, harmless on touch.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Enter' && serveReady && !paused) {
        event.preventDefault()
        actions.serve()
      } else if (event.key === 'Escape') {
        event.preventDefault()
        if (paused) actions.resume()
        else actions.pause()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [serveReady, paused, actions])

  return (
    <div className="screen screen--game">
      <GameHUD
        score={state.score}
        timeMs={state.timeMs}
        combo={state.combo}
        completedOrders={state.completedOrders}
        waitingCount={waiting.length}
        muted={muted}
        onToggleMute={onToggleMute}
        onPause={actions.pause}
      />

      <main className="stage">
        <CustomerArea
          customers={state.customers}
          activeKey={state.activeKey}
          slots={customerLimit(state.elapsedMs)}
          selectedFlowers={state.selectedFlowers}
          wrapping={state.wrapping}
          ribbon={state.ribbon}
          onFocus={actions.focusCustomer}
        />

        <WorkCounter
          selectedFlowers={state.selectedFlowers}
          wrapping={state.wrapping}
          ribbon={state.ribbon}
          burstKey={state.burstKey}
          shakeKey={state.shakeKey}
          hasCustomer={hasCustomer}
          serveReady={serveReady}
          serveHint={serveHint}
          canClear={hasFlowers || state.wrapping !== null || state.ribbon !== null}
          onAddFlower={actions.addFlower}
          onRemoveFlower={actions.removeFlower}
          onSetWrapping={actions.setWrapping}
          onSetRibbon={actions.setRibbon}
          onClear={actions.clear}
          onServe={actions.serve}
        />
      </main>

      <ScorePopup popups={state.popups} feedback={state.feedback} />

      {paused && <PauseOverlay onResume={actions.resume} onMenu={() => actions.goto('menu')} />}
    </div>
  )
}
