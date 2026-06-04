'use client'

import { useState } from 'react'
import { OrderCard } from './OrderCard'
import type { Order, OrderStatus } from '@/types'

const FILTERS: Array<{ label: string; value: 'all' | OrderStatus }> = [
  { label: 'Tous', value: 'all' },
  { label: 'En attente', value: 'pending' },
  { label: 'En cuisine', value: 'preparing' },
  { label: 'Prêt', value: 'ready' },
]

interface Props {
  orders: Order[]
  onOrderUpdated: () => void
}

export function OrderQueue({ orders, onOrderUpdated }: Props) {
  const [filter, setFilter] = useState<'all' | OrderStatus>('all')

  const filtered = filter === 'all' ? orders : orders.filter((o) => o.status === filter)

  const activeCount = orders.filter(
    (o) => !['paid', 'cancelled', 'served'].includes(o.status)
  ).length

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 pt-3 pb-2 border-b border-slate-700">
        <div className="flex items-center gap-2 mb-2">
          <h2 className="font-bold text-base text-white">Commandes</h2>
          {activeCount > 0 && (
            <span className="bg-accent text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {activeCount}
            </span>
          )}
        </div>
        <div className="flex gap-1 flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`text-xs px-2 py-1 rounded font-medium min-h-[32px] ${
                filter === f.value
                  ? 'bg-accent text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {filtered.length === 0 ? (
          <p className="text-slate-500 text-sm text-center mt-8">Aucune commande</p>
        ) : (
          filtered.map((order) => (
            <OrderCard key={order.id} order={order} onUpdated={onOrderUpdated} />
          ))
        )}
      </div>
    </div>
  )
}
