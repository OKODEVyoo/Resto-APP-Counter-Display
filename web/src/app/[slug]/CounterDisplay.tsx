'use client'

import { useEffect } from 'react'
import { useCounterData } from '@/hooks/useCounterData'
import { useNotifications } from '@/hooks/useNotifications'
import { useAndroidBridge } from '@/hooks/useAndroidBridge'
import { TopBar } from '@/components/TopBar/TopBar'
import { BottomNav } from '@/components/BottomNav/BottomNav'
import { OrderQueue } from '@/components/OrderQueue/OrderQueue'
import { RequestsPanel } from '@/components/RequestsPanel/RequestsPanel'
import { StatsPanel } from '@/components/StatsPanel/StatsPanel'
import type { Restaurant } from '@/types'

interface Props {
  restaurant: Restaurant
  slug: string
}

export function CounterDisplay({ restaurant, slug }: Props) {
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

  useEffect(() => {
    const primary = (restaurant.settings as { palette?: { primary?: string } } | null | undefined)
      ?.palette?.primary
    const accent = primary ?? '#3B82F6'
    document.documentElement.style.setProperty('--accent', accent)
    document.documentElement.style.setProperty('--accent-light', accent + '18')
  }, [restaurant.settings])

  return (
    <div className="flex flex-col h-screen" style={{ backgroundColor: '#F3F4F6' }}>
      <TopBar restaurant={restaurant} isConnected={isConnected} />

      <main
        className="flex flex-1 overflow-hidden min-h-0 gap-3 p-3 pb-0"
      >
        {/* Left: Orders — 55% */}
        <div
          className="flex flex-col rounded-card overflow-hidden bg-surface shadow-card"
          style={{ flex: '0 0 55%' }}
        >
          <OrderQueue
            orders={orders}
            slug={slug}
            onOrderUpdated={() => mutateOrders()}
            analytics={analytics}
          />
        </div>

        {/* Middle: Requests + Activity — 20% */}
        <div
          className="flex flex-col rounded-card overflow-hidden bg-surface shadow-card"
          style={{ flex: '0 0 calc(20% - 8px)' }}
        >
          <RequestsPanel requests={requests} onRequestUpdated={() => mutateRequests()} />
        </div>

        {/* Right: Stats + Tables — 25% */}
        <div
          className="flex flex-col rounded-card overflow-hidden bg-surface shadow-card"
          style={{ flex: '1' }}
        >
          <StatsPanel
            restaurant={restaurant}
            analytics={analytics}
            tables={tables}
            orders={orders}
            slug={slug}
            onOrderUpdated={() => mutateOrders()}
          />
        </div>
      </main>

      <BottomNav slug={slug} active="dashboard" />
    </div>
  )
}
