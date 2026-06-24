let ctx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) ctx = new AudioContext()
  return ctx
}

function beep(frequencies: number[], duration: number, volume = 0.3): void {
  const c = getCtx()
  if (!c) return

  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.connect(gain)
  gain.connect(c.destination)

  frequencies.forEach((freq, i) => {
    osc.frequency.setValueAtTime(freq, c.currentTime + i * (duration / frequencies.length))
  })

  gain.gain.setValueAtTime(volume, c.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration)

  osc.start(c.currentTime)
  osc.stop(c.currentTime + duration)
}

/** Bell — current default (880, 1100, 880) */
export function playOrderSound(): void {
  beep([880, 1100, 880], 0.5)
}

/** Short ping for new requests */
export function playRequestSound(): void {
  beep([660, 880], 0.3, 0.2)
}

/** Chime — softer melody */
export function playChimeSound(): void {
  beep([523, 659, 784, 1047], 0.6, 0.2)
}

/** Signal — simple double beep */
export function playSignalSound(): void {
  beep([1000, 1000], 0.4, 0.35)
}

/** Play sound based on soundType setting */
export function playOrderSoundForType(type: 'bell' | 'chime' | 'beep'): void {
  if (type === 'bell') playOrderSound()
  else if (type === 'chime') playChimeSound()
  else playSignalSound()
}
