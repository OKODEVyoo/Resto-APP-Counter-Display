'use client'

import { useEffect, useState } from 'react'
import { useCounterStore } from '@/store/counterStore'
import type { Restaurant } from '@/types'

interface Props {
  restaurant: Restaurant
  isConnected: boolean
}

export function TopBar({ restaurant, isConnected }: Props) {
  const { isMuted, toggleMute } = useCounterStore()
  const [time, setTime] = useState('')

  useEffect(() => {
    function tick() {
      const now = new Date()
      const hh = String(now.getHours()).padStart(2, '0')
      const mm = String(now.getMinutes()).padStart(2, '0')
      setTime(`${hh}:${mm}`)
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <header
      className="flex items-center justify-between shrink-0"
      style={{
        height: '52px',
        paddingLeft: '16px',
        paddingRight: '16px',
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #E5E7EB',
      }}
    >
      {/* Left: logo + name */}
      <div className="flex items-center gap-2.5">
        {restaurant.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={restaurant.logo_url}
            alt=""
            style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
          />
        ) : (
          <span
            className="material-icons-outlined"
            style={{ fontSize: 28, color: 'var(--accent)', flexShrink: 0 }}
          >
            storefront
          </span>
        )}
        <span style={{ fontWeight: 500, fontSize: 16, color: '#111827' }}>
          {restaurant.name}
        </span>
      </div>

      {/* Right: connection status + sound toggle + clock */}
      <div className="flex items-center" style={{ gap: 12 }}>
        {/* Connection status */}
        <div className="flex items-center" style={{ gap: 4 }}>
          {isConnected ? (
            <>
              <span className="material-icons-outlined" style={{ color: '#10B981', fontSize: 18 }}>wifi</span>
              <span style={{ color: '#10B981', fontSize: 12 }}>Connecte</span>
            </>
          ) : (
            <>
              <span className="material-icons-outlined" style={{ color: '#EF4444', fontSize: 18 }}>wifi_off</span>
              <span style={{ color: '#EF4444', fontSize: 12, fontWeight: 600 }}>HORS LIGNE</span>
            </>
          )}
        </div>

        {/* Sound toggle */}
        <button
          onClick={toggleMute}
          aria-label={isMuted ? 'Activer les notifications' : 'Couper les notifications'}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 4,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {isMuted ? (
            <span className="material-icons-outlined" style={{ fontSize: 20, color: '#9CA3AF' }}>
              notifications_off
            </span>
          ) : (
            <span className="material-icons-outlined" style={{ fontSize: 20, color: 'var(--accent)' }}>
              notifications_active
            </span>
          )}
        </button>

        {/* Live clock */}
        <div className="flex items-center" style={{ gap: 4 }}>
          <span className="material-icons-outlined" style={{ fontSize: 16, color: '#6B7280' }}>schedule</span>
          <span style={{ fontSize: 13, color: '#6B7280', fontVariantNumeric: 'tabular-nums' }}>
            {time}
          </span>
        </div>
      </div>
    </header>
  )
}
