export type OrderStatus =
  | 'pending' | 'confirmed' | 'preparing' | 'ready' | 'served' | 'paid' | 'cancelled'

export type RequestStatus = 'pending' | 'acknowledged' | 'fulfilled'

export type RequestType =
  | 'water' | 'bread' | 'napkins' | 'bill' | 'kids_chair' | 'condiments' | 'other'

export interface MenuItem {
  name_fr: string
  name_ar: string
  name_en: string
}

export interface OrderItem {
  id: string
  menu_item_id: string
  quantity: number
  unit_price: string
  special_notes: string | null
  subtotal: string
  menu_item: MenuItem
}

export interface Order {
  id: string
  restaurant_id: string
  table_id: string
  customer_name: string | null
  status: OrderStatus
  payment_method: string | null
  total_amount: string
  notes: string | null
  created_at: string
  updated_at: string
  order_items: OrderItem[]
  table: { table_number: number }
}

export interface Request {
  id: string
  restaurant_id: string
  table_id: string
  order_id: string | null
  type: RequestType
  custom_message: string | null
  status: RequestStatus
  created_at: string
  table: { table_number: number }
}

export interface Restaurant {
  id: string
  name: string
  slug: string
  logo_url: string | null
  description: string | null
  currency: string
  timezone: string
  is_active: boolean
}

export interface Table {
  id: string
  restaurant_id: string
  table_number: number
  is_active: boolean
}

export interface Analytics {
  date: string
  restaurant_id: string
  total_orders: number
  total_revenue: string
  orders_by_status: Record<string, number>
  top_items: Array<{
    menu_item_id: string
    name_fr: string
    name_en: string
    quantity_sold: number
    revenue: string
  }>
}

export interface ApiResponse<T> {
  data: T | null
  error: string | null
}
