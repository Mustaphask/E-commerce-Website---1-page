'use client'

import { useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Protected } from '@/components/Protected'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import { apiFetch } from '@/lib/api'
import type { ShippingInfo, OrderResponse } from '@/types'
import { getTranslations, type Locale } from '@/lib/i18n'

export default function CheckoutPage() {
  const pathname = usePathname()
  const router = useRouter()
  const locale = (pathname.split('/')[1] || 'en') as Locale
  const t = getTranslations(locale)
  const isRTL = locale === 'ar'
  const { cartItems, subtotal, clearCart } = useCart()
  const { user } = useAuth()

  const [shipping, setShipping] = useState<ShippingInfo>({
    fullName: user?.name || '',
    phone: '',
    address: '',
    city: '',
    notes: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setShipping({
      ...shipping,
      [e.target.name]: e.target.value,
    })
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: '',
      })
    }
  }

  const validate = () => {
    const newErrors: Record<string, string> = {}

    if (!shipping.fullName.trim()) {
      newErrors.fullName = 'Full name is required'
    }

    if (!shipping.phone.trim()) {
      newErrors.phone = 'Phone number is required'
    }

    if (!shipping.address.trim()) {
      newErrors.address = 'Address is required'
    }

    if (!shipping.city.trim()) {
      newErrors.city = 'City is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setApiError(null)

    if (!validate()) {
      return
    }

    if (cartItems.length === 0) {
      setApiError('Your cart is empty')
      return
    }

    try {
      setIsSubmitting(true)
      const data = await apiFetch<OrderResponse>('/orders/checkout', {
        method: 'POST',
        body: JSON.stringify({
          shipping,
          items: cartItems,
        }),
        requireAuth: true,
      })

      clearCart()
      router.push(`/${locale}/orders/success?orderId=${data.orderId}`)
    } catch (error) {
      console.error('Checkout error:', error)
      setApiError(error instanceof Error ? error.message : 'Checkout failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Protected>
      <div className="min-h-screen py-12 px-4 bg-white dark:bg-black">
        <div className="section-container max-w-7xl">
          <div className={`mb-8 ${isRTL ? 'text-right' : 'text-left'}`}>
            <h1 className="heading-1 mb-2">
              Checkout
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              Complete your order in just a few steps
            </p>
          </div>

          {apiError && (
            <div className={`mb-6 p-4 bg-red-100 dark:bg-red-900/30 border-2 border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 rounded-xl ${isRTL ? 'text-right' : 'text-left'}`}>
              {apiError}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Shipping Form */}
            <div className="lg:col-span-2">
              <div className="card p-8">
                <h2 className={`heading-3 mb-6 ${isRTL ? 'text-right' : 'text-left'}`}>
                  Shipping Information
                </h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label
                      htmlFor="fullName"
                      className={`block text-sm font-bold text-black dark:text-white mb-2 ${isRTL ? 'text-right' : 'text-left'}`}
                    >
                      Full Name *
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      value={shipping.fullName}
                      onChange={handleChange}
                      required
                      className={`input-field ${errors.fullName ? 'border-red-500 focus:ring-red-500' : ''}`}
                      placeholder="John Doe"
                    />
                    {errors.fullName && (
                      <p className={`mt-1 text-sm text-red-600 dark:text-red-400 ${isRTL ? 'text-right' : 'text-left'}`}>
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className={`block text-sm font-bold text-black dark:text-white mb-2 ${isRTL ? 'text-right' : 'text-left'}`}
                    >
                      Phone Number *
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={shipping.phone}
                      onChange={handleChange}
                      required
                      className={`input-field ${errors.phone ? 'border-red-500 focus:ring-red-500' : ''}`}
                      placeholder="+1 234 567 8900"
                    />
                    {errors.phone && (
                      <p className={`mt-1 text-sm text-red-600 dark:text-red-400 ${isRTL ? 'text-right' : 'text-left'}`}>
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="address"
                      className={`block text-sm font-bold text-black dark:text-white mb-2 ${isRTL ? 'text-right' : 'text-left'}`}
                    >
                      Address *
                    </label>
                    <input
                      id="address"
                      name="address"
                      type="text"
                      value={shipping.address}
                      onChange={handleChange}
                      required
                      className={`input-field ${errors.address ? 'border-red-500 focus:ring-red-500' : ''}`}
                      placeholder="123 Main Street, Apt 4B"
                    />
                    {errors.address && (
                      <p className={`mt-1 text-sm text-red-600 dark:text-red-400 ${isRTL ? 'text-right' : 'text-left'}`}>
                        {errors.address}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="city"
                      className={`block text-sm font-bold text-black dark:text-white mb-2 ${isRTL ? 'text-right' : 'text-left'}`}
                    >
                      City *
                    </label>
                    <input
                      id="city"
                      name="city"
                      type="text"
                      value={shipping.city}
                      onChange={handleChange}
                      required
                      className={`input-field ${errors.city ? 'border-red-500 focus:ring-red-500' : ''}`}
                      placeholder="New York"
                    />
                    {errors.city && (
                      <p className={`mt-1 text-sm text-red-600 dark:text-red-400 ${isRTL ? 'text-right' : 'text-left'}`}>
                        {errors.city}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="notes"
                      className={`block text-sm font-bold text-black dark:text-white mb-2 ${isRTL ? 'text-right' : 'text-left'}`}
                    >
                      Delivery Notes (Optional)
                    </label>
                    <textarea
                      id="notes"
                      name="notes"
                      value={shipping.notes}
                      onChange={handleChange}
                      rows={4}
                      className="input-field resize-none"
                      placeholder="Any special instructions for delivery..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || cartItems.length === 0}
                    className="w-full btn-primary text-lg py-4 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? 'Processing Order...' : `Place Order - $${subtotal.toFixed(2)}`}
                  </button>
                </form>
              </div>
            </div>

            {/* Order Summary - Sticky */}
            <div className="lg:col-span-1">
              <div className="summary-card sticky top-24">
                <h2 className={`heading-3 mb-6 ${isRTL ? 'text-right' : 'text-left'}`}>
                  Order Summary
                </h2>

                <div className="space-y-3 mb-6">
                  {cartItems.map((item) => (
                    <div key={item.productId} className={`flex justify-between text-sm ${isRTL ? 'flex-row-reverse' : ''}`}>
                      <span className="text-gray-600 dark:text-gray-400">
                        {item.name} × {item.qty}
                      </span>
                      <span className="font-semibold text-black dark:text-white">
                        ${(item.price * item.qty).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t-2 border-[#06b6d4]/30 pt-4 mb-6">
                  <div className={`flex justify-between text-3xl font-extrabold text-[#06b6d4] ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <span>Total:</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                </div>

                <div className="text-xs text-gray-500 dark:text-gray-500 text-center">
                  Secure checkout • Free returns
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Protected>
  )
}
