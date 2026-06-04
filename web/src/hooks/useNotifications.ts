'use client'

import { useEffect } from 'react'
import { useCounterStore } from '@/store/counterStore'
import { playOrderSound, playRequestSound } from '@/lib/audio'
import type { Order, Request } from '@/types'

export function useNotifications(orders: Order[], requests: Request[]) {
  const { seenOrderIds, seenRequestIds, isMuted, markOrdersSeen, markRequestsSeen } =
    useCounterStore()

  useEffect(() => {
    const newOrders = orders.filter((o) => !seenOrderIds.has(o.id))
    if (newOrders.length > 0) {
      if (!isMuted) playOrderSound()
      if (typeof window !== 'undefined' && window.AndroidBridge) {
        window.AndroidBridge.vibrate(300)
      }
      markOrdersSeen(newOrders.map((o) => o.id))
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders])

  useEffect(() => {
    const newRequests = requests.filter((r) => !seenRequestIds.has(r.id))
    if (newRequests.length > 0) {
      if (!isMuted) playRequestSound()
      markRequestsSeen(newRequests.map((r) => r.id))
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requests])
}
