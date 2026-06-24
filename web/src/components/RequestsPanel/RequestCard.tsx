'use client'

import { useState, useCallback } from 'react'
import { updateRequestStatus } from '@/lib/api'
import type { Request, RequestType } from '@/types'

const TYPE_ICONS: Record<RequestType, string> = {
  water:      'water_drop',
  bread:      'bakery_dining',
  napkins:    'dry_cleaning',
  bill:       'receipt',
  kids_chair: 'child_care',
  condiments: 'restaurant',
  other:      'more_horiz',
}

const TYPE_LABELS: Record<RequestType, string> = {
  water:      'Eau',
  bread:      'Pain',
  napkins:    'Serviettes',
  bill:       'Addition',
  kids_chair: 'Chaise enfant',
  condiments: 'Condiments',
  other:      'Autre',
}

function timeAgo(iso: string): string {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  return mins < 1 ? "A l'instant" : `${mins} min`
}

interface Props {
  request: Request
  onUpdated: () => void
}

export function RequestCard({ request, onUpdated }: Props) {
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const label =
    request.type === 'other'
      ? (request.custom_message ?? 'Autre')
      : TYPE_LABELS[request.type]

  const handleDone = useCallback(async () => {
    if (loading || done) return
    setDone(true)
    setLoading(true)
    try {
      await updateRequestStatus(request.id, 'fulfilled')
      setTimeout(() => onUpdated(), 200)
    } catch {
      setDone(false)
      setLoading(false)
    }
  }, [loading, done, request.id, onUpdated])

  return (
    <div
      style={{
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: '10px 12px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.07)',
        border: '1px solid #F3F4F6',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        opacity: done ? 0 : 1,
        transition: 'opacity 200ms ease',
      }}
    >
      {/* Table circle 32px */}
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: '50%',
          backgroundColor: 'var(--accent)',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 800,
          fontSize: 12,
          flexShrink: 0,
        }}
      >
        {request.table.table_number}
      </div>

      {/* Center */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span
            className="material-icons-outlined"
            style={{ fontSize: 20, color: 'var(--accent)', flexShrink: 0 }}
          >
            {TYPE_ICONS[request.type]}
          </span>
          <span
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: '#111827',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {label}
          </span>
        </div>
        <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 2 }}>
          {timeAgo(request.created_at)}
        </div>
      </div>

      {/* Done button 44px round */}
      <button
        onClick={handleDone}
        disabled={loading || done}
        aria-label="Marquer comme traite"
        style={{
          width: 44,
          height: 44,
          borderRadius: '50%',
          border: 'none',
          backgroundColor: done ? '#D1FAE5' : '#10B981',
          color: '#fff',
          cursor: done ? 'default' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          transition: 'background-color 0.15s',
        }}
      >
        <span className="material-icons-outlined" style={{ fontSize: 22 }}>
          check_circle
        </span>
      </button>
    </div>
  )
}
