'use client'

import { StatusDot } from '@/components/ui/StatusDot'
import type { Table, Order } from '@/types'

interface Props {
  tables: Table[]
  orders: Order[]
}

export function TableGrid({ tables, orders }: Props) {
  const now = Date.now()

  function getTableColor(tableNumber: number): 'green' | 'amber' | 'red' {
    const activeOrders = orders.filter(
      (o) =>
        o.table.table_number === tableNumber &&
        !['paid', 'cancelled', 'served'].includes(o.status)
    )
    if (activeOrders.length === 0) return 'green'
    const oldest = Math.min(...activeOrders.map((o) => new Date(o.created_at).getTime()))
    return now - oldest > 10 * 60 * 1000 ? 'red' : 'amber'
  }

  return (
    <div className="grid grid-cols-5 gap-1.5">
      {tables
        .filter((t) => t.is_active)
        .sort((a, b) => a.table_number - b.table_number)
        .map((table) => {
          const color = getTableColor(table.table_number)
          return (
            <div
              key={table.id}
              className="flex flex-col items-center justify-center bg-surface-raised rounded p-1.5 gap-0.5"
            >
              <StatusDot color={color} size={8} />
              <span className="text-xs text-slate-300 font-medium">{table.table_number}</span>
            </div>
          )
        })}
    </div>
  )
}
