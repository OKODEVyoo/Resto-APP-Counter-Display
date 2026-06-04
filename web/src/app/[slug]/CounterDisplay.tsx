'use client'

import { useEffect } from 'react'
import { useCounterData } from '@/hooks/useCounterData'
import { useNotifications } from '@/hooks/useNotifications'
import { useAndroidBridge } from '@/hooks/useAndroidBridge'
import { TopBar } from '@/components/TopBar/TopBar'
import { OrderQueue } from '@/components/OrderQueue/OrderQueue'
import { RequestsPanel } from '@/components/RequestsPanel/RequestsPanel'
import { StatsPanel } from '@/components/StatsPanel/StatsPanel'
import type { Restaurant } from '@/types'

interface Props {
  restaurant: Restaurant
}

export function CounterDisplay({ restaurant }: Props) {
  const { orders, requests, analytics, tables, isConnected, mutateOrders, mutateRequests } =
    useCounterData(restaurant.id)

  useNotifications(orders, requests)

  const { keepScreenOn } = useAndroidBridge()

  useEffect(() => {
    keepScreenOn(true)
    if (typeof window !== 'undefined' && 'Notification' in window) {
      Notification.requestPermission()
    }
    return () => keepScreenOn(false)
  }, [keepScreenOn])

  return (
    <div className="flex flex-col h-screen">
      <TopBar restaurant={restaurant} isConnected={isConnected} />

      <main className="flex flex-1 overflow-hidden">
        <div className="w-[45%] overflow-hidden">
          <OrderQueue orders={orders} onOrderUpdated={() => mutateOrders()} />
        </div>

        <div className="w-[25%] overflow-hidden">
          <RequestsPanel requests={requests} onRequestUpdated={() => mutateRequests()} />
        </div>

        <div className="w-[30%] overflow-hidden">
          <StatsPanel
            restaurant={restaurant}
            analytics={analytics}
            tables={tables}
            orders={orders}
            onOrderUpdated={() => mutateOrders()}
          />
        </div>
      </main>
    </div>
  )
}
