'use client'

import { useRouter } from 'next/navigation'
import type { Restaurant, Analytics, Table, Order } from '@/types'

function getTableStatus(
  tableNumber: number,
  orders: Order[]
): 'free' | 'active' | 'late' {
  const active = orders.filter(
    (o) =>
      o.table.table_number === tableNumber &&
      !['paid', 'cancelled', 'served'].includes(o.status)
  )
  if (active.length === 0) return 'free'
  const oldest = Math.min(...active.map((o) => new Date(o.created_at).getTime()))
  return Date.now() - oldest >= 10 * 60 * 1000 ? 'late' : 'active'
}

function getActiveOrderId(tableNumber: number, orders: Order[]): string | null {
  const active = orders.filter(
    (o) =>
      o.table.table_number === tableNumber &&
      !['paid', 'cancelled', 'served'].includes(o.status)
  )
  if (active.length === 0) return null
  active.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  return active[0].id
}

interface KpiCardProps {
  icon: string
  value: string | number
  label: string
}

function KpiCard({ icon, value, label }: KpiCardProps) {
  return (
    <div
      style={{
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: '14px 16px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background icon watermark */}
      <span
        className="material-icons-outlined"
        style={{
          position: 'absolute',
          bottom: 4,
          right: 8,
          fontSize: 40,
          color: 'var(--accent)',
          opacity: 0.1,
          lineHeight: 1,
        }}
      >
        {icon}
      </span>

      <div
        style={{
          fontSize: 28,
          fontWeight: 800,
          color: '#111827',
          lineHeight: 1,
          marginBottom: 4,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {value}
      </div>
      <div style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 500 }}>
        {label}
      </div>
    </div>
  )
}

interface Props {
  restaurant: Restaurant
  analytics: Analytics | undefined
  tables: Table[]
  orders: Order[]
  slug: string
  onOrderUpdated: () => void
}

export function StatsPanel({
  analytics,
  tables,
  orders,
  slug,
}: Props) {
  const router = useRouter()

  const pendingCount = orders.filter((o) => o.status === 'pending').length

  const revenueFormatted = analytics
    ? new Intl.NumberFormat('fr-MA').format(parseFloat(analytics.total_revenue)) + ' MAD'
    : '—'

  const avgPrep =
    analytics?.avg_prep_time_minutes != null
      ? Math.round(analytics.avg_prep_time_minutes) + ' min'
      : '—'

  const activeTables = tables
    .filter((t) => t.is_active)
    .sort((a, b) => a.table_number - b.table_number)

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        padding: 12,
        gap: 10,
        overflowY: 'auto',
        backgroundColor: '#F9FAFB',
      }}
    >
      {/* KPI cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <KpiCard
          icon="receipt_long"
          value={analytics?.total_orders ?? '—'}
          label="Commandes"
        />
        <KpiCard
          icon="payments"
          value={revenueFormatted}
          label="Revenu"
        />
        <KpiCard
          icon="timer"
          value={avgPrep}
          label="Temps moyen"
        />
      </div>

      {/* Pending alert */}
      {pendingCount > 0 && (
        <div
          style={{
            backgroundColor: 'var(--accent-light, #DBEAFE)',
            borderRadius: 10,
            padding: '10px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            border: '1px solid var(--accent, #3B82F6)',
          }}
        >
          <span
            className="material-icons-outlined"
            style={{ fontSize: 20, color: 'var(--accent)' }}
          >
            warning
          </span>
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)' }}>
            {pendingCount} en attente
          </span>
        </div>
      )}

      {/* Table grid */}
      {activeTables.length > 0 && (
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              marginBottom: 8,
            }}
          >
            <span
              className="material-icons-outlined"
              style={{ fontSize: 16, color: '#9CA3AF' }}
            >
              table_restaurant
            </span>
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: '#9CA3AF',
              }}
            >
              Tables
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 5,
            }}
          >
            {activeTables.map((table) => {
              const status = getTableStatus(table.table_number, orders)
              const orderId = status !== 'free'
                ? getActiveOrderId(table.table_number, orders)
                : null

              const cellStyle: React.CSSProperties = {
                height: 40,
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
                fontWeight: 700,
                cursor: orderId ? 'pointer' : 'default',
                transition: 'opacity 0.1s',
                ...(status === 'free'
                  ? { backgroundColor: '#E5E7EB', color: '#9CA3AF' }
                  : status === 'active'
                  ? {
                      backgroundColor: 'color-mix(in srgb, var(--accent) 30%, transparent)',
                      color: 'var(--accent)',
                    }
                  : { backgroundColor: '#FEE2E2', color: '#EF4444' }),
              }

              return (
                <div
                  key={table.id}
                  style={cellStyle}
                  onClick={() => {
                    if (orderId) {
                      router.push(`/${slug}/orders/${orderId}`)
                    }
                  }}
                >
                  {table.table_number}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Print unprinted button */}
      <div style={{ marginTop: 'auto' }}>
        <button
          style={{
            width: '100%',
            height: 40,
            borderRadius: 8,
            border: '1px solid #E5E7EB',
            backgroundColor: '#fff',
            color: '#6B7280',
            fontSize: 12,
            fontWeight: 500,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
          onClick={() => {
            // Print non-printed orders — handled by parent context if needed
          }}
        >
          <span className="material-icons-outlined" style={{ fontSize: 18 }}>print</span>
          Imprimer non-imprimes
        </button>
      </div>
    </div>
  )
}
