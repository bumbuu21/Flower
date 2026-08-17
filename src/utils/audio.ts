/**
 * Tiny Web Audio helper — no asset files, just soft sine/triangle blips.
 * The context is created lazily on the first user gesture so browsers
 * never block it.
 */

type SoundName = 'click' | 'pick' | 'correct' | 'perfect' | 'wrong' | 'warning' | 'gameover'

interface Note {
  freq: number
  /** Seconds from the start of the sound. */
  at: number
  dur: number
  type?: OscillatorType
  gain?: number
}

const SOUNDS: Record<SoundName, Note[]> = {
  click: [{ freq: 660, at: 0, dur: 0.07, gain: 0.16 }],
  pick: [{ freq: 880, at: 0, dur: 0.06, gain: 0.13 }],
  correct: [
    { freq: 659, at: 0, dur: 0.12 },
    { freq: 880, at: 0.09, dur: 0.16 },
  ],
  perfect: [
    { freq: 659, at: 0, dur: 0.11 },
    { freq: 880, at: 0.08, dur: 0.11 },
    { freq: 1047, at: 0.16, dur: 0.14 },
    { freq: 1319, at: 0.24, dur: 0.24 },
  ],
  wrong: [
    { freq: 300, at: 0, dur: 0.13, type: 'triangle', gain: 0.18 },
    { freq: 210, at: 0.11, dur: 0.18, type: 'triangle', gain: 0.18 },
  ],
  warning: [{ freq: 520, at: 0, dur: 0.09, type: 'triangle', gain: 0.12 }],
  gameover: [
    { freq: 784, at: 0, dur: 0.16 },
    { freq: 659, at: 0.15, dur: 0.16 },
    { freq: 523, at: 0.3, dur: 0.16 },
    { freq: 392, at: 0.45, dur: 0.4 },
  ],
}

let ctx: AudioContext | null = null
let muted = false

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    try {
      ctx = new Ctor()
    } catch {
      return null
    }
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

export function setMuted(value: boolean): void {
  muted = value
}

export function isMuted(): boolean {
  return muted
}

export function playSound(name: SoundName): void {
  if (muted) return
  const audio = getCtx()
  if (!audio) return

  const now = audio.currentTime
  for (const note of SOUNDS[name]) {
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    const peak = note.gain ?? 0.15

    osc.type = note.type ?? 'sine'
    osc.frequency.setValueAtTime(note.freq, now + note.at)

    gain.gain.setValueAtTime(0.0001, now + note.at)
    gain.gain.exponentialRampToValueAtTime(peak, now + note.at + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + note.at + note.dur)

    osc.connect(gain).connect(audio.destination)
    osc.start(now + note.at)
    osc.stop(now + note.at + note.dur + 0.02)
  }
}
