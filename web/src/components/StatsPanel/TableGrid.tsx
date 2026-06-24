'use client'

import type { Table, Order } from '@/types'

interface Props {
  tables: Table[]
  orders: Order[]
}

function getTableStatus(tableNumber: number, orders: Order[]): 'free' | 'active' | 'late' {
  const active = orders.filter(
    (o) =>
      o.table.table_number === tableNumber &&
      !['paid', 'cancelled', 'served'].includes(o.status)
  )
  if (active.length === 0) return 'free'
  const oldest = Math.min(...active.map((o) => new Date(o.created_at).getTime()))
  return Date.now() - oldest > 8 * 60 * 1000 ? 'late' : 'active'
}

export function TableGrid({ tables, orders }: Props) {
  const activeTables = tables
    .filter((t) => t.is_active)
    .sort((a, b) => a.table_number - b.table_number)

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
      {activeTables.map((table) => {
        const status = getTableStatus(table.table_number, orders)
        const styles: React.CSSProperties = {
          height: 36,
          borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 12, fontWeight: 700,
          ...(status === 'free'
            ? { backgroundColor: '#F3F4F6', color: '#9CA3AF', border: '1px solid #E5E7EB' }
            : status === 'active'
            ? { backgroundColor: 'var(--accent-light, #DBEAFE)', color: 'var(--accent, #2563EB)', border: '1px solid var(--accent, #2563EB)' }
            : { backgroundColor: '#FEE2E2', color: '#EF4444', border: '1px solid #FECACA' }),
        }
        return (
          <div key={table.id} style={styles}>
            {table.table_number}
          </div>
        )
      })}
    </div>
  )
}
