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

/** Bell chime for new orders */
export function playOrderSound(): void {
  beep([880, 1100, 880], 0.5)
}

/** Short ping for new requests */
export function playRequestSound(): void {
  beep([660, 880], 0.3, 0.2)
}
