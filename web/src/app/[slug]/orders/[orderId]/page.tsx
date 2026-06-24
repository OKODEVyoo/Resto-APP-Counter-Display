'use client'

import { useParams, useRouter } from 'next/navigation'
import useSWR from 'swr'
import { useState, useRef } from 'react'
import {
  fetchOrder,
  fetchRestaurant,
  updateOrderStatus,
  updateRequestStatus,
  updateOrderNotes,
} from '@/lib/api'
import { TopBar } from '@/components/TopBar/TopBar'
import { BottomNav } from '@/components/BottomNav/BottomNav'
import { useCounterStore } from '@/store/counterStore'
import { printOrder } from '@/lib/print'
import type { Order, OrderStatus, RequestType } from '@/types'

// ─── Status config ────────────────────────────────────────────────────────────

const STATUS_ORDER: OrderStatus[] = [
  'pending',
  'confirmed',
  'preparing',
  'ready',
  'served',
  'paid',
]

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'En attente',
  confirmed: 'Confirmé',
  preparing: 'En préparation',
  ready: 'Prêt',
  served: 'Servi',
  paid: 'Payé',
  cancelled: 'Annulé',
}

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: '#F59E0B',
  confirmed: '#3B82F6',
  preparing: '#8B5CF6',
  ready: '#10B981',
  served: '#6B7280',
  paid: '#059669',
  cancelled: '#EF4444',
}

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: 'confirmed',
  confirmed: 'preparing',
  preparing: 'ready',
  ready: 'served',
  served: 'paid',
}

const NEXT_LABEL: Partial<Record<OrderStatus, string>> = {
  pending: 'Confirmer la commande',
  confirmed: 'Démarrer la préparation',
  preparing: 'Marquer comme prêt',
  ready: 'Marquer comme servi',
  served: 'Marquer comme payé',
}

// ─── Request config ───────────────────────────────────────────────────────────

const REQUEST_ICONS: Record<string, string> = {
  water: 'water_drop',
  bread: 'bakery_dining',
  napkins: 'dry_cleaning',
  bill: 'receipt',
  kids_chair: 'child_care',
  condiments: 'restaurant',
  other: 'more_horiz',
}

const REQUEST_LABELS: Record<string, string> = {
  water: 'Eau',
  bread: 'Pain',
  napkins: 'Serviettes',
  bill: 'Addition',
  kids_chair: 'Chaise enfant',
  condiments: 'Condiments',
  other: 'Autre',
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTime(iso: string): string {
  const d = new Date(iso)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function timeAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (diff < 1) return 'à l\'instant'
  if (diff === 1) return 'il y a 1 min'
  if (diff < 60) return `il y a ${diff} min`
  const h = Math.floor(diff / 60)
  return `il y a ${h}h${diff % 60 > 0 ? String(diff % 60).padStart(2, '0') : ''}`
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatusTimeline({ status }: { status: OrderStatus }) {
  const currentIdx = STATUS_ORDER.indexOf(status)

  return (
    <div style={{ width: '100%' }}>
      <div className="flex items-start" style={{ gap: 0 }}>
        {STATUS_ORDER.map((s, i) => {
          const isPast = i < currentIdx
          const isCurrent = i === currentIdx
          const isFuture = i > currentIdx
          const color = isPast || isCurrent ? STATUS_COLORS[s] : '#D1D5DB'

          return (
            <div key={s} className="flex flex-col items-center" style={{ flex: 1, minWidth: 0 }}>
              {/* Circle + connector row */}
              <div className="flex items-center" style={{ width: '100%' }}>
                {/* Left connector */}
                {i > 0 && (
                  <div
                    style={{
                      flex: 1,
                      height: 2,
                      backgroundColor: i <= currentIdx ? STATUS_COLORS[STATUS_ORDER[i - 1]] : '#E5E7EB',
                    }}
                  />
                )}

                {/* Circle */}
                <div style={{ position: 'relative', flexShrink: 0 }}>
                  {isCurrent && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: -4,
                        borderRadius: '50%',
                        border: `2px solid ${color}`,
                        opacity: 0.4,
                        animation: 'ping 1.5s cubic-bezier(0,0,0.2,1) infinite',
                      }}
                    />
                  )}
                  <div
                    className="flex items-center justify-center"
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      backgroundColor: isFuture ? 'transparent' : color,
                      border: isFuture ? `2px solid #D1D5DB` : 'none',
                    }}
                  >
                    {isPast && (
                      <span className="material-icons-outlined" style={{ fontSize: 14, color: '#fff' }}>
                        check
                      </span>
                    )}
                    {isCurrent && (
                      <span className="material-icons-outlined" style={{ fontSize: 12, color: '#fff' }}>
                        radio_button_checked
                      </span>
                    )}
                  </div>
                </div>

                {/* Right connector */}
                {i < STATUS_ORDER.length - 1 && (
                  <div
                    style={{
                      flex: 1,
                      height: 2,
                      backgroundColor: i < currentIdx ? STATUS_COLORS[s] : '#E5E7EB',
                    }}
                  />
                )}
              </div>

              {/* Label */}
              <div style={{ marginTop: 6, textAlign: 'center', padding: '0 2px' }}>
                <div
                  style={{
                    fontSize: 9,
                    fontWeight: isCurrent ? 700 : 400,
                    color: isFuture ? '#9CA3AF' : color,
                    lineHeight: 1.2,
                    wordBreak: 'break-word',
                  }}
                >
                  {STATUS_LABELS[s]}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Loading skeleton ─────────────────────────────────────────────────────────

function Skeleton({ w, h, radius = 6 }: { w?: string; h: number; radius?: number }) {
  return (
    <div
      style={{
        width: w ?? '100%',
        height: h,
        borderRadius: radius,
        backgroundColor: '#E5E7EB',
        animation: 'pulse 1.5s ease-in-out infinite',
      }}
    />
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function OrderDetailPage() {
  const params = useParams() as { slug: string; orderId: string }
  const { slug, orderId } = params
  const router = useRouter()
  const { printedOrderIds, markPrinted, lang } = useCounterStore()

  const [cancelConfirm, setCancelConfirm] = useState(false)
  const [noteInput, setNoteInput] = useState('')
  const [noteLoading, setNoteLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const noteRef = useRef<HTMLTextAreaElement>(null)

  const { data: restaurant } = useSWR(
    `restaurant/${slug}`,
    () => fetchRestaurant(slug),
    { revalidateOnFocus: false }
  )

  const {
    data: order,
    error,
    isLoading,
    mutate,
  } = useSWR<Order>(
    `order/${orderId}`,
    () => fetchOrder(orderId),
    { refreshInterval: 5000 }
  )

  // ── Handlers ──

  async function handleStatusAdvance() {
    if (!order) return
    const next = NEXT_STATUS[order.status]
    if (!next) return
    setActionLoading(true)
    try {
      await updateOrderStatus(order.id, next)
      await mutate()
    } finally {
      setActionLoading(false)
    }
  }

  async function handleCancel() {
    if (!order) return
    setActionLoading(true)
    try {
      await updateOrderStatus(order.id, 'cancelled')
      await mutate()
    } finally {
      setActionLoading(false)
      setCancelConfirm(false)
    }
  }

  async function handleRequestFulfill(requestId: string) {
    await updateRequestStatus(requestId, 'fulfilled')
    await mutate()
  }

  async function handleAddNote() {
    if (!order || !noteInput.trim()) return
    setNoteLoading(true)
    try {
      await updateOrderNotes(order.id, noteInput.trim())
      setNoteInput('')
      await mutate()
    } finally {
      setNoteLoading(false)
    }
  }

  function handlePrint() {
    if (!order) return
    printOrder(order, lang)
    markPrinted(order.id)
  }

  // ── Render helpers ──

  const isPrinted = order ? printedOrderIds.has(order.id) : false
  const isTerminal =
    order?.status === 'cancelled' ||
    order?.status === 'paid' ||
    order?.status === 'served'
  const nextStatus = order ? NEXT_STATUS[order.status] : undefined

  // ── Loading ──

  if (isLoading || !restaurant) {
    return (
      <div className="flex flex-col h-screen" style={{ backgroundColor: 'var(--background)' }}>
        {restaurant && <TopBar restaurant={restaurant} isConnected={true} />}
        <div className="flex-1 overflow-y-auto p-4 pb-20">
          <div className="flex flex-col gap-4">
            <Skeleton h={32} w="120px" />
            <div className="flex gap-4">
              <div className="flex flex-col gap-3" style={{ flex: '0 0 60%' }}>
                <Skeleton h={80} />
                <Skeleton h={160} />
                <Skeleton h={120} />
              </div>
              <div className="flex flex-col gap-3" style={{ flex: '0 0 40%' }}>
                <Skeleton h={80} />
                <Skeleton h={56} />
                <Skeleton h={100} />
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── Error ──

  if (error || !order) {
    return (
      <div className="flex flex-col h-screen" style={{ backgroundColor: 'var(--background)' }}>
        <TopBar restaurant={restaurant} isConnected={true} />
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <span className="material-icons-outlined" style={{ fontSize: 48, color: '#9CA3AF' }}>
            receipt_long
          </span>
          <p style={{ fontSize: 18, fontWeight: 600, color: '#374151' }}>Commande introuvable</p>
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg"
            style={{ backgroundColor: 'var(--accent)', color: '#fff', border: 'none', cursor: 'pointer' }}
          >
            <span className="material-icons-outlined" style={{ fontSize: 18 }}>arrow_back</span>
            <span style={{ fontSize: 14 }}>Retour</span>
          </button>
        </div>
        <BottomNav slug={slug} active="dashboard" />
      </div>
    )
  }

  // ── Full render ──

  const requests = order.requests ?? []
  const pendingRequests = requests.filter((r) => r.status === 'pending')
  const totalItems = order.order_items.reduce((s, i) => s + i.quantity, 0)

  return (
    <div className="flex flex-col h-screen" style={{ backgroundColor: 'var(--background)' }}>
      <TopBar restaurant={restaurant} isConnected={true} />

      <div className="flex-1 overflow-y-auto p-4 pb-20">
        {/* Back + Print row */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2"
            style={{ color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
          >
            <span className="material-icons-outlined" style={{ fontSize: 20 }}>arrow_back</span>
            <span style={{ fontSize: 15, fontWeight: 500 }}>Retour</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 rounded-lg"
            style={{
              border: '1px solid #D1D5DB',
              backgroundColor: '#fff',
              cursor: 'pointer',
              color: '#374151',
            }}
          >
            <span className="material-icons-outlined" style={{ fontSize: 18 }}>print</span>
            <span style={{ fontSize: 14 }}>Imprimer</span>
          </button>
        </div>

        {/* Two-column grid */}
        <div className="flex gap-4 items-start">
          {/* LEFT COLUMN — 60% */}
          <div className="flex flex-col gap-4" style={{ flex: '0 0 60%', minWidth: 0 }}>
            {/* ── Header ── */}
            <div
              className="flex items-center gap-4 p-4 rounded-xl"
              style={{ backgroundColor: 'var(--card, #fff)', border: '1px solid #E5E7EB' }}
            >
              {/* Table circle */}
              <div
                className="flex items-center justify-center shrink-0"
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent)',
                }}
              >
                <span style={{ color: '#fff', fontWeight: 700, fontSize: 28 }}>
                  {order.table.table_number}
                </span>
              </div>

              {/* Info */}
              <div className="flex flex-col gap-1">
                <span style={{ fontWeight: 700, fontSize: 20, color: '#111827' }}>
                  Commande #{order.id.slice(0, 8).toUpperCase()}
                </span>
                <span style={{ fontSize: 14, color: '#6B7280' }}>
                  {order.customer_name ?? 'Client anonyme'}
                </span>
                <div className="flex items-center gap-1">
                  <span className="material-icons-outlined" style={{ fontSize: 14, color: '#9CA3AF' }}>
                    schedule
                  </span>
                  <span style={{ fontSize: 13, color: '#9CA3AF' }}>
                    Recue a {formatTime(order.created_at)} — {timeAgo(order.created_at)}
                  </span>
                </div>
              </div>

              {/* Status badge */}
              <div style={{ marginLeft: 'auto' }}>
                <span
                  className="px-3 py-1 rounded-full"
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    backgroundColor: `${STATUS_COLORS[order.status]}20`,
                    color: STATUS_COLORS[order.status],
                  }}
                >
                  {STATUS_LABELS[order.status]}
                </span>
              </div>
            </div>

            {/* ── Articles commandés ── */}
            <div
              className="rounded-xl p-4"
              style={{ backgroundColor: 'var(--card, #fff)', border: '1px solid #E5E7EB' }}
            >
              {/* Header */}
              <div className="flex items-center gap-2 mb-3">
                <span className="material-icons-outlined" style={{ fontSize: 20, color: 'var(--accent)' }}>
                  shopping_bag
                </span>
                <span style={{ fontWeight: 700, fontSize: 16, color: '#111827' }}>
                  Articles commandés
                </span>
                <span
                  className="flex items-center justify-center"
                  style={{
                    minWidth: 22,
                    height: 22,
                    borderRadius: '50%',
                    backgroundColor: 'var(--accent)',
                    color: '#fff',
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                >
                  {totalItems}
                </span>
              </div>

              {/* Items */}
              <div className="flex flex-col">
                {order.order_items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 py-3"
                    style={{
                      borderBottom:
                        idx < order.order_items.length - 1 ? '1px solid #F3F4F6' : 'none',
                    }}
                  >
                    {/* Quantity pill */}
                    <div
                      className="flex items-center justify-center shrink-0"
                      style={{
                        minWidth: 36,
                        height: 28,
                        borderRadius: 6,
                        backgroundColor: '#F3F4F6',
                        fontSize: 13,
                        fontWeight: 700,
                        color: '#6B7280',
                      }}
                    >
                      x{item.quantity}
                    </div>

                    {/* Name + notes */}
                    <div className="flex flex-col gap-1 flex-1 min-w-0">
                      <span style={{ fontWeight: 600, fontSize: 16, color: '#111827' }}>
                        {item.menu_item.name_fr}
                      </span>
                      {item.special_notes && (
                        <div
                          className="flex items-start gap-1 px-2 py-1 rounded-md"
                          style={{ backgroundColor: '#FFFBEB', border: '1px solid #FDE68A' }}
                        >
                          <span className="material-icons-outlined" style={{ fontSize: 14, color: '#D97706', marginTop: 1 }}>
                            warning
                          </span>
                          <span style={{ fontSize: 12, color: '#92400E', textTransform: 'uppercase', fontWeight: 600 }}>
                            {item.special_notes}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Subtotal */}
                    <span style={{ fontSize: 14, color: '#6B7280', flexShrink: 0 }}>
                      {parseFloat(item.subtotal).toFixed(2)} MAD
                    </span>
                  </div>
                ))}
              </div>

              {/* Total footer */}
              <div
                className="flex justify-end items-center gap-2 mt-3 pt-3"
                style={{ borderTop: '1px solid #E5E7EB' }}
              >
                <span style={{ fontSize: 14, color: '#6B7280' }}>Total</span>
                <span style={{ fontSize: 20, fontWeight: 700, color: '#111827' }}>
                  {parseFloat(order.total_amount).toFixed(2)} MAD
                </span>
              </div>
            </div>

            {/* ── Demandes du client ── */}
            <div
              className="rounded-xl p-4"
              style={{ backgroundColor: 'var(--card, #fff)', border: '1px solid #E5E7EB' }}
            >
              {/* Header */}
              <div className="flex items-center gap-2 mb-3">
                <span className="material-icons-outlined" style={{ fontSize: 20, color: 'var(--accent)' }}>
                  table_restaurant
                </span>
                <span style={{ fontWeight: 700, fontSize: 16, color: '#111827' }}>Demandes</span>
                {requests.length > 0 && (
                  <span
                    className="flex items-center justify-center"
                    style={{
                      minWidth: 22,
                      height: 22,
                      borderRadius: '50%',
                      backgroundColor: pendingRequests.length > 0 ? '#F59E0B' : '#10B981',
                      color: '#fff',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    {requests.length}
                  </span>
                )}
              </div>

              {requests.length === 0 ? (
                <div className="flex items-center gap-2 py-3" style={{ color: '#9CA3AF' }}>
                  <span className="material-icons-outlined" style={{ fontSize: 20 }}>check_circle</span>
                  <span style={{ fontSize: 14 }}>Aucune demande</span>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {requests.map((req) => {
                    const icon = REQUEST_ICONS[req.type] ?? 'more_horiz'
                    const label =
                      req.type === 'other' && req.custom_message
                        ? req.custom_message
                        : (REQUEST_LABELS[req.type] ?? req.type)
                    const isPending = req.status === 'pending'

                    return (
                      <div
                        key={req.id}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg"
                        style={{
                          backgroundColor: isPending ? '#FFFBEB' : '#F0FDF4',
                          border: `1px solid ${isPending ? '#FDE68A' : '#BBF7D0'}`,
                        }}
                      >
                        <span
                          className="material-icons-outlined"
                          style={{ fontSize: 20, color: isPending ? '#D97706' : '#10B981' }}
                        >
                          {icon}
                        </span>
                        <div className="flex flex-col flex-1 min-w-0">
                          <span style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>
                            {label}
                          </span>
                          <span style={{ fontSize: 12, color: '#9CA3AF' }}>
                            {timeAgo(req.created_at)}
                          </span>
                        </div>
                        {isPending ? (
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1">
                              <span className="material-icons-outlined" style={{ fontSize: 16, color: '#D97706' }}>
                                warning
                              </span>
                              <span style={{ fontSize: 12, color: '#D97706', fontWeight: 600 }}>
                                En attente
                              </span>
                            </div>
                            <button
                              onClick={() => handleRequestFulfill(req.id)}
                              className="px-2 py-1 rounded"
                              style={{
                                fontSize: 12,
                                backgroundColor: '#10B981',
                                color: '#fff',
                                border: 'none',
                                cursor: 'pointer',
                                fontWeight: 600,
                              }}
                            >
                              Marquer comme fait
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1">
                            <span className="material-icons-outlined" style={{ fontSize: 16, color: '#10B981' }}>
                              check_circle
                            </span>
                            <span style={{ fontSize: 12, color: '#10B981', fontWeight: 600 }}>
                              Traite
                            </span>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* ── Notes ── */}
            <div
              className="rounded-xl p-4"
              style={{ backgroundColor: 'var(--card, #fff)', border: '1px solid #E5E7EB' }}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="material-icons-outlined" style={{ fontSize: 20, color: 'var(--accent)' }}>
                  note_add
                </span>
                <span style={{ fontWeight: 700, fontSize: 16, color: '#111827' }}>Notes</span>
              </div>

              {/* Customer notes */}
              {order.notes && (
                <div className="mb-3">
                  <span style={{ fontSize: 12, color: '#9CA3AF', fontWeight: 600, textTransform: 'uppercase' }}>
                    Note client
                  </span>
                  <div
                    className="mt-1 px-3 py-2 rounded-lg"
                    style={{ backgroundColor: '#F9FAFB', border: '1px solid #E5E7EB' }}
                  >
                    <span style={{ fontSize: 14, color: '#374151', fontStyle: 'italic' }}>
                      {order.notes}
                    </span>
                  </div>
                </div>
              )}

              {/* Existing staff notes */}
              {order.staff_notes && (
                <div className="mb-3">
                  <span style={{ fontSize: 12, color: '#9CA3AF', fontWeight: 600, textTransform: 'uppercase' }}>
                    Note interne
                  </span>
                  <div
                    className="mt-1 px-3 py-2 rounded-lg"
                    style={{ backgroundColor: '#EFF6FF', border: '1px solid #DBEAFE' }}
                  >
                    <span style={{ fontSize: 14, color: '#1E40AF' }}>
                      {order.staff_notes}
                    </span>
                  </div>
                </div>
              )}

              {/* Note input */}
              <div className="flex gap-2 mt-1">
                <textarea
                  ref={noteRef}
                  rows={3}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Ajouter une note interne..."
                  style={{
                    flex: 1,
                    resize: 'none',
                    fontSize: 14,
                    color: '#374151',
                    border: '1px solid #D1D5DB',
                    borderRadius: 8,
                    padding: '8px 12px',
                    outline: 'none',
                    fontFamily: 'inherit',
                    backgroundColor: '#fff',
                  }}
                />
                <button
                  onClick={handleAddNote}
                  disabled={noteLoading || !noteInput.trim()}
                  style={{
                    alignSelf: 'flex-end',
                    padding: '8px 16px',
                    borderRadius: 8,
                    backgroundColor: noteInput.trim() ? 'var(--accent)' : '#E5E7EB',
                    color: noteInput.trim() ? '#fff' : '#9CA3AF',
                    border: 'none',
                    cursor: noteInput.trim() ? 'pointer' : 'not-allowed',
                    fontSize: 14,
                    fontWeight: 600,
                    transition: 'background-color 150ms',
                  }}
                >
                  {noteLoading ? '...' : 'Ajouter'}
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN — 40% */}
          <div className="flex flex-col gap-4" style={{ flex: '0 0 40%', minWidth: 0 }}>
            {/* ── Status timeline ── */}
            <div
              className="rounded-xl p-4"
              style={{ backgroundColor: 'var(--card, #fff)', border: '1px solid #E5E7EB' }}
            >
              <div className="flex items-center gap-2 mb-4">
                <span className="material-icons-outlined" style={{ fontSize: 20, color: 'var(--accent)' }}>
                  timeline
                </span>
                <span style={{ fontWeight: 700, fontSize: 16, color: '#111827' }}>Progression</span>
              </div>
              {order.status === 'cancelled' ? (
                <div
                  className="flex items-center gap-2 px-3 py-3 rounded-lg"
                  style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA' }}
                >
                  <span className="material-icons-outlined" style={{ fontSize: 20, color: '#EF4444' }}>
                    cancel
                  </span>
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#EF4444' }}>
                    Commande annulee
                  </span>
                </div>
              ) : (
                <StatusTimeline status={order.status} />
              )}

              {/* Current status timestamp */}
              {order.status !== 'cancelled' && (
                <div
                  className="flex items-center gap-1 mt-3"
                  style={{ color: '#9CA3AF' }}
                >
                  <span className="material-icons-outlined" style={{ fontSize: 14 }}>schedule</span>
                  <span style={{ fontSize: 12 }}>
                    {STATUS_LABELS[order.status]} a {formatTime(order.updated_at)}
                  </span>
                </div>
              )}
            </div>

            {/* ── Action buttons ── */}
            <div
              className="rounded-xl p-4 flex flex-col gap-3"
              style={{ backgroundColor: 'var(--card, #fff)', border: '1px solid #E5E7EB' }}
            >
              {isTerminal ? (
                <div
                  className="flex items-center justify-center gap-2 py-3 rounded-xl"
                  style={{ backgroundColor: '#F3F4F6' }}
                >
                  <span className="material-icons-outlined" style={{ fontSize: 20, color: '#6B7280' }}>
                    check_circle
                  </span>
                  <span style={{ fontSize: 15, fontWeight: 600, color: '#6B7280' }}>
                    Commande terminee
                  </span>
                </div>
              ) : (
                <>
                  {/* Main advance button */}
                  {nextStatus && (
                    <button
                      onClick={handleStatusAdvance}
                      disabled={actionLoading}
                      style={{
                        width: '100%',
                        height: 52,
                        borderRadius: 12,
                        backgroundColor: STATUS_COLORS[nextStatus],
                        color: '#fff',
                        border: 'none',
                        cursor: actionLoading ? 'not-allowed' : 'pointer',
                        fontSize: 15,
                        fontWeight: 700,
                        opacity: actionLoading ? 0.7 : 1,
                        transition: 'opacity 150ms',
                      }}
                    >
                      {actionLoading ? 'Chargement...' : NEXT_LABEL[order.status]}
                    </button>
                  )}

                  {/* Cancel */}
                  {!cancelConfirm ? (
                    <button
                      onClick={() => setCancelConfirm(true)}
                      style={{
                        width: '100%',
                        padding: '10px 0',
                        borderRadius: 10,
                        backgroundColor: 'transparent',
                        color: '#EF4444',
                        border: '1px solid #FECACA',
                        cursor: 'pointer',
                        fontSize: 14,
                        fontWeight: 600,
                      }}
                    >
                      Annuler la commande
                    </button>
                  ) : (
                    <div
                      className="rounded-xl p-3 flex flex-col gap-2"
                      style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA' }}
                    >
                      <span style={{ fontSize: 13, color: '#374151', fontWeight: 600, textAlign: 'center' }}>
                        Etes-vous sur de vouloir annuler ?
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={handleCancel}
                          disabled={actionLoading}
                          style={{
                            flex: 1,
                            padding: '8px 0',
                            borderRadius: 8,
                            backgroundColor: '#EF4444',
                            color: '#fff',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: 13,
                            fontWeight: 700,
                          }}
                        >
                          Oui, annuler
                        </button>
                        <button
                          onClick={() => setCancelConfirm(false)}
                          style={{
                            flex: 1,
                            padding: '8px 0',
                            borderRadius: 8,
                            backgroundColor: '#E5E7EB',
                            color: '#374151',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: 13,
                            fontWeight: 600,
                          }}
                        >
                          Non
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* ── Paiement ── */}
            <div
              className="rounded-xl p-4"
              style={{ backgroundColor: 'var(--card, #fff)', border: '1px solid #E5E7EB' }}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="material-icons-outlined" style={{ fontSize: 20, color: 'var(--accent)' }}>
                  payments
                </span>
                <span style={{ fontWeight: 700, fontSize: 16, color: '#111827' }}>Paiement</span>
              </div>

              {/* Payment method */}
              <div className="flex items-center gap-2 mb-2">
                {order.payment_method === 'cash' && (
                  <>
                    <span className="material-icons-outlined" style={{ fontSize: 18, color: '#6B7280' }}>
                      payments
                    </span>
                    <span style={{ fontSize: 14, color: '#374151' }}>Especes</span>
                  </>
                )}
                {order.payment_method === 'card' && (
                  <>
                    <span className="material-icons-outlined" style={{ fontSize: 18, color: '#6B7280' }}>
                      credit_card
                    </span>
                    <span style={{ fontSize: 14, color: '#374151' }}>Carte bancaire</span>
                  </>
                )}
                {!order.payment_method && (
                  <span style={{ fontSize: 14, color: '#9CA3AF' }}>Non defini</span>
                )}
              </div>

              {/* Payment status */}
              <div className="flex items-center gap-2 mb-4">
                {order.status === 'paid' ? (
                  <>
                    <span className="material-icons-outlined" style={{ fontSize: 18, color: '#10B981' }}>
                      check_circle
                    </span>
                    <span style={{ fontSize: 14, color: '#10B981', fontWeight: 600 }}>Paye</span>
                  </>
                ) : order.status === 'cancelled' ? (
                  <>
                    <span className="material-icons-outlined" style={{ fontSize: 18, color: '#EF4444' }}>
                      cancel
                    </span>
                    <span style={{ fontSize: 14, color: '#EF4444', fontWeight: 600 }}>Annule</span>
                  </>
                ) : (
                  <>
                    <span className="material-icons-outlined" style={{ fontSize: 18, color: '#D97706' }}>
                      warning
                    </span>
                    <span style={{ fontSize: 14, color: '#D97706', fontWeight: 600 }}>En attente</span>
                  </>
                )}
              </div>

              {/* Total */}
              <div
                className="flex justify-between items-center pt-3"
                style={{ borderTop: '1px solid #E5E7EB' }}
              >
                <span style={{ fontSize: 14, color: '#6B7280' }}>Total</span>
                <span style={{ fontSize: 28, fontWeight: 700, color: '#111827' }}>
                  {parseFloat(order.total_amount).toFixed(2)} MAD
                </span>
              </div>

              {/* Print ticket */}
              <div className="mt-3">
                {isPrinted ? (
                  <button
                    onClick={handlePrint}
                    className="flex items-center justify-center gap-2 w-full py-2 rounded-lg"
                    style={{
                      border: '1px solid #D1D5DB',
                      backgroundColor: 'transparent',
                      color: '#6B7280',
                      cursor: 'pointer',
                      fontSize: 13,
                    }}
                  >
                    <span className="material-icons-outlined" style={{ fontSize: 16 }}>print</span>
                    <span>Imprime — Reimprimer</span>
                  </button>
                ) : (
                  <button
                    onClick={handlePrint}
                    className="flex items-center justify-center gap-2 w-full py-2 rounded-lg"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: '#fff',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    <span className="material-icons-outlined" style={{ fontSize: 16 }}>print</span>
                    <span>Imprimer le ticket</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <BottomNav slug={slug} active="dashboard" />

      {/* Keyframe for pulse animation */}
      <style>{`
        @keyframes ping {
          75%, 100% { transform: scale(1.5); opacity: 0; }
        }
      `}</style>
    </div>
  )
}
