'use client'

import { useState, useCallback } from 'react'
import { OrderStatusBadge } from '@/components/ui/Badge'
import { updateOrderStatus } from '@/lib/api'
import { printOrder } from '@/lib/print'
import { useCounterStore } from '@/store/counterStore'
import type { Order, OrderStatus } from '@/types'

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending:   'confirmed',
  confirmed: 'preparing',
  preparing: 'ready',
  ready:     'served',
  served:    'paid',
}

const NEXT_LABEL: Partial<Record<OrderStatus, string>> = {
  pending:   'Confirmer',
  confirmed: 'En cuisine',
  preparing: 'Prêt',
  ready:     'Servi',
  served:    'Payé',
}

function timeAgo(iso: string): { label: string; isLate: boolean } {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  return {
    label: mins < 1 ? "À l'instant" : `${mins} min`,
    isLate: mins >= 10,
  }
}

interface Props {
  order: Order
  onUpdated: () => void
}

export function OrderCard({ order, onUpdated }: Props) {
  const [expanded, setExpanded] = useState(false)
  const [loading, setLoading] = useState(false)
  const { lang, printedOrderIds, markPrinted } = useCounterStore()
  const { label: timeLabel, isLate } = timeAgo(order.created_at)
  const nextStatus = NEXT_STATUS[order.status]

  const handleAdvance = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!nextStatus || loading) return
    setLoading(true)
    try {
      await updateOrderStatus(order.id, nextStatus)
      onUpdated()
    } finally {
      setLoading(false)
    }
  }, [nextStatus, loading, order.id, onUpdated])

  const handlePrint = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    printOrder(order, lang)
    markPrinted(order.id)
  }, [order, lang, markPrinted])

  const isPrinted = printedOrderIds.has(order.id)

  return (
    <div
      className={`bg-surface rounded-lg p-3 cursor-pointer animate-slide-in border ${
        isLate ? 'border-red-500 animate-pulse-red' : 'border-slate-700'
      }`}
      onClick={() => setExpanded((v) => !v)}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-2xl font-black text-white">T{order.table.table_number}</span>
          <div className="flex flex-col">
            <span className={`text-xs font-semibold ${isLate ? 'text-red-400' : 'text-slate-400'}`}>
              {timeLabel}
            </span>
            {order.customer_name && (
              <span className="text-xs text-slate-500">{order.customer_name}</span>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <OrderStatusBadge status={order.status} />
          <span className="text-xs text-slate-400">
            {order.order_items.length} article{order.order_items.length > 1 ? 's' : ''} · {order.total_amount} MAD
          </span>
        </div>
      </div>

      {expanded && (
        <div className="mt-2 pt-2 border-t border-slate-700 space-y-1">
          {order.order_items.map((item) => (
            <div key={item.id} className="text-sm">
              <span className="font-semibold text-white">{item.quantity}×</span>{' '}
              <span className="text-slate-200">
                {lang === 'en' ? item.menu_item.name_en : item.menu_item.name_fr}
              </span>
              {item.special_notes && (
                <p className="text-xs text-amber-400 ml-4">↳ {item.special_notes}</p>
              )}
            </div>
          ))}
          {order.notes && (
            <p className="text-xs text-slate-400 mt-1 italic">Note: {order.notes}</p>
          )}
        </div>
      )}

      <div className="flex gap-2 mt-2" onClick={(e) => e.stopPropagation()}>
        {nextStatus && (
          <button
            disabled={loading}
            onClick={handleAdvance}
            className="flex-1 text-sm font-semibold py-1.5 rounded bg-accent hover:bg-accent-dark text-white disabled:opacity-50 min-h-[44px]"
          >
            {loading ? '...' : NEXT_LABEL[order.status]}
          </button>
        )}
        <button
          onClick={handlePrint}
          className={`text-sm font-semibold px-3 py-1.5 rounded min-h-[44px] ${
            isPrinted
              ? 'bg-slate-700 text-slate-500'
              : 'bg-slate-600 hover:bg-slate-500 text-slate-200'
          }`}
        >
          🖨 {isPrinted ? '✓' : ''}
        </button>
      </div>
    </div>
  )
}
