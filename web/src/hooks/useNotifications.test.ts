import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useNotifications } from './useNotifications'
import * as audio from '@/lib/audio'
import type { Order, Request } from '@/types'

vi.mock('@/lib/audio', () => ({
  playOrderSound: vi.fn(),
  playRequestSound: vi.fn(),
}))

// Mock the store
const mockMarkOrdersSeen = vi.fn()
const mockMarkRequestsSeen = vi.fn()
let mockSeenOrderIds = new Set<string>()
let mockSeenRequestIds = new Set<string>()
let mockIsMuted = false

vi.mock('@/store/counterStore', () => ({
  useCounterStore: vi.fn(() => ({
    seenOrderIds: mockSeenOrderIds,
    seenRequestIds: mockSeenRequestIds,
    isMuted: mockIsMuted,
    markOrdersSeen: mockMarkOrdersSeen,
    markRequestsSeen: mockMarkRequestsSeen,
  })),
}))

const makeOrder = (id: string): Order => ({
  id, restaurant_id: 'r1', table_id: 't1', customer_name: null,
  status: 'pending', payment_method: null, total_amount: '50.00',
  notes: null, created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
  order_items: [], table: { table_number: 1 },
})

const makeRequest = (id: string): Request => ({
  id, restaurant_id: 'r1', table_id: 't1', order_id: null,
  type: 'water', custom_message: null, status: 'pending',
  created_at: new Date().toISOString(), table: { table_number: 1 },
})

describe('useNotifications', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSeenOrderIds = new Set()
    mockSeenRequestIds = new Set()
    mockIsMuted = false
  })

  it('plays order sound for new orders', () => {
    renderHook(() => useNotifications([makeOrder('o1')], []))
    expect(audio.playOrderSound).toHaveBeenCalledTimes(1)
  })

  it('plays request sound for new requests', () => {
    renderHook(() => useNotifications([], [makeRequest('r1')]))
    expect(audio.playRequestSound).toHaveBeenCalledTimes(1)
  })

  it('does not play sound when isMuted is true', () => {
    mockIsMuted = true
    renderHook(() => useNotifications([makeOrder('o2')], []))
    expect(audio.playOrderSound).not.toHaveBeenCalled()
  })

  it('does not play sound for already-seen orders', () => {
    mockSeenOrderIds = new Set(['o3'])
    renderHook(() => useNotifications([makeOrder('o3')], []))
    expect(audio.playOrderSound).not.toHaveBeenCalled()
  })
})
