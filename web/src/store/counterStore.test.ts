import { describe, it, expect, beforeEach } from 'vitest'
import { useCounterStore } from './counterStore'
import { act } from '@testing-library/react'

beforeEach(() => {
  useCounterStore.setState({
    seenOrderIds: new Set(),
    seenRequestIds: new Set(),
    isMuted: false,
    lang: 'fr',
    printedOrderIds: new Set(),
  })
})

describe('markOrdersSeen', () => {
  it('adds ids to seenOrderIds', () => {
    act(() => useCounterStore.getState().markOrdersSeen(['a', 'b']))
    expect(useCounterStore.getState().seenOrderIds.has('a')).toBe(true)
    expect(useCounterStore.getState().seenOrderIds.has('b')).toBe(true)
  })
  it('does not overwrite previously seen ids', () => {
    act(() => useCounterStore.getState().markOrdersSeen(['a']))
    act(() => useCounterStore.getState().markOrdersSeen(['b']))
    expect(useCounterStore.getState().seenOrderIds.has('a')).toBe(true)
    expect(useCounterStore.getState().seenOrderIds.has('b')).toBe(true)
  })
})

describe('toggleMute', () => {
  it('toggles isMuted', () => {
    expect(useCounterStore.getState().isMuted).toBe(false)
    act(() => useCounterStore.getState().toggleMute())
    expect(useCounterStore.getState().isMuted).toBe(true)
    act(() => useCounterStore.getState().toggleMute())
    expect(useCounterStore.getState().isMuted).toBe(false)
  })
})

describe('setLang', () => {
  it('sets language', () => {
    act(() => useCounterStore.getState().setLang('en'))
    expect(useCounterStore.getState().lang).toBe('en')
  })
})

describe('markPrinted', () => {
  it('adds order id to printedOrderIds', () => {
    act(() => useCounterStore.getState().markPrinted('order-1'))
    expect(useCounterStore.getState().printedOrderIds.has('order-1')).toBe(true)
  })
})

describe('markRequestsSeen', () => {
  it('adds ids to seenRequestIds', () => {
    act(() => useCounterStore.getState().markRequestsSeen(['r1']))
    expect(useCounterStore.getState().seenRequestIds.has('r1')).toBe(true)
  })
})
