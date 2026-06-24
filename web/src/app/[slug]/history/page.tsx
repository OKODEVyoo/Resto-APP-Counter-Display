'use client'

import { useParams, useRouter } from 'next/navigation'
import { useState } from 'react'
import useSWR from 'swr'
import { fetchRestaurant, fetchOrdersByDate } from '@/lib/api'
import { TopBar } from '@/components/TopBar/TopBar'
import { BottomNav } from '@/components/BottomNav/BottomNav'
import type { Order, Restaurant } from '@/types'

// ─── Status config ────────────────────────────────────────────────────────────

const STATUS_LABELS: Record<string, { label: string; bg: string; color: string }> = {
  pending:   { label: 'En attente',     bg: '#F1F5F9', color: '#94A3B8' },
  confirmed: { label: 'Confirme',       bg: '#DBEAFE', color: '#2563EB' },
  preparing: { label: 'En preparation', bg: '#FEF3C7', color: '#D97706' },
  ready:     { label: 'Pret',           bg: '#D1FAE5', color: '#059669' },
  served:    { label: 'Servi',          bg: '#CFFAFE', color: '#0891B2' },
  paid:      { label: 'Paye',           bg: '#F0FDF4', color: '#16A34A' },
  cancelled: { label: 'Annule',         bg: '#FEE2E2', color: '#DC2626' },
}

// ─── StatusPill ───────────────────────────────────────────────────────────────

function StatusPill({ status }: { status: string }) {
  const cfg = STATUS_LABELS[status] ?? { label: status, bg: '#F3F4F6', color: '#6B7280' }
  return (
    <span
      style={{
        backgroundColor: cfg.bg,
        color: cfg.color,
        borderRadius: 999,
        padding: '2px 8px',
        fontSize: 11,
        fontWeight: 600,
        whiteSpace: 'nowrap',
      }}
    >
      {cfg.label}
    </span>
  )
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDateFr(dateStr: string): string {
  const [year, month, day] = dateStr.split('-')
  const months = [
    'janvier', 'fevrier', 'mars', 'avril', 'mai', 'juin',
    'juillet', 'aout', 'septembre', 'octobre', 'novembre', 'decembre',
  ]
  return `${parseInt(day)} ${months[parseInt(month) - 1]} ${year}`
}

function computeStats(orders: Order[]) {
  const paidOrders = orders.filter((o) => o.status === 'paid')
  const revenue = paidOrders.reduce((sum, o) => sum + parseFloat(o.total_amount), 0)
  const avgValue = paidOrders.length > 0 ? revenue / paidOrders.length : 0

  const servedPaid = orders.filter(
    (o) => o.status === 'served' || o.status === 'paid'
  )
  let avgPrepMin = 0
  if (servedPaid.length > 0) {
    const totalMin = servedPaid.reduce((sum, o) => {
      const diff =
        (new Date(o.updated_at).getTime() - new Date(o.created_at).getTime()) / 60000
      return sum + diff
    }, 0)
    avgPrepMin = Math.round(totalMin / servedPaid.length)
  }

  return { revenue, avgValue, avgPrepMin }
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function HistoryPage() {
  const params = useParams() as { slug: string }
  const { slug } = params
  const router = useRouter()

  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const d = new Date()
    return d.toISOString().split('T')[0]
  })
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'paid' | 'cancelled'>('all')

  const { data: restaurant } = useSWR<Restaurant>(
    `restaurant-${slug}`,
    () => fetchRestaurant(slug),
    { revalidateOnFocus: false }
  )

  const {
    data: orders = [],
    error: ordersError,
    isLoading: ordersLoading,
  } = useSWR<Order[]>(
    restaurant ? `history-${restaurant.id}-${selectedDate}` : null,
    () => fetchOrdersByDate(restaurant!.id, selectedDate),
    { refreshInterval: 0 }
  )

  // ── Filtered orders ──

  const filtered = orders
    .filter((o) => {
      if (filter === 'paid') return o.status === 'paid'
      if (filter === 'cancelled') return o.status === 'cancelled'
      return true
    })
    .filter((o) => {
      if (!search) return true
      const q = search.toLowerCase()
      return (
        String(o.table.table_number).includes(q) ||
        (o.customer_name?.toLowerCase().includes(q) ?? false)
      )
    })

  // ── Stats ──

  const { revenue, avgValue, avgPrepMin } = computeStats(orders)

  const formatRevenue = (n: number) =>
    n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' MAD'

  // ── Render ──

  const isConnected = !ordersError

  return (
    <div className="flex flex-col h-screen bg-background">
      {restaurant ? (
        <TopBar restaurant={restaurant} isConnected={isConnected} />
      ) : (
        <div
          style={{
            height: 52,
            backgroundColor: '#fff',
            borderBottom: '1px solid #E5E7EB',
            flexShrink: 0,
          }}
        />
      )}

      <div className="flex-1 overflow-y-auto p-4">

        {/* ── Controls row ── */}
        <div className="flex items-center gap-3 mb-4 flex-wrap">
          {/* Date picker */}
          <div
            className="flex items-center gap-2 bg-white rounded-xl px-3 py-2 shadow-card border border-gray-100"
          >
            <span
              className="material-icons-outlined"
              style={{ fontSize: 18, color: '#6B7280' }}
            >
              calendar_today
            </span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                fontSize: 14,
                color: '#111827',
                backgroundColor: 'transparent',
              }}
            />
          </div>

          {/* Search bar */}
          <div
            className="flex items-center gap-2 bg-white rounded-xl px-3 py-2 shadow-card border border-gray-100 flex-1 max-w-sm"
          >
            <span
              className="material-icons-outlined"
              style={{ fontSize: 18, color: '#9CA3AF' }}
            >
              search
            </span>
            <input
              type="text"
              placeholder="Rechercher table, client..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                fontSize: 14,
                flex: 1,
                color: '#111827',
                backgroundColor: 'transparent',
              }}
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}
              >
                <span className="material-icons-outlined" style={{ fontSize: 16, color: '#6B7280' }}>
                  close
                </span>
              </button>
            )}
          </div>
        </div>

        {/* ── Daily summary card ── */}
        <div
          className="rounded-2xl mb-4"
          style={{
            backgroundColor: '#fff',
            padding: 16,
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
            border: '1px solid #F3F4F6',
          }}
        >
          <div className="flex" style={{ gap: 0 }}>
            {/* Commandes */}
            <div style={{ flex: 1, textAlign: 'center', borderRight: '1px solid #F3F4F6' }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: '#111827' }}>{orders.length}</div>
              <div style={{ fontSize: 11, color: '#6B7280', marginTop: 2 }}>Commandes</div>
            </div>

            {/* Revenu */}
            <div style={{ flex: 1, textAlign: 'center', borderRight: '1px solid #F3F4F6' }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#111827', lineHeight: 1.2 }}>
                {formatRevenue(revenue)}
              </div>
              <div style={{ fontSize: 11, color: '#6B7280', marginTop: 2 }}>Revenu (payees)</div>
            </div>

            {/* Valeur moyenne */}
            <div style={{ flex: 1, textAlign: 'center', borderRight: '1px solid #F3F4F6' }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#111827', lineHeight: 1.2 }}>
                {Math.round(avgValue)} MAD
              </div>
              <div style={{ fontSize: 11, color: '#6B7280', marginTop: 2 }}>Val. moyenne</div>
            </div>

            {/* Temps moyen */}
            <div style={{ flex: 1, textAlign: 'center' }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: '#111827' }}>
                {avgPrepMin > 0 ? `${avgPrepMin} min` : '--'}
              </div>
              <div style={{ fontSize: 11, color: '#6B7280', marginTop: 2 }}>Temps moyen</div>
            </div>
          </div>
        </div>

        {/* ── Filter pills ── */}
        <div className="flex items-center gap-2 mb-4">
          {(
            [
              { key: 'all', label: 'Toutes' },
              { key: 'paid', label: 'Payees' },
              { key: 'cancelled', label: 'Annulees' },
            ] as const
          ).map((pill) => {
            const isActive = filter === pill.key
            return (
              <button
                key={pill.key}
                onClick={() => setFilter(pill.key)}
                style={{
                  borderRadius: 999,
                  padding: '4px 16px',
                  fontSize: 13,
                  fontWeight: isActive ? 600 : 400,
                  backgroundColor: isActive ? 'var(--accent)' : '#fff',
                  color: isActive ? '#fff' : '#6B7280',
                  border: isActive ? 'none' : '1px solid #E5E7EB',
                  cursor: 'pointer',
                  transition: 'all 150ms',
                }}
              >
                {pill.label}
              </button>
            )
          })}
        </div>

        {/* ── Orders list ── */}
        {ordersLoading || !restaurant ? (
          // Loading skeletons
          <div className="flex flex-col gap-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="rounded-xl animate-pulse"
                style={{ height: 64, backgroundColor: '#F3F4F6' }}
              />
            ))}
          </div>
        ) : orders.length === 0 ? (
          // No orders for this day
          <div
            className="flex flex-col items-center justify-center gap-3"
            style={{ paddingTop: 64, color: '#9CA3AF' }}
          >
            <span className="material-icons-outlined" style={{ fontSize: 48, color: '#D1D5DB' }}>
              history
            </span>
            <p style={{ fontSize: 15, color: '#6B7280', margin: 0 }}>
              Aucune commande le {formatDateFr(selectedDate)}
            </p>
          </div>
        ) : filtered.length === 0 ? (
          // No search results
          <div
            className="flex flex-col items-center justify-center gap-3"
            style={{ paddingTop: 64, color: '#9CA3AF' }}
          >
            <span className="material-icons-outlined" style={{ fontSize: 48, color: '#D1D5DB' }}>
              search_off
            </span>
            <p style={{ fontSize: 15, color: '#6B7280', margin: 0 }}>
              Aucun resultat pour &laquo;&nbsp;{search}&nbsp;&raquo;
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {filtered.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-xl shadow-card"
                style={{
                  padding: '12px 16px',
                  border: '1px solid #F3F4F6',
                  cursor: 'pointer',
                }}
                onClick={() => router.push(`/${slug}/orders/${order.id}`)}
              >
                <div className="flex items-center gap-3">
                  {/* Table circle badge */}
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      backgroundColor: 'var(--accent)',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: 16,
                      flexShrink: 0,
                    }}
                  >
                    {order.table.table_number}
                  </div>

                  {/* Time */}
                  <div style={{ color: '#6B7280', fontSize: 13, minWidth: 50 }}>
                    {new Date(order.created_at).toLocaleTimeString('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>

                  {/* Items count */}
                  <div style={{ color: '#6B7280', fontSize: 13, minWidth: 60 }}>
                    {order.order_items.length} article{order.order_items.length > 1 ? 's' : ''}
                  </div>

                  {/* Customer name */}
                  <div
                    style={{
                      flex: 1,
                      color: '#374151',
                      fontSize: 13,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {order.customer_name ?? ''}
                  </div>

                  {/* Total */}
                  <div
                    style={{
                      fontWeight: 700,
                      color: '#111827',
                      fontSize: 15,
                      minWidth: 80,
                      textAlign: 'right',
                    }}
                  >
                    {parseFloat(order.total_amount).toFixed(2)} MAD
                  </div>

                  {/* Status pill */}
                  <StatusPill status={order.status} />

                  {/* Payment icon */}
                  {order.payment_method === 'cash' && (
                    <span
                      className="material-icons-outlined"
                      style={{ fontSize: 18, color: '#6B7280' }}
                    >
                      payments
                    </span>
                  )}
                  {order.payment_method === 'card' && (
                    <span
                      className="material-icons-outlined"
                      style={{ fontSize: 18, color: '#6B7280' }}
                    >
                      credit_card
                    </span>
                  )}

                  {/* Chevron */}
                  <span
                    className="material-icons-outlined"
                    style={{ fontSize: 18, color: '#D1D5DB' }}
                  >
                    chevron_right
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <BottomNav slug={slug} active="history" />
    </div>
  )
}
