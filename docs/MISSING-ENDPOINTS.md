# Missing / Future Backend Endpoints

Features not yet available. Add these in a future sprint.

## 1. Restaurant settings not exposed publicly

**Endpoint:** `GET /api/restaurants/:slug`
**Problem:** Response omits the `settings` JSON blob (explicit `select` excludes it).
**Why:** Counter display needs `settings.accent_color` for per-restaurant branding.
**Fix:** Add `settings: true` to the select in `src/app/api/restaurants/[slug]/route.ts`.
**Current workaround:** Fixed accent `#3B82F6` (blue-500) for all restaurants.

## 2. No delta polling on orders

**Endpoint:** `GET /api/admin/orders`
**Problem:** No `since=ISO_TIMESTAMP` param — every poll returns full active list.
**Fix:** Add `since` query param for delta polling.
**Current workaround:** Full list every 5 s.

## 3. No real-time push (WebSocket / SSE)

**Problem:** No push endpoint. Must poll.
**Fix:** Add `GET /api/admin/stream?restaurant_id=X` as SSE endpoint.
**Current workaround:** SWR at 5 s.

## 4. No authentication on admin endpoints

**Problem:** All `/api/admin/*` accept any request.
**Fix:** Supabase JWT middleware on `/api/admin/*` routes (already planned).
**Current workaround:** Network isolation.

## 5. ESC/POS printer integration

**Problem:** `AndroidBridge.printTicket()` only logs — no Bluetooth ESC/POS.
**Fix:** Implement Bluetooth RFCOMM socket in `AndroidBridge.kt` for Epson TM-T20.
**Current workaround:** `window.print()` browser dialog.
