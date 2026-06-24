'use client'

import { useParams } from 'next/navigation'
import useSWR from 'swr'
import { fetchRestaurant } from '@/lib/api'
import { TopBar } from '@/components/TopBar/TopBar'
import { BottomNav } from '@/components/BottomNav/BottomNav'
import { useCounterStore } from '@/store/counterStore'
import { playOrderSoundForType } from '@/lib/audio'
import type { Restaurant } from '@/types'

export default function SettingsPage() {
  const params = useParams()
  const slug = params.slug as string

  const { data: restaurant } = useSWR<Restaurant>(
    slug ? `restaurant:${slug}` : null,
    () => fetchRestaurant(slug)
  )

  const {
    isMuted,
    toggleMute,
    soundType,
    setSoundType,
    autoPrint,
    setAutoPrint,
  } = useCounterStore()

  const cardStyle: React.CSSProperties = {
    backgroundColor: '#fff',
    borderRadius: 16,
    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
    padding: 20,
    marginBottom: 16,
  }

  const sectionHeaderStyle: React.CSSProperties = {
    fontSize: 13,
    fontWeight: 600,
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: 16,
  }

  const toggleButtonStyle = (active: boolean): React.CSSProperties => ({
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: active ? 'var(--accent)' : '#E5E7EB',
    position: 'relative',
    border: 'none',
    cursor: 'pointer',
    transition: 'background-color 200ms ease',
    flexShrink: 0,
  })

  const toggleKnobStyle = (active: boolean): React.CSSProperties => ({
    position: 'absolute',
    top: 3,
    left: active ? 23 : 3,
    width: 22,
    height: 22,
    borderRadius: '50%',
    backgroundColor: '#fff',
    boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
    transition: 'left 200ms ease',
  })

  return (
    <div className="flex flex-col h-screen bg-background">
      <TopBar restaurant={restaurant ?? { id: '', name: '', slug, logo_url: null, description: null, currency: 'MAD', timezone: 'Africa/Casablanca', is_active: true }} isConnected={true} />

      <div className="flex-1 overflow-y-auto p-4 pb-20 max-w-2xl mx-auto w-full">

        {/* Page header */}
        <div className="flex items-center gap-3 mb-6">
          <span className="material-icons-outlined" style={{ fontSize: 24, color: 'var(--accent)' }}>settings</span>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: '#111827' }}>Paramètres</h1>
        </div>

        {/* Section 1: Notifications sonores */}
        <div style={cardStyle}>
          <div style={sectionHeaderStyle}>Notifications sonores</div>

          {/* Mute toggle row */}
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              <span
                className="material-icons-outlined"
                style={{ color: isMuted ? '#9CA3AF' : 'var(--accent)', fontSize: 22 }}
              >
                {isMuted ? 'notifications_off' : 'notifications_active'}
              </span>
              <div>
                <div style={{ fontSize: 15, fontWeight: 500 }}>Notifications sonores</div>
                <div style={{ fontSize: 12, color: '#6B7280' }}>
                  {isMuted ? 'Son desactive' : 'Son active'}
                </div>
              </div>
            </div>
            <button onClick={toggleMute} style={toggleButtonStyle(!isMuted)}>
              <div style={toggleKnobStyle(!isMuted)} />
            </button>
          </div>

          {/* Sound type selector — only visible when not muted */}
          {!isMuted && (
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 10 }}>
                Son de nouvelle commande
              </div>
              <div className="flex" style={{ gap: 12 }}>
                {(['bell', 'chime', 'beep'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => {
                      setSoundType(type)
                      playOrderSoundForType(type)
                    }}
                    style={{
                      flex: 1,
                      border: `2px solid ${soundType === type ? 'var(--accent)' : '#E5E7EB'}`,
                      borderRadius: 12,
                      padding: '12px 8px',
                      backgroundColor: soundType === type ? '#EFF6FF' : '#fff',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <span
                      className="material-icons-outlined"
                      style={{ color: soundType === type ? 'var(--accent)' : '#9CA3AF', fontSize: 20 }}
                    >
                      {type === 'bell' ? 'notifications_active' : type === 'chime' ? 'music_note' : 'campaign'}
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 500,
                        color: soundType === type ? 'var(--accent)' : '#6B7280',
                      }}
                    >
                      {type === 'bell' ? 'Cloche' : type === 'chime' ? 'Carillon' : 'Signal'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Section 2: Impression */}
        <div style={cardStyle}>
          <div style={sectionHeaderStyle}>Impression</div>

          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              <span className="material-icons-outlined" style={{ color: autoPrint ? 'var(--accent)' : '#9CA3AF', fontSize: 22 }}>
                print
              </span>
              <div>
                <div style={{ fontSize: 15, fontWeight: 500 }}>Impression automatique</div>
                <div style={{ fontSize: 12, color: '#6B7280' }}>
                  Imprimer automatiquement chaque nouvelle commande
                </div>
              </div>
            </div>
            <button onClick={() => setAutoPrint(!autoPrint)} style={toggleButtonStyle(autoPrint)}>
              <div style={toggleKnobStyle(autoPrint)} />
            </button>
          </div>
        </div>

        {/* Section 3: Langue */}
        <div style={cardStyle}>
          <div style={sectionHeaderStyle}>Langue</div>

          <div className="flex items-center gap-3 py-2">
            <span className="material-icons-outlined" style={{ fontSize: 20, color: '#6B7280' }}>language</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 500 }}>Langue</div>
            </div>
            <div style={{
              backgroundColor: 'var(--accent)',
              color: '#fff',
              borderRadius: 8,
              padding: '4px 12px',
              fontSize: 13,
              fontWeight: 500,
            }}>
              Francais
            </div>
          </div>
          <p style={{ fontSize: 12, color: '#9CA3AF', marginTop: 4, marginLeft: 36 }}>
            Arabe et Anglais disponibles prochainement
          </p>
        </div>

        {/* Section 4: A propos */}
        <div style={cardStyle}>
          <div style={sectionHeaderStyle}>A propos</div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="flex items-center gap-3">
              <span className="material-icons-outlined" style={{ fontSize: 20, color: '#6B7280' }}>info</span>
              <div>
                <div style={{ fontSize: 14, color: '#6B7280' }}>Application</div>
                <div style={{ fontSize: 15, fontWeight: 500 }}>RestoApp Comptoir v1.0</div>
              </div>
            </div>

            {restaurant && (
              <div className="flex items-center gap-3">
                <span className="material-icons-outlined" style={{ fontSize: 20, color: '#6B7280' }}>store</span>
                <div>
                  <div style={{ fontSize: 14, color: '#6B7280' }}>Restaurant</div>
                  <div style={{ fontSize: 15, fontWeight: 500 }}>{restaurant.name}</div>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3">
              <span className="material-icons-outlined" style={{ fontSize: 20, color: '#10B981' }}>wifi</span>
              <div>
                <div style={{ fontSize: 14, color: '#6B7280' }}>Connexion</div>
                <div style={{ fontSize: 15, fontWeight: 500, color: '#10B981' }}>Connecte</div>
              </div>
            </div>
          </div>
        </div>

      </div>

      <BottomNav slug={slug} active="settings" />
    </div>
  )
}
