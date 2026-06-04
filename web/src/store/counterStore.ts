import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

interface CounterState {
  seenOrderIds: Set<string>
  seenRequestIds: Set<string>
  isMuted: boolean
  lang: 'fr' | 'en'
  printedOrderIds: Set<string>
  markOrdersSeen: (ids: string[]) => void
  markRequestsSeen: (ids: string[]) => void
  toggleMute: () => void
  setLang: (lang: 'fr' | 'en') => void
  markPrinted: (orderId: string) => void
}

export const useCounterStore = create<CounterState>()(
  persist(
    (set) => ({
      seenOrderIds: new Set<string>(),
      seenRequestIds: new Set<string>(),
      isMuted: false,
      lang: 'fr' as const,
      printedOrderIds: new Set<string>(),
      markOrdersSeen: (ids) =>
        set((s) => ({ seenOrderIds: new Set([...s.seenOrderIds, ...ids]) })),
      markRequestsSeen: (ids) =>
        set((s) => ({ seenRequestIds: new Set([...s.seenRequestIds, ...ids]) })),
      toggleMute: () => set((s) => ({ isMuted: !s.isMuted })),
      setLang: (lang) => set({ lang }),
      markPrinted: (orderId) =>
        set((s) => ({ printedOrderIds: new Set([...s.printedOrderIds, orderId]) })),
    }),
    {
      name: 'counter-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ isMuted: s.isMuted, lang: s.lang }),
    }
  )
)
