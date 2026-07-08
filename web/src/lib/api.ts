import type { Restaurant, Order, Request, Analytics, Table, OrderStatus, RequestStatus, ApiResponse } from '@/types'

const base = () => process.env.NEXT_PUBLIC_API_BASE_URL ?? ''

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message)
    this.name = 'ApiError'
  }
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${base()}${path}`)
  if (res.status === 401) throw new ApiError('Unauthorized', 401)
  const json: ApiResponse<T> = await res.json()
  if (json.error) throw new Error(json.error)
  return json.data as T
}

async function patch<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${base()}${path}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (res.status === 401) throw new ApiError('Unauthorized', 401)
  const json: ApiResponse<T> = await res.json()
  if (json.error) throw new Error(json.error)
  return json.data as T
}

export const fetchRestaurant = (slug: string) =>
  get<Restaurant>(`/api/restaurants/${slug}`)

export const fetchOrders = (restaurantId: string) =>
  get<Order[]>(`/api/admin/orders?restaurant_id=${restaurantId}&status=active`)

export const fetchRequests = (restaurantId: string) =>
  get<Request[]>(`/api/admin/requests?restaurant_id=${restaurantId}`)

export const fetchAnalytics = (restaurantId: string) =>
  get<Analytics>(`/api/admin/analytics?restaurant_id=${restaurantId}`)

export const fetchTables = (restaurantId: string) =>
  get<Table[]>(`/api/admin/tables?restaurant_id=${restaurantId}`)

export const fetchOrder = (id: string) =>
  get<Order>(`/api/admin/orders/${id}`)

export const fetchOrdersByDate = (restaurantId: string, date: string) =>
  get<Order[]>(`/api/admin/orders?restaurant_id=${restaurantId}&date=${date}`)

export const updateOrderStatus = (id: string, status: OrderStatus) =>
  patch<Order>(`/api/admin/orders/${id}`, { status })

export const updateOrderNotes = (id: string, staff_notes: string) =>
  patch<Order>(`/api/admin/orders/${id}`, { staff_notes })

export const updateRequestStatus = (id: string, status: RequestStatus) =>
  patch<Request>(`/api/admin/requests/${id}`, { status })
