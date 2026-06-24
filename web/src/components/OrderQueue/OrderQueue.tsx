'use client'

import { useState } from 'react'
import { OrderCard } from './OrderCard'
import type { Order, Analytics } from '@/types'

type FilterKey = 'all' | 'pending' | 'preparing' | 'ready'

const FILTERS: Array<{ label: string; value: FilterKey }> = [
  { label: 'Toutes', value: 'all' },
  { label: 'En attente', value: 'pending' },
  { label: 'En preparation', value: 'preparing' },
  { label: 'Pretes', value: 'ready' },
]

function filterOrders(orders: Order[], filter: FilterKey): Order[] {
  if (filter === 'all') {
    return orders.filter((o) => !['paid', 'cancelled'].includes(o.status))
  }
  if (filter === 'pending') {
    return orders.filter((o) => o.status === 'pending')
  }
  if (filter === 'preparing') {
    return orders.filter((o) => o.status === 'preparing')
  }
  if (filter === 'ready') {
    return orders.filter((o) => o.status === 'ready' || o.status === 'confirmed')
  }
  return orders
}

interface Props {
  orders: Order[]
  slug: string
  onOrderUpdated: () => void
  analytics?: Analytics
}

export function OrderQueue({ orders, slug, onOrderUpdated, analytics }: Props) {
  const [filter, setFilter] = useState<FilterKey>('all')

  const filtered = filterOrders(orders, filter)
  const totalActive = orders.filter((o) => !['paid', 'cancelled'].includes(o.status)).length

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        style={{
          padding: '14px 16px 0',
          borderBottom: '1px solid #F3F4F6',
          flexShrink: 0,
          backgroundColor: '#fff',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <h3 style={{ fontWeight: 700, fontSize: 16, color: '#111827', margin: 0 }}>
            Commandes
          </h3>
          {totalActive > 0 && (
            <span
              style={{
                backgroundColor: 'var(--accent)',
                color: '#fff',
                fontSize: 12,
                fontWeight: 700,
                padding: '1px 8px',
                borderRadius: 9999,
              }}
            >
              {totalActive}
            </span>
          )}
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
            <span className="material-icons-outlined" style={{ fontSize: 20, color: '#9CA3AF' }}>
              filter_list
            </span>
          </div>
        </div>

        {/* Filter pill tabs */}
        <div style={{ display: 'flex', gap: 6, paddingBottom: 10 }}>
          {FILTERS.map((f) => {
            const isActive = filter === f.value
            return (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                style={{
                  flex: 1,
                  padding: '6px 0',
                  borderRadius: 9999,
                  fontSize: 12,
                  fontWeight: 500,
                  cursor: 'pointer',
                  border: isActive ? 'none' : '1px solid #E5E7EB',
                  backgroundColor: isActive ? 'var(--accent)' : '#fff',
                  color: isActive ? '#fff' : '#6B7280',
                  minHeight: 34,
                  transition: 'all 0.15s ease',
                }}
              >
                {f.label}
              </button>
            )
          })}
        </div>

        {/* Avg prep time */}
        {analytics?.avg_prep_time_minutes != null && (
          <div
            style={{
              fontSize: 11,
              color: '#9CA3AF',
              paddingBottom: 8,
              marginTop: -4,
            }}
          >
            Temps moyen : {Math.round(analytics.avg_prep_time_minutes)} min
          </div>
        )}
      </div>

      {/* Order list */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: 10,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          backgroundColor: '#F9FAFB',
        }}
      >
        {orders === undefined ? (
          // Loading skeleton
          <>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  height: 76,
                  borderRadius: 16,
                  backgroundColor: '#E5E7EB',
                  opacity: 0.6,
                }}
              />
            ))}
          </>
        ) : filtered.length === 0 ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              textAlign: 'center',
              gap: 8,
            }}
          >
            <span className="material-icons-outlined" style={{ fontSize: 40, color: '#D1D5DB' }}>
              check_circle
            </span>
            <p style={{ color: '#9CA3AF', fontWeight: 600, fontSize: 14, margin: 0 }}>
              Aucune commande active
            </p>
          </div>
        ) : (
          filtered.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              slug={slug}
              onUpdated={onOrderUpdated}
            />
          ))
        )}
      </div>
    </div>
  )
}
