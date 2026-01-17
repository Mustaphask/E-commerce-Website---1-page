export interface User {
  id: number
  name: string
  email?: string
  mobile: string
  address?: string
  role: 'CUSTOMER' | 'SHOP' | 'ADMIN'
}

export interface CartItem {
  productId: number
  name: string
  price: number
  image?: string
  qty: number
}

export interface ShippingInfo {
  fullName: string
  phone: string
  address: string
  city: string
  notes?: string
}

export interface OrderResponse {
  orderId: number
  success: boolean
}

export interface AuthResponse {
  token: string
  user: User
}
