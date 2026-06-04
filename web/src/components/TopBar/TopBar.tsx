'use client'

import { useState, useEffect } from 'react'
import { useCounterStore } from '@/store/counterStore'
import type { Restaurant } from '@/types'

interface Props {
  restaurant: Restaurant
  isConnected: boolean
}

export function TopBar({ restaurant, isConnected }: Props) {
  const { isMuted, lang, toggleMute, setLang } = useCounterStore()
  const [time, setTime] = useState('')

  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString('fr-MA', { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <>
      {!isConnected && (
        <div className="bg-red-600 text-white text-center text-sm font-bold py-1 animate-pulse">
          CONNEXION PERDUE — Vérification en cours...
        </div>
      )}
      <header className="flex items-center justify-between px-4 py-2 bg-surface border-b border-slate-700 h-12">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-500'}`} />
          <span className="font-bold text-accent text-lg tracking-wide">{restaurant.name}</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-slate-400 text-sm font-mono">{time}</span>

          <button
            onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
            className="text-xs font-bold px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 min-w-[36px] min-h-[36px]"
            aria-label="Toggle language"
          >
            {lang.toUpperCase()}
          </button>

          <button
            onClick={toggleMute}
            className="text-xs font-bold px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 min-w-[36px] min-h-[36px]"
            aria-label={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? '🔇' : '🔔'}
          </button>
        </div>
      </header>
    </>
  )
}
