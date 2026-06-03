import type { Order } from '@/types'

export function formatTicket(order: Order, lang: 'fr' | 'en'): string {
  const date = new Date(order.created_at)
  const time = date.toLocaleTimeString('fr-MA', { hour: '2-digit', minute: '2-digit' })
  const lines: string[] = []

  lines.push('================================')
  lines.push(`TABLE ${order.table.table_number}`.padEnd(24) + time)
  lines.push('================================')

  for (const item of order.order_items) {
    const name = lang === 'en' ? item.menu_item.name_en : item.menu_item.name_fr
    lines.push(`${item.quantity}x  ${name}`)
    if (item.special_notes) {
      lines.push(`       >> ${item.special_notes}`)
    }
  }

  lines.push('--------------------------------')

  if (order.notes) {
    lines.push(`Notes: ${order.notes}`)
  }

  if (order.customer_name) {
    lines.push(`Client: ${order.customer_name}`)
  }

  lines.push(`Total: ${order.total_amount} MAD`)
  lines.push('================================')

  return lines.join('\n')
}

export function printOrder(order: Order, lang: 'fr' | 'en'): void {
  const ticket = formatTicket(order, lang)

  // Use AndroidBridge if available
  if (typeof window !== 'undefined' && (window as Window & { AndroidBridge?: { printTicket: (t: string) => void } }).AndroidBridge) {
    ;(window as Window & { AndroidBridge: { printTicket: (t: string) => void } }).AndroidBridge.printTicket(ticket)
    return
  }

  // Fallback: open print window
  const win = window.open('', '_blank', 'width=400,height=600')
  if (!win) return
  win.document.write(`<pre style="font-family:monospace;font-size:14px;white-space:pre">${ticket}</pre>`)
  win.document.close()
  win.focus()
  win.print()
  win.close()
}
