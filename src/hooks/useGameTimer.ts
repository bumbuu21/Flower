import { useEffect, useRef } from 'react'

/**
 * One requestAnimationFrame loop, started/stopped by `active`.
 * The callback is kept in a ref so re-renders never restart the loop —
 * this is what guarantees we can't end up with two clocks running.
 */
export function useGameTimer(active: boolean, onTick: (deltaMs: number) => void): void {
  const callbackRef = useRef(onTick)
  callbackRef.current = onTick

  useEffect(() => {
    if (!active) return

    let frame = 0
    let last = performance.now()

    const loop = (now: number) => {
      // Clamp so an alt-tabbed tab doesn't swallow the whole clock at once.
      const delta = Math.min(100, now - last)
      last = now
      callbackRef.current(delta)
      frame = requestAnimationFrame(loop)
    }

    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [active])
}
