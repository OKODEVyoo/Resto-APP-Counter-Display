'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import useSWR from 'swr'
import { fetchOrders, fetchRequests, fetchAnalytics, fetchTables } from '@/lib/api'
import { ApiError } from '@/lib/api'
import { clearToken } from '@/lib/auth'
import type { Order, Request, Analytics, Table } from '@/types'

export function useCounterData(restaurantId: string, slug: string) {
  const router = useRouter()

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

  // Redirect to login if any data fetch returns 401
  useEffect(() => {
    const is401 = (err: unknown) => err instanceof ApiError && err.status === 401
    if (is401(ordersErr) || is401(requestsErr)) {
      clearToken(slug)
      router.replace(`/${slug}/login`)
    }
  }, [ordersErr, requestsErr, slug, router])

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
