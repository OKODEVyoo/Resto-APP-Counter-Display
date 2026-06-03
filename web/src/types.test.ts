import { describe, it, expectTypeOf } from 'vitest'
import type { Order, Request, Restaurant, Analytics, Table, OrderItem } from './types'

describe('types', () => {
  it('Order has required fields', () => {
    expectTypeOf<Order>().toHaveProperty('id')
    expectTypeOf<Order>().toHaveProperty('status')
    expectTypeOf<Order>().toHaveProperty('table')
    expectTypeOf<Order>().toHaveProperty('order_items')
    expectTypeOf<Order>().toHaveProperty('total_amount')
  })

  it('Request has required fields', () => {
    expectTypeOf<Request>().toHaveProperty('id')
    expectTypeOf<Request>().toHaveProperty('type')
    expectTypeOf<Request>().toHaveProperty('status')
    expectTypeOf<Request>().toHaveProperty('table')
  })

  it('Analytics has orders_by_status', () => {
    expectTypeOf<Analytics>().toHaveProperty('orders_by_status')
    expectTypeOf<Analytics>().toHaveProperty('total_orders')
    expectTypeOf<Analytics>().toHaveProperty('total_revenue')
  })
})
