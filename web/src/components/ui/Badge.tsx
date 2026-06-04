import type { OrderStatus, RequestStatus } from '@/types'

const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  pending:   'bg-slate-600 text-slate-200',
  confirmed: 'bg-blue-700 text-blue-100',
  preparing: 'bg-amber-600 text-amber-100',
  ready:     'bg-green-700 text-green-100',
  served:    'bg-teal-700 text-teal-100',
  paid:      'bg-slate-800 text-slate-300',
  cancelled: 'bg-red-800 text-red-200',
}

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending:   'En attente',
  confirmed: 'Confirmé',
  preparing: 'En préparation',
  ready:     'Prêt',
  served:    'Servi',
  paid:      'Payé',
  cancelled: 'Annulé',
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${ORDER_STATUS_STYLES[status]}`}>
      {ORDER_STATUS_LABELS[status]}
    </span>
  )
}

const REQUEST_STATUS_STYLES: Record<RequestStatus, string> = {
  pending:      'bg-amber-600 text-amber-100',
  acknowledged: 'bg-blue-700 text-blue-100',
  fulfilled:    'bg-slate-600 text-slate-400',
}

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${REQUEST_STATUS_STYLES[status]}`}>
      {status === 'pending' ? 'En attente' : status === 'acknowledged' ? 'Pris en compte' : 'Fait'}
    </span>
  )
}
