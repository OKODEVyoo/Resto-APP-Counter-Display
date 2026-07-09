'use client'
import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { setToken } from '@/lib/auth'

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? ''
const MAX_PIN = 6

export default function LoginPage() {
  const params = useParams()
  const slug = params.slug as string
  const router = useRouter()

  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(false)
  const [shake, setShake] = useState(false)
  const [restaurantName, setRestaurantName] = useState('')
  const [restaurantId, setRestaurantId] = useState('')
  const [failedAttempts, setFailedAttempts] = useState(0)
  const [locked, setLocked] = useState(false)

  useEffect(() => {
    fetch(`${BASE_URL}/api/restaurants/${slug}`)
      .then(r => r.json())
      .then(j => {
        if (j.data) {
          setRestaurantName(j.data.name)
          setRestaurantId(j.data.id)
        }
      })
      .catch(() => {})
  }, [slug])

  const appendDigit = useCallback((d: string) => {
    if (locked) return
    setPin(prev => prev.length < MAX_PIN ? prev + d : prev)
    setError(false)
  }, [locked])

  const backspace = useCallback(() => {
    if (locked) return
    setPin(prev => prev.slice(0, -1))
    setError(false)
  }, [locked])

  const submit = useCallback(async () => {
    if (locked || !pin || !restaurantId || loading) return
    setLoading(true)
    try {
      const res = await fetch(`${BASE_URL}/api/auth/counter/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ restaurant_id: restaurantId, pin }),
      })
      const json = await res.json()
      if (json.data?.token) {
        setToken(slug, json.data.token)
        // Check for AndroidBridge biometric enrollment
        if (typeof window !== 'undefined' && (window as any).AndroidBridge?.isBiometricAvailable?.()) {
          const enroll = window.confirm('Activer l\'empreinte digitale pour les prochaines connexions ?')
          if (enroll) {
            (window as any).AndroidBridge?.saveTokenBiometric?.(json.data.token)
          }
        }
        router.push(`/${slug}`)
      } else {
        setPin('')
        setFailedAttempts(prev => {
          const next = prev + 1
          if (next >= 5) {
            setLocked(true)
          } else {
            setError(true)
            setShake(true)
            setTimeout(() => setShake(false), 600)
          }
          return next
        })
      }
    } catch {
      setPin('')
      setFailedAttempts(prev => {
        const next = prev + 1
        if (next >= 5) {
          setLocked(true)
        } else {
          setError(true)
          setShake(true)
          setTimeout(() => setShake(false), 600)
        }
        return next
      })
    } finally {
      setLoading(false)
    }
  }, [pin, restaurantId, loading, slug, router, locked])

  const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '⌫']

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      {/* Restaurant name */}
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900">{restaurantName || slug}</h1>
        <p className="text-gray-500 text-sm mt-1">Accès comptoir</p>
      </div>

      {locked ? (
        <p className="text-red-600 text-lg font-semibold mb-8 text-center max-w-xs">
          Contactez votre administrateur
        </p>
      ) : (
        <>
          {/* PIN dots */}
          <div className={`flex gap-4 mb-8 ${shake ? 'animate-shake' : ''}`}>
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className={`w-4 h-4 rounded-full border-2 transition-all ${
                  i < pin.length
                    ? error ? 'bg-red-500 border-red-500' : 'bg-gray-900 border-gray-900'
                    : 'border-gray-400'
                }`}
              />
            ))}
          </div>

          {error && (
            <p className="text-red-500 text-sm mb-4 font-medium">Code incorrect</p>
          )}

          {/* Numeric keypad */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            {KEYS.map((key) => (
              <button
                key={key}
                onClick={() => {
                  if (key === '⌫') backspace()
                  else if (key === '*') { /* placeholder — no action */ }
                  else appendDigit(key)
                }}
                className={`w-20 h-20 rounded-xl text-2xl font-medium transition-colors ${
                  key === '*'
                    ? 'bg-transparent cursor-default'
                    : 'bg-white shadow-sm border border-gray-200 text-gray-800 hover:bg-gray-100 active:bg-gray-200'
                }`}
                disabled={key === '*'}
              >
                {key === '⌫' ? '←' : key}
              </button>
            ))}
          </div>

          {/* Accéder button */}
          <button
            onClick={submit}
            disabled={pin.length < 4 || loading}
            className="w-full max-w-xs py-4 bg-gray-900 text-white text-lg font-medium rounded-xl disabled:opacity-50 hover:bg-gray-800 transition-colors"
          >
            {loading ? 'Vérification...' : 'Accéder'}
          </button>
        </>
      )}
    </div>
  )
}
