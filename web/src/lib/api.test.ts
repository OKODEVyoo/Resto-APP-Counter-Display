import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fetchRestaurant, fetchOrders, fetchRequests, fetchAnalytics, fetchTables, updateOrderStatus, updateRequestStatus } from './api'

const BASE = 'http://localhost:3000'

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn())
  process.env.NEXT_PUBLIC_API_BASE_URL = BASE
})

describe('fetchRestaurant', () => {
  it('calls correct URL and returns data', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: { id: '1', name: 'La Sqala', slug: 'la-sqala' }, error: null }),
    } as Response)

    const result = await fetchRestaurant('la-sqala')
    expect(fetch).toHaveBeenCalledWith(`${BASE}/api/restaurants/la-sqala`)
    expect(result.name).toBe('La Sqala')
  })

  it('throws on error response', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: null, error: 'Restaurant not found' }),
    } as Response)

    await expect(fetchRestaurant('bad-slug')).rejects.toThrow('Restaurant not found')
  })
})

describe('updateOrderStatus', () => {
  it('sends PATCH with correct body', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: { id: '1', status: 'confirmed' }, error: null }),
    } as Response)

    await updateOrderStatus('order-1', 'confirmed')
    expect(fetch).toHaveBeenCalledWith(
      `${BASE}/api/admin/orders/order-1`,
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ status: 'confirmed' }),
      })
    )
  })
})

describe('updateRequestStatus', () => {
  it('sends PATCH to correct URL', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: { id: 'r1', status: 'acknowledged' }, error: null }),
    } as Response)

    await updateRequestStatus('r1', 'acknowledged')
    expect(fetch).toHaveBeenCalledWith(
      `${BASE}/api/admin/requests/r1`,
      expect.objectContaining({ method: 'PATCH' })
    )
  })
})
