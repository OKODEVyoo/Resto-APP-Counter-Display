'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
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
  confirmed: 'En preparation',
  preparing: 'Pret !',
  ready:     'Servi',
  served:    'Paye',
}

const BTN_COLOR: Partial<Record<OrderStatus, { bg: string; text: string }>> = {
  pending:   { bg: '#2563EB', text: '#fff' },
  confirmed: { bg: '#F59E0B', text: '#fff' },
  preparing: { bg: '#10B981', text: '#fff' },
  ready:     { bg: '#06B6D4', text: '#fff' },
  served:    { bg: '#1E293B', text: '#fff' },
}

const STATUS_BADGE: Record<OrderStatus, { bg: string; text: string; label: string }> = {
  pending:   { bg: '#F1F5F9', text: '#94A3B8', label: 'En attente' },
  confirmed: { bg: '#DBEAFE', text: '#2563EB', label: 'Confirme' },
  preparing: { bg: '#FEF3C7', text: '#D97706', label: 'En preparation' },
  ready:     { bg: '#D1FAE5', text: '#059669', label: 'Pret' },
  served:    { bg: '#CFFAFE', text: '#0891B2', label: 'Servi' },
  paid:      { bg: '#F1F5F9', text: '#64748B', label: 'Paye' },
  cancelled: { bg: '#FEE2E2', text: '#DC2626', label: 'Annule' },
}

function formatTimer(ms: number): string {
  const totalSec = Math.floor(ms / 1000)
  const mm = Math.floor(totalSec / 60).toString().padStart(2, '0')
  const ss = (totalSec % 60).toString().padStart(2, '0')
  return `${mm}:${ss}`
}

interface Props {
  order: Order
  slug: string
  onUpdated: () => void
}

export function OrderCard({ order, slug, onUpdated }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [elapsed, setElapsed] = useState(Date.now() - new Date(order.created_at).getTime())
  const [showNewBorder, setShowNewBorder] = useState(
    Date.now() - new Date(order.created_at).getTime() < 30000
  )
  const { printedOrderIds, markPrinted } = useCounterStore()

  const createdAt = new Date(order.created_at).getTime()
  const isNew = Date.now() - createdAt < 30000
  const elapsedMin = elapsed / 60000

  // Live timer
  useEffect(() => {
    const id = setInterval(() => {
      setElapsed(Date.now() - createdAt)
    }, 1000)
    return () => clearInterval(id)
  }, [createdAt])

  // Remove new-border after 5s
  useEffect(() => {
    if (!isNew) return
    const id = setTimeout(() => setShowNewBorder(false), 5000)
    return () => clearTimeout(id)
  }, [isNew])

  const isLate = elapsedMin >= 10

  const timerClass =
    elapsedMin < 5 ? 'timer-green' : elapsedMin < 10 ? 'timer-amber' : 'timer-red'

  const nextStatus = NEXT_STATUS[order.status]
  const badge = STATUS_BADGE[order.status]
  const btnStyle = BTN_COLOR[order.status]
  const isPrinted = printedOrderIds.has(order.id)

  const handleAdvance = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation()
      if (!nextStatus || loading) return
      setLoading(true)
      try {
        await updateOrderStatus(order.id, nextStatus)
        onUpdated()
      } finally {
        setLoading(false)
      }
    },
    [nextStatus, loading, order.id, onUpdated]
  )

  const handlePrint = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      printOrder(order, 'fr')
      markPrinted(order.id)
    },
    [order, markPrinted]
  )

  const handleCardClick = useCallback(() => {
    router.push(`/${slug}/orders/${order.id}`)
  }, [router, slug, order.id])

  const borderColor = isLate
    ? '#EF4444'
    : showNewBorder
    ? 'var(--accent, #3B82F6)'
    : 'transparent'

  return (
    <div
      className={isNew ? 'animate-fade-in' : undefined}
      onClick={handleCardClick}
      style={{
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: '12px 14px',
        cursor: 'pointer',
        boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
        borderLeft: `3px solid ${borderColor}`,
        transition: 'box-shadow 0.15s ease',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}
    >
      {/* Table circle 48px */}
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: '50%',
          backgroundColor: 'var(--accent)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontWeight: 800,
          fontSize: 18,
          flexShrink: 0,
        }}
      >
        {order.table.table_number}
      </div>

      {/* Center info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Timer */}
        <div
          className={timerClass}
          style={{
            fontSize: 15,
            fontWeight: isLate ? 700 : 600,
            lineHeight: 1.2,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {formatTimer(elapsed)}
        </div>

        {/* Items + total */}
        <div style={{ fontSize: 13, color: '#6B7280', marginTop: 2, lineHeight: 1.3 }}>
          {order.order_items.length} article{order.order_items.length > 1 ? 's' : ''}{' '}
          <span style={{ color: '#111827', fontWeight: 600 }}>
            · {parseFloat(order.total_amount).toFixed(2)} MAD
          </span>
        </div>

        {/* Customer name */}
        <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 1 }}>
          {order.customer_name ?? 'Client anonyme'}
        </div>
      </div>

      {/* Right actions */}
      <div
        style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Status pill */}
        <span
          style={{
            backgroundColor: badge.bg,
            color: badge.text,
            fontSize: 11,
            fontWeight: 600,
            padding: '3px 8px',
            borderRadius: 9999,
            whiteSpace: 'nowrap',
          }}
        >
          {badge.label}
        </span>

        {/* Action button */}
        {nextStatus && btnStyle && (
          <button
            disabled={loading}
            onClick={handleAdvance}
            style={{
              height: 44,
              minWidth: 100,
              paddingLeft: 12,
              paddingRight: 12,
              borderRadius: 8,
              border: 'none',
              backgroundColor: loading ? '#D1D5DB' : btnStyle.bg,
              color: btnStyle.text,
              fontSize: 13,
              fontWeight: 700,
              cursor: loading ? 'wait' : 'pointer',
              transition: 'opacity 0.1s',
              opacity: loading ? 0.7 : 1,
              whiteSpace: 'nowrap',
            }}
          >
            {loading ? '...' : NEXT_LABEL[order.status]}
          </button>
        )}

        {/* Print button */}
        <button
          onClick={handlePrint}
          aria-label="Imprimer"
          style={{
            width: 44,
            height: 44,
            borderRadius: 8,
            border: '1px solid #E5E7EB',
            backgroundColor: isPrinted ? '#F9FAFB' : '#fff',
            color: isPrinted ? '#9CA3AF' : '#6B7280',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {isPrinted ? (
            <span className="material-icons-outlined" style={{ fontSize: 20, color: '#9CA3AF' }}>
              check
            </span>
          ) : (
            <span className="material-icons-outlined" style={{ fontSize: 20 }}>
              print
            </span>
          )}
        </button>
      </div>
    </div>
  )
}
