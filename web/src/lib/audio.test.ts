import { describe, it, expect, vi, beforeEach } from 'vitest'
import { playOrderSound, playRequestSound } from './audio'

const mockStop = vi.fn()
const mockStart = vi.fn()
const mockConnect = vi.fn()
const mockOscillator = {
  connect: mockConnect,
  frequency: { setValueAtTime: vi.fn() },
  start: mockStart,
  stop: mockStop,
  type: 'sine',
}
const mockGain = {
  connect: vi.fn(),
  gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
}
const mockCtx = {
  createOscillator: vi.fn(() => mockOscillator),
  createGain: vi.fn(() => mockGain),
  destination: {},
  currentTime: 0,
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubGlobal('AudioContext', vi.fn(() => mockCtx))
  vi.stubGlobal('window', { AudioContext })
})

describe('playOrderSound', () => {
  it('creates and starts an oscillator', () => {
    playOrderSound()
    expect(mockCtx.createOscillator).toHaveBeenCalled()
    expect(mockStart).toHaveBeenCalled()
    expect(mockStop).toHaveBeenCalled()
  })
})

describe('playRequestSound', () => {
  it('creates and starts an oscillator', () => {
    playRequestSound()
    expect(mockCtx.createOscillator).toHaveBeenCalled()
    expect(mockStart).toHaveBeenCalled()
  })
})
