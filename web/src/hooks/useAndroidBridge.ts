'use client'

interface AndroidBridgeInterface {
  printTicket(ticketText: string): void
  keepScreenOn(enabled: boolean): void
  vibrate(ms: number): void
  getDeviceInfo(): string
}

declare global {
  interface Window {
    AndroidBridge?: AndroidBridgeInterface
  }
}

export function useAndroidBridge() {
  const bridge = typeof window !== 'undefined' ? window.AndroidBridge : undefined

  return {
    isNative: !!bridge,

    keepScreenOn: (enabled: boolean) => {
      if (bridge) {
        bridge.keepScreenOn(enabled)
      } else if (enabled && typeof navigator !== 'undefined' && 'wakeLock' in navigator) {
        navigator.wakeLock.request('screen').catch(() => {})
      }
    },

    vibrate: (ms: number) => {
      if (bridge) {
        bridge.vibrate(ms)
      } else if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(ms)
      }
    },

    getDeviceInfo: (): Record<string, unknown> => {
      if (bridge) {
        try { return JSON.parse(bridge.getDeviceInfo()) } catch { return {} }
      }
      return { model: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown', androidVersion: null, batteryLevel: null }
    },

    printTicket: (ticketText: string) => {
      if (bridge) bridge.printTicket(ticketText)
    },
  }
}
