import { describe, it, expect } from 'vitest'
import { formatTicket } from './print'
import type { Order } from '@/types'

const order: Order = {
  id: 'o1',
  restaurant_id: 'r1',
  table_id: 't1',
  customer_name: 'Youssef',
  status: 'preparing',
  payment_method: null,
  total_amount: '90.00',
  notes: 'No gluten',
  created_at: '2026-06-03T12:30:00.000Z',
  updated_at: '2026-06-03T12:30:00.000Z',
  table: { table_number: 7 },
  order_items: [
    {
      id: 'oi1',
      menu_item_id: 'm1',
      quantity: 2,
      unit_price: '45.00',
      special_notes: 'no onions',
      subtotal: '90.00',
      menu_item: { name_fr: 'Zaalouk', name_ar: 'زعلوك', name_en: 'Zaalouk' },
    },
  ],
}

describe('formatTicket', () => {
  it('includes table number', () => {
    expect(formatTicket(order, 'fr')).toContain('TABLE 7')
  })

  it('includes item name in fr mode', () => {
    expect(formatTicket(order, 'fr')).toContain('Zaalouk')
  })

  it('includes quantity', () => {
    expect(formatTicket(order, 'fr')).toContain('2x')
  })

  it('includes special notes with >> prefix', () => {
    expect(formatTicket(order, 'fr')).toContain('>> no onions')
  })

  it('includes order notes', () => {
    expect(formatTicket(order, 'fr')).toContain('No gluten')
  })

  it('includes separator lines', () => {
    const ticket = formatTicket(order, 'fr')
    expect(ticket).toContain('================================')
    expect(ticket).toContain('--------------------------------')
  })
})
