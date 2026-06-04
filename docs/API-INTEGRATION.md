# API Integration

Backend base: `NEXT_PUBLIC_API_BASE_URL` (default `http://localhost:3000`)

All responses: `{ data: T | null, error: string | null }`. Decimal prices are strings (`"45.00"`).

## Bootstrap (server-side, once on page load)

### GET /api/restaurants/:slug
Returns restaurant metadata. Called in `src/app/[slug]/page.tsx` (server component).
Used for: id, name, logo_url, currency, is_active.
On 404/403 → Next.js `notFound()`.

## Polling (SWR, client-side)

| Endpoint | Key | Interval | Returns | Used for |
|----------|-----|----------|---------|---------|
| `GET /api/admin/orders?restaurant_id=X&status=active` | `orders-{id}` | 5 s | `Order[]` with order_items + table | OrderQueue, TableGrid |
| `GET /api/admin/requests?restaurant_id=X` | `requests-{id}` | 5 s | `Request[]` with table | RequestsPanel |
| `GET /api/admin/analytics?restaurant_id=X` | `analytics-{id}` | 30 s | totals + orders_by_status | StatsPanel |
| `GET /api/admin/tables?restaurant_id=X` | `tables-{id}` | 30 s | `Table[]` | TableGrid |

Active statuses: `pending | confirmed | preparing | ready | served`

## Mutations (user-triggered)

### PATCH /api/admin/orders/:id
Body: `{ status: OrderStatus }`
Triggered by: quick-action button on OrderCard
Status flow: pending → confirmed → preparing → ready → served → paid
After: `mutateOrders()` re-fetches immediately

### PATCH /api/admin/requests/:id
Body: `{ status: 'acknowledged' | 'fulfilled' }`
Triggered by: "Pris en compte" / "Fait ✓" on RequestCard
After: `mutateRequests()` re-fetches immediately

## Connection Detection

`isConnected = !ordersError && !requestsError` from SWR.
When false → red "CONNEXION PERDUE" banner in TopBar.
