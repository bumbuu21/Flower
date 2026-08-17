import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { CONFIG } from '../data/config'
import { initialState, reducer, type GameState } from '../game/reducer'
import type { FlowerId, Phase, RibbonId, WrappingId } from '../types'
import { isMuted, playSound, setMuted } from '../utils/audio'
import { loadBest } from '../utils/storage'

export type { GameState }

/**
 * React glue around the pure game reducer: wires up dispatch, one-shot sound
 * effects and the mute toggle. All rules live in `game/reducer.ts`.
 */
export function useGameState() {
  const [state, dispatch] = useReducer(reducer, undefined, () => initialState(loadBest()))
  const [muted, setMutedState] = useState(isMuted)

  // One-shot result sounds, driven by the reducer's result counter.
  const lastResultKey = useRef(0)
  useEffect(() => {
    if (state.resultKey === lastResultKey.current) return
    lastResultKey.current = state.resultKey
    if (state.lastResult === 'perfect') playSound('perfect')
    else if (state.lastResult === 'good') playSound('correct')
    else playSound('wrong')
  }, [state.resultKey, state.lastResult])

  // Soft tick during the final countdown.
  const lastWarnSecond = useRef(-1)
  useEffect(() => {
    if (state.phase !== 'playing' || state.timeMs > CONFIG.urgentTimeMs) {
      lastWarnSecond.current = -1
      return
    }
    const second = Math.ceil(state.timeMs / 1000)
    if (second !== lastWarnSecond.current && second > 0) {
      lastWarnSecond.current = second
      playSound('warning')
    }
  }, [state.phase, state.timeMs])

  const wasPlaying = useRef(false)
  useEffect(() => {
    if (state.phase === 'playing') wasPlaying.current = true
    else if (state.phase === 'gameover' && wasPlaying.current) {
      wasPlaying.current = false
      playSound('gameover')
    }
  }, [state.phase])

  const toggleMute = useCallback(() => {
    setMutedState((prev) => {
      const next = !prev
      setMuted(next)
      if (!next) playSound('click')
      return next
    })
  }, [])

  const actions = useMemo(
    () => ({
      goto: (phase: Phase) => {
        playSound('click')
        dispatch({ type: 'GOTO', phase })
      },
      start: () => {
        playSound('click')
        dispatch({ type: 'START' })
      },
      pause: () => {
        playSound('click')
        dispatch({ type: 'PAUSE' })
      },
      resume: () => {
        playSound('click')
        dispatch({ type: 'RESUME' })
      },
      focusCustomer: (key: number) => {
        playSound('click')
        dispatch({ type: 'FOCUS_CUSTOMER', key })
      },
      addFlower: (id: FlowerId) => {
        playSound('pick')
        dispatch({ type: 'ADD_FLOWER', id })
      },
      removeFlower: (id: FlowerId) => {
        playSound('click')
        dispatch({ type: 'REMOVE_FLOWER', id })
      },
      setWrapping: (id: WrappingId) => {
        playSound('pick')
        dispatch({ type: 'SET_WRAPPING', id })
      },
      setRibbon: (id: RibbonId) => {
        playSound('pick')
        dispatch({ type: 'SET_RIBBON', id })
      },
      clear: () => {
        playSound('click')
        dispatch({ type: 'CLEAR' })
      },
      serve: () => dispatch({ type: 'SERVE' }),
      tick: (dt: number) => dispatch({ type: 'TICK', dt }),
    }),
    [],
  )

  return { state: state as GameState, actions, muted, toggleMute }
}
