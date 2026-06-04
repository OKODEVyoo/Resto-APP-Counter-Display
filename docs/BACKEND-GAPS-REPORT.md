# Backend Gaps Report — Counter Display

**Generated:** 2026-06-04
**Backend:** `~/Desktop/Resto_APP` (Next.js 14, Prisma + PostgreSQL, port 3000)
**Counter Display:** `~/Desktop/Resto_APP_Counter_Display/web`
**Test method:** Backend started with `npm run dev`, all endpoints hit with `curl`, responses verified against TypeScript types in `web/src/types.ts`

---

## 1. Every API Endpoint the Counter Display Calls

| # | Method | Path | Called from | Polling interval |
|---|--------|------|-------------|-----------------|
| 1 | GET | `/api/restaurants/{slug}` | `web/src/lib/api.ts:23-24` | On mount (slug lookup) |
| 2 | GET | `/api/admin/orders?restaurant_id={id}&status=active` | `web/src/lib/api.ts:26-27` | Every **5 seconds** |
| 3 | GET | `/api/admin/requests?restaurant_id={id}` | `web/src/lib/api.ts:29-30` | Every **5 seconds** |
| 4 | GET | `/api/admin/analytics?restaurant_id={id}` | `web/src/lib/api.ts:32-33` | Every **30 seconds** |
| 5 | GET | `/api/admin/tables?restaurant_id={id}` | `web/src/lib/api.ts:35-36` | Every **30 seconds** |
| 6 | PATCH | `/api/admin/orders/{id}` | `web/src/lib/api.ts:38-39` | On user action |
| 7 | PATCH | `/api/admin/requests/{id}` | `web/src/lib/api.ts:41-42` | On user action |

All calls are made via SWR in `web/src/hooks/useCounterData.ts`. The counter polls — there is no WebSocket or SSE.

---

## 2. Working Endpoints

All 7 endpoints exist and return the correct response envelope `{ data: T | null, error: string | null }`.

### ✅ GET `/api/restaurants/{slug}`
**Handler:** `src/app/api/restaurants/[slug]/route.ts`
**Test:**
```bash
curl http://localhost:3000/api/restaurants/test-bistro
```
```json
{
  "data": {
    "id": "f6e49605-dea5-4ef8-a6ea-7802722c3b39",
    "name": "Test Bistro",
    "slug": "test-bistro",
    "logo_url": null,
    "description": null,
    "currency": "MAD",
    "timezone": "Africa/Casablanca",
    "is_active": true
  },
  "error": null
}
```
Response shape matches `Restaurant` type exactly. Extra fields (`latitude`, `longitude`, `geo_radius_meters`, `settings`) are returned by the backend but not present in the counter's type — harmless.

---

### ✅ GET `/api/admin/orders?restaurant_id={id}&status=active`
**Handler:** `src/app/api/admin/orders/route.ts`
The backend explicitly maps `status=active` → `{ in: ['pending', 'confirmed', 'preparing', 'ready', 'served'] }` (line 18-23). This is correct.

**Test:**
```bash
curl "http://localhost:3000/api/admin/orders?restaurant_id=f6e49605-dea5-4ef8-a6ea-7802722c3b39&status=active"
```
```json
{
  "data": [{
    "id": "e2a3e40d-f1f8-4feb-bbc5-a4b8d3316701",
    "restaurant_id": "f6e49605-...",
    "table_id": "0119b63f-...",
    "customer_name": "Ahmed",
    "status": "pending",
    "payment_method": null,
    "total_amount": "170",
    "notes": null,
    "created_at": "2026-06-04T13:11:39.740Z",
    "updated_at": "2026-06-04T13:11:39.740Z",
    "order_items": [{
      "id": "2b182f21-...",
      "order_id": "e2a3e40d-...",
      "menu_item_id": "46f5882d-...",
      "quantity": 2,
      "unit_price": "85",
      "special_notes": "Spicy",
      "subtotal": "170",
      "menu_item": { "name_fr": "Tajine", "name_ar": "طاجين", "name_en": "Tagine" }
    }],
    "table": { "table_number": 1 }
  }],
  "error": null
}
```
Matches `Order[]` type exactly.

---

### ✅ GET `/api/admin/requests?restaurant_id={id}`
**Handler:** `src/app/api/admin/requests/route.ts`
```bash
curl "http://localhost:3000/api/admin/requests?restaurant_id=f6e49605-..."
```
```json
{
  "data": [{
    "id": "837e3e53-...",
    "restaurant_id": "f6e49605-...",
    "table_id": "0119b63f-...",
    "order_id": null,
    "type": "water",
    "custom_message": null,
    "status": "pending",
    "created_at": "2026-06-04T13:11:40.176Z",
    "table": { "table_number": 1 }
  }],
  "error": null
}
```
Matches `Request[]` type exactly.

---

### ✅ GET `/api/admin/tables?restaurant_id={id}`
**Handler:** `src/app/api/admin/tables/route.ts`
Returns `{ id, restaurant_id, table_number, qr_code_url, is_active, created_at }`. Counter only uses `{ id, restaurant_id, table_number, is_active }` — extra fields are harmless.

---

### ✅ PATCH `/api/admin/orders/{id}`
**Handler:** `src/app/api/admin/orders/[id]/route.ts`
Accepts `{ status, payment_method?, notes? }`. Counter always sends `{ status }`. Returns full `Order` shape with `order_items` and `table` included. ✓

---

### ✅ PATCH `/api/admin/requests/{id}`
**Handler:** `src/app/api/admin/requests/[id]/route.ts`
Accepts `{ status }` — `status` is **required** (returns 400 if missing). Counter always sends `{ status }`. Returns full `Request` shape with `table` included. ✓

---

## 3. Missing Endpoints

**None.** Every endpoint the counter calls exists in the backend.

---

## 4. Broken / Incomplete Endpoints

### ⚠️ GET `/api/admin/analytics?restaurant_id={id}` — Wrong `date` field

**Handler:** `src/app/api/admin/analytics/route.ts:81`

**Problem:** The `date` field in the response is computed as:
```typescript
date: todayStart.toISOString().split('T')[0]
```
`toISOString()` always outputs UTC. If the server's local timezone is UTC+1 (e.g. `Africa/Casablanca` which is UTC+1 currently), `todayStart` at midnight local time is `23:00 UTC the previous day`. Splitting that ISO string gives **yesterday's date**.

**Confirmed by live test:**
- Actual date: `2026-06-04`
- Analytics `date` returned: `"2026-06-03"` ← one day behind

**Secondary problem:** The date boundary query (`todayStart`/`todayEnd`) uses the server's system timezone, not the restaurant's configured `timezone` field. If the server is deployed in a different timezone than the restaurant (e.g., server in UTC, restaurant configured for `Africa/Casablanca` UTC+1), analytics would count the wrong hours as "today."

**Data integrity note:** The order count and revenue figures in the response ARE correct (they query by the same local-time boundaries). Only the `date` label is wrong. The counter displays this date in the TopBar and StatsPanel.

---

## 5. Gap Specs

### GAP-01 — Analytics `date` Field Uses UTC Instead of Local/Restaurant Timezone

**Endpoint:** `GET /api/admin/analytics`
**File:** `src/app/api/admin/analytics/route.ts`

**Current behavior:**
```json
{ "date": "2026-06-03" }   ← UTC date, one day behind for UTC+1 users
```

**Expected behavior:**
```json
{ "date": "2026-06-04" }   ← correct local/restaurant date
```

**Fix — option A (use restaurant timezone):**
```typescript
// Look up the restaurant's timezone first, then compute boundaries with it
import { fromZonedTime, toZonedTime, format } from 'date-fns-tz'

const restaurant = await prisma.restaurant.findUnique({ where: { id: restaurant_id }, select: { timezone: true } })
const tz = restaurant?.timezone ?? 'UTC'

const now = toZonedTime(new Date(), tz)
const todayStr = format(now, 'yyyy-MM-dd', { timeZone: tz })

const todayStart = fromZonedTime(`${todayStr}T00:00:00`, tz)
const todayEnd   = fromZonedTime(`${todayStr}T23:59:59.999`, tz)

// Return:
date: todayStr   // "2026-06-04" — correct
```

**Fix — option B (use server local timezone, quick fix):**
```typescript
// Replace line 81:
date: todayStart.toISOString().split('T')[0]
// With:
date: `${todayStart.getFullYear()}-${String(todayStart.getMonth()+1).padStart(2,'0')}-${String(todayStart.getDate()).padStart(2,'0')}`
```
Option B is a one-line fix that resolves the off-by-one, but still doesn't use the restaurant's configured timezone.

**Expected full response shape:**
```json
{
  "data": {
    "date": "2026-06-04",
    "restaurant_id": "f6e49605-dea5-4ef8-a6ea-7802722c3b39",
    "total_orders": 5,
    "total_revenue": "850.00",
    "orders_by_status": {
      "pending": 2,
      "confirmed": 1,
      "preparing": 1,
      "ready": 1
    },
    "top_items": [
      {
        "menu_item_id": "46f5882d-4fc2-42bd-b6ef-236dd1feba36",
        "name_fr": "Tajine",
        "name_ar": "طاجين",
        "name_en": "Tagine",
        "quantity_sold": 8,
        "revenue": "680.00"
      }
    ]
  },
  "error": null
}
```

---

## 6. Priority Ranking

| Gap | Priority | Impact |
|-----|----------|--------|
| **GAP-01** — Analytics `date` off by one day | **NICE-TO-HAVE** | Counter's StatsPanel shows yesterday's date in the header. No data loss; order counts and revenue figures are correct. Cosmetic but misleading to staff. |

### No BLOCKING gaps

All 7 endpoints the counter needs exist and return correct data shapes. The counter will work end-to-end. GAP-01 only affects the displayed date label in the analytics panel.

---

## Appendix: Curl Test Commands (Backend on port 3000)

```bash
# Substitute your real restaurant slug and IDs

# 1. Look up restaurant by slug
curl http://localhost:3000/api/restaurants/{slug}

# 2. Active orders
curl "http://localhost:3000/api/admin/orders?restaurant_id={restaurant_id}&status=active"

# 3. Pending requests
curl "http://localhost:3000/api/admin/requests?restaurant_id={restaurant_id}"

# 4. Today's analytics
curl "http://localhost:3000/api/admin/analytics?restaurant_id={restaurant_id}"

# 5. Tables
curl "http://localhost:3000/api/admin/tables?restaurant_id={restaurant_id}"

# 6. Advance order status
curl -X PATCH http://localhost:3000/api/admin/orders/{order_id} \
  -H "Content-Type: application/json" \
  -d '{"status":"confirmed"}'

# 7. Acknowledge a request
curl -X PATCH http://localhost:3000/api/admin/requests/{request_id} \
  -H "Content-Type: application/json" \
  -d '{"status":"acknowledged"}'
```

---

## Appendix: Test Data Cleanup

Test resources created during this audit:
- Restaurant: `f6e49605-dea5-4ef8-a6ea-7802722c3b39` (slug: `test-bistro`)

To remove:
```bash
curl -X DELETE http://localhost:3000/api/admin/restaurants/f6e49605-dea5-4ef8-a6ea-7802722c3b39
```
