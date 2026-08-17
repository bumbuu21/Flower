import { GameOver } from './components/GameOver'
import { GameScreen } from './components/GameScreen'
import { MainMenu } from './components/MainMenu'
import { Tutorial } from './components/Tutorial'
import { useGameState } from './hooks/useGameState'
import { useGameTimer } from './hooks/useGameTimer'

export default function App() {
  const { state, actions, muted, toggleMute } = useGameState()

  useGameTimer(state.phase === 'playing', actions.tick)

  return (
    <div className="app">
      {state.phase === 'menu' && (
        <MainMenu
          best={state.best}
          onStart={actions.start}
          onHowTo={() => actions.goto('howto')}
          muted={muted}
          onToggleMute={toggleMute}
        />
      )}

      {state.phase === 'howto' && (
        <Tutorial onBack={() => actions.goto('menu')} onStart={actions.start} />
      )}

      {(state.phase === 'playing' || state.phase === 'paused') && (
        <GameScreen state={state} muted={muted} onToggleMute={toggleMute} actions={actions} />
      )}

      {state.phase === 'gameover' && (
        <GameOver
          score={state.score}
          completedOrders={state.completedOrders}
          perfectOrders={state.perfectOrders}
          bestCombo={state.bestCombo}
          timeGainedMs={state.timeGainedMs}
          best={state.best}
          isNewHighScore={state.isNewHighScore}
          onPlayAgain={actions.start}
          onMenu={() => actions.goto('menu')}
        />
      )}
    </div>
  )
}
