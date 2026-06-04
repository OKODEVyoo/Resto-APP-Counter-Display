# Counter Display — Architecture

## Overview

Two deliverables in one repo:

1. **`/web`** — Next.js 14 web app, serves the counter UI at `/{slug}`
2. **`/android`** — Kotlin Android WebView wrapper (`com.restoapp.counter`)

Backend: existing Next.js API at `http://localhost:3000` (dev). No auth today — Supabase auth planned.

## Web App

**Stack:** Next.js 14 App Router, TypeScript, Tailwind CSS 3, SWR 2, Zustand 4, Vitest

**Route:** `/[slug]` — server component fetches restaurant by slug (SSR), passes it to `CounterDisplay` client component.

**Data flow:**
1. `page.tsx` (server) calls `GET /api/restaurants/:slug` — gets id, name, logo_url, currency
2. `useCounterData(restaurantId)` runs 4 SWR pollers: orders + requests every 5 s, analytics + tables every 30 s
3. `useNotifications(orders, requests)` diffs against Zustand `seenOrderIds`/`seenRequestIds`, fires Web Audio API sounds
4. Zustand store persists `isMuted` and `lang` to localStorage via zustand/persist

**3-column layout (1340×800 landscape target):**
- Column 1 (~45%): `OrderQueue` — order cards with status advancement, expand, print
- Column 2 (~25%): `RequestsPanel` — request cards with acknowledge/done
- Column 3 (~30%): `StatsPanel` — live stats, table grid, clock

**Theme:** Dark (`#0F172A` bg, `#1E293B` card), blue accent (`#3B82F6`).

## Android Wrapper

**Stack:** Kotlin, minSdk 26, targetSdk 34, single Activity

**Activities:**
- `SetupActivity` — first-launch form for slug + backend URL (SharedPreferences)
- `MainActivity` — fullscreen immersive WebView, kiosk back-button lock, FLAG_KEEP_SCREEN_ON

**AndroidBridge (`@JavascriptInterface`):**
- `keepScreenOn(Boolean)` — toggles FLAG_KEEP_SCREEN_ON
- `vibrate(Int)` — device vibration on new order
- `getDeviceInfo()` — JSON: model, androidVersion, batteryLevel
- `printTicket(String)` — placeholder for ESC/POS Bluetooth (currently logs)

**Boot:** `BootReceiver` listens for BOOT_COMPLETED, launches MainActivity if slug configured.

## Environment

| Variable | Used by | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_API_BASE_URL` | web | Backend base URL (e.g. `http://192.168.1.10:3000`) |

## Running Locally

```bash
# Start backend (in ~/Desktop/Resto_APP)
npm run dev

# Start counter display (port 3001 to avoid conflict)
cd web && npm run dev -- --port 3001
# Open http://localhost:3001/la-sqala

# Run tests
cd web && npm test

# Build Android APK (requires Android SDK)
cd android && ./gradlew assembleDebug
```
