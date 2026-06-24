'use client'

import { RequestCard } from './RequestCard'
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
  requests: Request[]
  onRequestUpdated: () => void
}

export function RequestsPanel({ requests, onRequestUpdated }: Props) {
  const activeRequests = requests.filter(
    (r) => r.status === 'pending' || r.status === 'acknowledged'
  )
  const pendingCount = requests.filter((r) => r.status === 'pending').length

  // Last 5 requests for activity feed (any status)
  const recentActivity = [...requests]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5)

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Section 1: Demandes */}
      <div
        style={{
          padding: '14px 14px 10px',
          borderBottom: '1px solid #F3F4F6',
          flexShrink: 0,
          backgroundColor: '#fff',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontWeight: 700, fontSize: 15, color: '#111827' }}>Demandes</span>
          {pendingCount > 0 && (
            <span
              style={{
                backgroundColor: '#FEF3C7',
                color: '#D97706',
                fontSize: 11,
                fontWeight: 700,
                padding: '1px 7px',
                borderRadius: 9999,
              }}
            >
              {pendingCount}
            </span>
          )}
        </div>
      </div>

      {/* Active requests list */}
      <div
        style={{
          overflowY: 'auto',
          padding: 10,
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          backgroundColor: '#F9FAFB',
          maxHeight: '45%',
          flexShrink: 0,
        }}
      >
        {activeRequests.length === 0 ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px 0',
              gap: 6,
              textAlign: 'center',
            }}
          >
            <span className="material-icons-outlined" style={{ fontSize: 28, color: '#10B981' }}>
              check_circle
            </span>
            <p style={{ color: '#10B981', fontSize: 12, fontWeight: 600, margin: 0 }}>
              Aucune demande en cours
            </p>
          </div>
        ) : (
          activeRequests.map((req) => (
            <RequestCard key={req.id} request={req} onUpdated={onRequestUpdated} />
          ))
        )}
      </div>

      {/* Section 2: Activite recente */}
      <div
        style={{
          padding: '12px 14px 8px',
          borderTop: '1px solid #F3F4F6',
          borderBottom: '1px solid #F3F4F6',
          flexShrink: 0,
          backgroundColor: '#fff',
        }}
      >
        <span style={{ fontWeight: 700, fontSize: 15, color: '#111827' }}>Activite recente</span>
      </div>

      {/* Activity feed */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '8px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: 0,
          backgroundColor: '#F9FAFB',
        }}
      >
        {recentActivity.length === 0 ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
            }}
          >
            <p style={{ color: '#D1D5DB', fontSize: 12, margin: 0 }}>
              Aucune activite recente
            </p>
          </div>
        ) : (
          recentActivity.map((req, idx) => {
            const label =
              req.type === 'other'
                ? (req.custom_message ?? 'Autre')
                : TYPE_LABELS[req.type as RequestType]
            const icon = TYPE_ICONS[req.type as RequestType] ?? 'more_horiz'
            const isLast = idx === recentActivity.length - 1

            return (
              <div
                key={req.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                  paddingBottom: isLast ? 0 : 10,
                  position: 'relative',
                }}
              >
                {/* Timeline line */}
                {!isLast && (
                  <div
                    style={{
                      position: 'absolute',
                      left: 11,
                      top: 24,
                      bottom: 0,
                      width: 1,
                      backgroundColor: '#E5E7EB',
                    }}
                  />
                )}

                {/* Bullet circle with icon */}
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    backgroundColor:
                      req.status === 'fulfilled' ? '#D1FAE5' : 'var(--accent-light, #DBEAFE)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    zIndex: 1,
                  }}
                >
                  <span
                    className="material-icons-outlined"
                    style={{
                      fontSize: 14,
                      color:
                        req.status === 'fulfilled' ? '#10B981' : 'var(--accent, #3B82F6)',
                    }}
                  >
                    {icon}
                  </span>
                </div>

                {/* Text */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 12,
                      color: '#374151',
                      fontWeight: 500,
                      lineHeight: 1.3,
                    }}
                  >
                    Table {req.table.table_number} — {label}
                  </div>
                  <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 1 }}>
                    {timeAgo(req.created_at)}
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
