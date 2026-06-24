'use client'

import { useParams, useRouter } from 'next/navigation'
import useSWR from 'swr'
import { fetchRestaurant, fetchTables, fetchOrders } from '@/lib/api'
import { TopBar } from '@/components/TopBar/TopBar'
import { BottomNav } from '@/components/BottomNav/BottomNav'
import type { Table, Order, Restaurant } from '@/types'

// ─── Helper ───────────────────────────────────────────────────────────────────

function getTableStatus(
  table: Table,
  orders: Order[]
): { status: 'free' | 'active' | 'late'; order?: Order; minutesElapsed?: number } {
  const activeStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'served']
  const order = orders.find(
    (o) => o.table_id === table.id && activeStatuses.includes(o.status)
  )
  if (!order) return { status: 'free' }
  const minutesElapsed = Math.floor(
    (Date.now() - new Date(order.created_at).getTime()) / 60000
  )
  return {
    status: minutesElapsed >= 10 ? 'late' : 'active',
    order,
    minutesElapsed,
  }
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function TablesPage() {
  const params = useParams()
  const slug = params.slug as string
  const router = useRouter()

  const { data: restaurant } = useSWR<Restaurant>(
    `restaurant-${slug}`,
    () => fetchRestaurant(slug)
  )

  const { data: tables = [], error } = useSWR<Table[]>(
    restaurant ? `tables-${restaurant.id}` : null,
    () => fetchTables(restaurant!.id),
    { refreshInterval: 10000 }
  )

  const { data: orders = [] } = useSWR<Order[]>(
    restaurant ? `orders-${restaurant.id}` : null,
    () => fetchOrders(restaurant!.id),
    { refreshInterval: 5000 }
  )

  // ── Derived counts ──
  const tableStatuses = tables.map((t) => getTableStatus(t, orders))
  const freeCount = tableStatuses.filter((s) => s.status === 'free').length
  const activeCount = tableStatuses.filter((s) => s.status === 'active').length
  const lateCount = tableStatuses.filter((s) => s.status === 'late').length

  const isLoading = !restaurant || (restaurant && tables.length === 0 && !error)
  const isEmpty = !isLoading && tables.length === 0

  // ── Render ──

  return (
    <div className="flex flex-col h-screen bg-background">
      {restaurant ? (
        <TopBar restaurant={restaurant} isConnected={!error} />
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

      <div className="flex-1 overflow-y-auto p-4 pb-20">

        {/* Page header */}
        <div className="flex items-center gap-3 mb-4">
          <span
            className="material-icons-outlined"
            style={{ fontSize: 24, color: 'var(--accent)' }}
          >
            table_restaurant
          </span>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: '#111827', margin: 0 }}>
            Vue des tables
          </h1>
        </div>

        {/* Loading skeletons */}
        {isLoading ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
              gap: 12,
            }}
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse rounded-xl"
                style={{ minHeight: 100, backgroundColor: '#F3F4F6' }}
              />
            ))}
          </div>
        ) : isEmpty ? (
          /* Empty state */
          <div
            className="flex flex-col items-center justify-center gap-3"
            style={{ paddingTop: 80, color: '#9CA3AF' }}
          >
            <span
              className="material-icons-outlined"
              style={{ fontSize: 48, color: '#D1D5DB' }}
            >
              table_restaurant
            </span>
            <p style={{ fontSize: 15, color: '#6B7280', margin: 0 }}>
              Aucune table configuree
            </p>
          </div>
        ) : (
          /* Table grid */
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
              gap: 12,
            }}
          >
            {tables.map((table) => {
              const { status, order, minutesElapsed } = getTableStatus(table, orders)

              const cardStyles: React.CSSProperties = {
                borderRadius: 16,
                padding: '16px 12px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: status !== 'free' ? 'pointer' : 'default',
                minHeight: 100,
                border: '2px solid',
                transition: 'all 150ms ease',
                ...(status === 'free' && {
                  backgroundColor: '#F9FAFB',
                  borderColor: '#E5E7EB',
                }),
                ...(status === 'active' && {
                  backgroundColor: '#EFF6FF',
                  borderColor: 'var(--accent)',
                }),
                ...(status === 'late' && {
                  backgroundColor: '#FEF2F2',
                  borderColor: '#EF4444',
                }),
              }

              return (
                <div
                  key={table.id}
                  style={cardStyles}
                  onClick={() => {
                    if (order) router.push(`/${slug}/orders/${order.id}`)
                  }}
                >
                  {/* Table number */}
                  <div
                    style={{
                      fontSize: 28,
                      fontWeight: 800,
                      color:
                        status === 'free'
                          ? '#9CA3AF'
                          : status === 'late'
                          ? '#EF4444'
                          : 'var(--accent)',
                      lineHeight: 1,
                    }}
                  >
                    {table.table_number}
                  </div>

                  {/* Status label */}
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 500,
                      marginTop: 4,
                      color:
                        status === 'free'
                          ? '#9CA3AF'
                          : status === 'late'
                          ? '#EF4444'
                          : 'var(--accent)',
                    }}
                  >
                    {status === 'free' ? 'Libre' : status === 'late' ? 'En retard' : 'Occupee'}
                  </div>

                  {/* If active/late: show order info */}
                  {order && (
                    <div style={{ marginTop: 6, textAlign: 'center' }}>
                      <div style={{ fontSize: 11, color: '#6B7280' }}>
                        {order.order_items.length} art. · {parseFloat(order.total_amount).toFixed(0)} MAD
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          color:
                            minutesElapsed! >= 10
                              ? '#EF4444'
                              : minutesElapsed! >= 5
                              ? '#F59E0B'
                              : '#10B981',
                          marginTop: 2,
                        }}
                      >
                        {minutesElapsed} min
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Summary bar */}
        {!isLoading && !isEmpty && (
          <div
            style={{
              marginTop: 20,
              padding: '12px 16px',
              backgroundColor: '#fff',
              borderRadius: 12,
              display: 'flex',
              justifyContent: 'center',
              gap: 24,
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            }}
          >
            <span style={{ fontSize: 13, color: '#6B7280' }}>
              <strong style={{ color: '#111827' }}>{freeCount}</strong> tables libres
            </span>
            <span style={{ fontSize: 13, color: '#6B7280' }}>·</span>
            <span style={{ fontSize: 13, color: 'var(--accent)' }}>
              <strong>{activeCount}</strong> occupees
            </span>
            {lateCount > 0 && (
              <>
                <span style={{ fontSize: 13, color: '#6B7280' }}>·</span>
                <span style={{ fontSize: 13, color: '#EF4444' }}>
                  <strong>{lateCount}</strong> en retard
                </span>
              </>
            )}
          </div>
        )}
      </div>

      <BottomNav slug={slug} active="tables" />
    </div>
  )
}
