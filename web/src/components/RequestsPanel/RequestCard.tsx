'use client'

import { useState, useCallback } from 'react'
import { RequestStatusBadge } from '@/components/ui/Badge'
import { updateRequestStatus } from '@/lib/api'
import type { Request, RequestType } from '@/types'

const TYPE_ICONS: Record<RequestType, string> = {
  water:      '💧',
  bread:      '🍞',
  napkins:    '🧻',
  bill:       '💳',
  kids_chair: '🪑',
  condiments: '🧂',
  other:      '💬',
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
  return mins < 1 ? "À l'instant" : `${mins} min`
}

interface Props {
  request: Request
  onUpdated: () => void
}

export function RequestCard({ request, onUpdated }: Props) {
  const [loading, setLoading] = useState(false)
  const isFulfilled = request.status === 'fulfilled'

  const handleAction = useCallback(async (status: 'acknowledged' | 'fulfilled') => {
    if (loading) return
    setLoading(true)
    try {
      await updateRequestStatus(request.id, status)
      onUpdated()
    } finally {
      setLoading(false)
    }
  }, [loading, request.id, onUpdated])

  return (
    <div className={`bg-surface rounded-lg p-3 border border-slate-700 ${isFulfilled ? 'opacity-40' : ''}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">{TYPE_ICONS[request.type]}</span>
          <div>
            <p className="font-semibold text-sm text-white">
              T{request.table.table_number} — {TYPE_LABELS[request.type]}
            </p>
            <p className="text-xs text-slate-400">{timeAgo(request.created_at)}</p>
          </div>
        </div>
        <RequestStatusBadge status={request.status} />
      </div>

      {request.custom_message && (
        <p className="text-xs text-slate-300 mt-1 ml-8 italic">{request.custom_message}</p>
      )}

      {!isFulfilled && (
        <div className="flex gap-2 mt-2">
          {request.status === 'pending' && (
            <button
              disabled={loading}
              onClick={() => handleAction('acknowledged')}
              className="flex-1 text-xs font-semibold py-1.5 rounded bg-slate-600 hover:bg-slate-500 text-white disabled:opacity-50 min-h-[36px]"
            >
              Pris en compte
            </button>
          )}
          <button
            disabled={loading}
            onClick={() => handleAction('fulfilled')}
            className="flex-1 text-xs font-semibold py-1.5 rounded bg-green-700 hover:bg-green-600 text-white disabled:opacity-50 min-h-[36px]"
          >
            Fait ✓
          </button>
        </div>
      )}
    </div>
  )
}
