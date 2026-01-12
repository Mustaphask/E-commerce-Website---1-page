'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { ProtectedRole } from '@/components/ProtectedRole'
import { apiFetch } from '@/lib/api'
import { getTranslations, type Locale } from '@/lib/i18n'

interface Order {
  id: number
  userId: number
  user: {
    id: number
    name: string
    email: string | null
    mobile: string
  }
  subtotal: number
  status: 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'CANCELLED'
  shipping: {
    fullName: string
    phone: string
    address: string
    city: string
    notes: string | null
  }
  items: Array<{
    id: number
    name: string
    price: number
    qty: number
  }>
  createdAt: string
}

export default function AdminOrdersPage() {
  const pathname = usePathname()
  const locale = (pathname.split('/')[1] || 'en') as Locale
  const isRTL = locale === 'ar'
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>('')

  useEffect(() => {
    loadOrders()
  }, [statusFilter])

  const loadOrders = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const url = statusFilter ? `/admin/orders?status=${statusFilter}` : '/admin/orders'
      const data = await apiFetch<{ orders: Order[] }>(url)
      setOrders(data.orders)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load orders')
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateStatus = async (orderId: number, newStatus: string) => {
    try {
      await apiFetch(`/admin/orders/${orderId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      })
      await loadOrders()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update order status')
    }
  }

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return 'bg-blue-500/20 text-blue-600 dark:text-blue-400 border-blue-500/30'
      case 'SHIPPED':
        return 'bg-green-500/20 text-green-600 dark:text-green-400 border-green-500/30'
      case 'CANCELLED':
        return 'bg-red-500/20 text-red-600 dark:text-red-400 border-red-500/30'
      default:
        return 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400 border-yellow-500/30'
    }
  }

  if (isLoading) {
    return (
      <ProtectedRole roles={['ADMIN', 'SHOP']}>
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#06b6d4] mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading orders...</p>
          </div>
        </div>
      </ProtectedRole>
    )
  }

  return (
    <ProtectedRole roles={['ADMIN', 'SHOP']}>
      <div className="min-h-screen bg-white dark:bg-black py-12 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <Link
                href={`/${locale}/admin`}
                className="text-[#06b6d4] hover:text-[#0891b2] mb-4 inline-block font-medium"
              >
                ← Back to Dashboard
              </Link>
              <h1 className={`text-5xl font-extrabold text-black dark:text-white mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                Orders Management
              </h1>
              <p className={`text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>
                View and manage all orders
              </p>
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 rounded-xl border-2 border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-[#06b6d4]"
            >
              <option value="">All Status</option>
              <option value="PENDING">PENDING</option>
              <option value="CONFIRMED">CONFIRMED</option>
              <option value="SHIPPED">SHIPPED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/30 border-2 border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 rounded-xl">
              {error}
            </div>
          )}

          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="card p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-4 mb-2">
                      <span className="text-lg font-bold text-black dark:text-white">Order #{order.id}</span>
                      <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadgeColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Customer: {order.user.name} ({order.user.email || order.user.mobile})
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Date: {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-extrabold text-[#06b6d4]">${order.subtotal.toFixed(2)}</div>
                  </div>
                </div>

                <div className="mb-4">
                  <h4 className="font-bold text-black dark:text-white mb-2">Items:</h4>
                  <div className="space-y-1">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                        <span>{item.name} × {item.qty}</span>
                        <span>${(item.price * item.qty).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <h4 className="font-bold text-black dark:text-white mb-2">Shipping:</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {order.shipping.fullName} - {order.shipping.phone}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {order.shipping.address}, {order.shipping.city}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-black dark:text-white">Update Status:</span>
                  <select
                    value={order.status}
                    onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                    className="px-3 py-2 rounded-lg border-2 border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-[#06b6d4]"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="CONFIRMED">CONFIRMED</option>
                    <option value="SHIPPED">SHIPPED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </div>
              </div>
            ))}
          </div>

          {orders.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-600 dark:text-gray-400">No orders found</p>
            </div>
          )}
        </div>
      </div>
    </ProtectedRole>
  )
}
