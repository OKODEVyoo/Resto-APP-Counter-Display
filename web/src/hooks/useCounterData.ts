'use client'

import useSWR from 'swr'
import { fetchOrders, fetchRequests, fetchAnalytics, fetchTables } from '@/lib/api'
import type { Order, Request, Analytics, Table } from '@/types'

export function useCounterData(restaurantId: string) {
  const { data: orders = [], error: ordersErr, mutate: mutateOrders } = useSWR<Order[]>(
    restaurantId ? `orders-${restaurantId}` : null,
    () => fetchOrders(restaurantId),
    { refreshInterval: 5000, revalidateOnFocus: false }
  )

  const { data: requests = [], error: requestsErr, mutate: mutateRequests } = useSWR<Request[]>(
    restaurantId ? `requests-${restaurantId}` : null,
    () => fetchRequests(restaurantId),
    { refreshInterval: 5000, revalidateOnFocus: false }
  )

  const { data: analytics } = useSWR<Analytics>(
    restaurantId ? `analytics-${restaurantId}` : null,
    () => fetchAnalytics(restaurantId),
    { refreshInterval: 30000, revalidateOnFocus: false }
  )

  const { data: tables = [] } = useSWR<Table[]>(
    restaurantId ? `tables-${restaurantId}` : null,
    () => fetchTables(restaurantId),
    { refreshInterval: 30000, revalidateOnFocus: false }
  )

  return {
    orders,
    requests,
    analytics,
    tables,
    isConnected: !ordersErr && !requestsErr,
    mutateOrders,
    mutateRequests,
  }
}
