'use client'

import { RequestCard } from './RequestCard'
import type { Request } from '@/types'

interface Props {
  requests: Request[]
  onRequestUpdated: () => void
}

export function RequestsPanel({ requests, onRequestUpdated }: Props) {
  const pending = requests.filter((r) => r.status === 'pending')
  const sorted = [
    ...requests.filter((r) => r.status !== 'fulfilled'),
    ...requests.filter((r) => r.status === 'fulfilled'),
  ]

  return (
    <div className="flex flex-col h-full border-l border-r border-slate-700">
      <div className="px-3 pt-3 pb-2 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <h2 className="font-bold text-base text-white">Demandes</h2>
          {pending.length > 0 && (
            <span className="bg-amber-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {pending.length}
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {sorted.length === 0 ? (
          <p className="text-slate-500 text-sm text-center mt-8">Aucune demande</p>
        ) : (
          sorted.map((req) => (
            <RequestCard key={req.id} request={req} onUpdated={onRequestUpdated} />
          ))
        )}
      </div>
    </div>
  )
}
