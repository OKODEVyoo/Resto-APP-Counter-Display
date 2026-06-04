'use client'

import { useState, useEffect } from 'react'
import { TableGrid } from './TableGrid'
import type { Restaurant, Analytics, Table, Order } from '@/types'

interface StatCardProps { label: string; value: string | number }

function StatCard({ label, value }: StatCardProps) {
  return (
    <div className="bg-surface-raised rounded-lg p-3">
      <p className="text-xs text-slate-400 mb-0.5">{label}</p>
      <p className="text-xl font-black text-white">{value}</p>
    </div>
  )
}

interface Props {
  restaurant: Restaurant
  analytics: Analytics | undefined
  tables: Table[]
  orders: Order[]
  onOrderUpdated: () => void
}

export function StatsPanel({ restaurant, analytics, tables, orders, onOrderUpdated }: Props) {
  const [time, setTime] = useState('')

  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString('fr-MA', { hour: '2-digit', minute: '2-digit' }))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  const activeOrders = analytics
    ? Object.entries(analytics.orders_by_status)
        .filter(([s]) => !['paid', 'cancelled', 'served'].includes(s))
        .reduce((sum, [, n]) => sum + n, 0)
    : 0

  const avgOrderValue =
    analytics && analytics.total_orders > 0
      ? (parseFloat(analytics.total_revenue) / analytics.total_orders).toFixed(0)
      : '—'

  const handlePrintAllPending = () => {
    // Trigger re-fetch to get latest pending — just call onOrderUpdated as a refresh signal
    // Individual printing is done per-card; this button is a convenience reminder
    onOrderUpdated()
  }

  return (
    <div className="flex flex-col h-full p-3 gap-3">
      <div className="flex items-center gap-2">
        {restaurant.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={restaurant.logo_url} alt={restaurant.name} className="w-8 h-8 rounded-full object-cover" />
        ) : (
          <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white font-bold text-sm">
            {restaurant.name.slice(0, 2).toUpperCase()}
          </div>
        )}
        <span className="font-bold text-white text-sm">{restaurant.name}</span>
      </div>

      <div className="text-4xl font-black text-white text-center font-mono">{time}</div>

      <div className="grid grid-cols-2 gap-2">
        <StatCard label="Commandes aujourd'hui" value={analytics?.total_orders ?? '—'} />
        <StatCard label="Revenu" value={analytics ? `${parseFloat(analytics.total_revenue).toFixed(0)} MAD` : '—'} />
        <StatCard label="Actives" value={activeOrders} />
        <StatCard label="Panier moyen" value={avgOrderValue !== '—' ? `${avgOrderValue} MAD` : '—'} />
      </div>

      <div>
        <p className="text-xs text-slate-400 mb-1.5 font-semibold uppercase tracking-wider">Tables</p>
        <TableGrid tables={tables} orders={orders} />
      </div>

      <div className="mt-auto">
        <button
          onClick={handlePrintAllPending}
          className="w-full py-2 rounded bg-surface-raised text-slate-300 hover:bg-slate-600 text-sm font-semibold min-h-[44px]"
        >
          🖨 Imprimer tout (en attente)
        </button>
      </div>
    </div>
  )
}
