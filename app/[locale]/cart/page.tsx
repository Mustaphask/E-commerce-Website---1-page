'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { useCart } from '@/context/CartContext'
import { getTranslations, type Locale } from '@/lib/i18n'

export default function CartPage() {
  const pathname = usePathname()
  const locale = (pathname.split('/')[1] || 'en') as Locale
  const t = getTranslations(locale)
  const isRTL = locale === 'ar'
  const { cartItems, updateQty, removeFromCart, subtotal, isLoading } = useCart()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-[#06b6d4] border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading cart...</p>
        </div>
      </div>
    )
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-16 bg-white dark:bg-black">
        <div className="text-center max-w-md animate-fadeIn">
          <div className="text-8xl mb-6 animate-bounce">🛒</div>
          <h1 className="heading-1 mb-4">
            Your cart is empty
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">
            Start shopping to add items to your cart
          </p>
          <Link
            href={`/${locale}`}
            className="btn-primary inline-block text-lg px-8 py-4"
          >
            Continue Shopping {isRTL ? '←' : '→'}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-12 px-4 bg-white dark:bg-black">
      <div className="section-container max-w-7xl">
        <div className={`mb-8 ${isRTL ? 'text-right' : 'text-left'}`}>
          <h1 className="heading-1 mb-2">
            Shopping Cart
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'} in your cart
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.productId}
                className="product-card p-6 hover:shadow-xl transition-all"
              >
                <div className={`flex gap-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  {/* Product Image */}
                  <div className="w-32 h-32 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden border-2 border-gray-200 dark:border-gray-800 group">
                    {item.image ? (
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    ) : (
                      <span className="text-5xl">📦</span>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className={`flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                    <h3 className="text-xl font-bold text-black dark:text-white mb-2">
                      {item.name}
                    </h3>
                    <p className="text-2xl font-extrabold text-[#06b6d4] mb-4">
                      ${item.price.toFixed(2)}
                    </p>

                    {/* Quantity Controls */}
                    <div className={`flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                      <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        Quantity:
                      </label>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQty(item.productId, Math.max(1, item.qty - 1))}
                          className="w-10 h-10 rounded-lg border-2 border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-black dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 hover:border-[#06b6d4] transition-all font-bold"
                        >
                          −
                        </button>
                        <span className="w-16 text-center font-bold text-lg text-black dark:text-white">
                          {item.qty}
                        </span>
                        <button
                          onClick={() => updateQty(item.productId, item.qty + 1)}
                          className="w-10 h-10 rounded-lg border-2 border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-black dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 hover:border-[#06b6d4] transition-all font-bold"
                        >
                          +
                        </button>
                      </div>
                      <div className="text-lg font-semibold text-black dark:text-white">
                        ${(item.price * item.qty).toFixed(2)}
                      </div>
                    </div>
                    
                    {/* Remove Button */}
                    <button
                      onClick={() => removeFromCart(item.productId)}
                      className="mt-4 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all font-medium"
                    >
                      Remove from cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary - Sticky */}
          <div className="lg:col-span-1">
            <div className="summary-card sticky top-24">
              <h2 className={`heading-3 mb-6 ${isRTL ? 'text-right' : 'text-left'}`}>
                Order Summary
              </h2>

              <div className="space-y-4 mb-6">
                <div className={`flex justify-between text-gray-600 dark:text-gray-400 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <span>Subtotal ({cartItems.length} items):</span>
                  <span className="font-semibold text-black dark:text-white">${subtotal.toFixed(2)}</span>
                </div>
                <div className={`flex justify-between text-gray-600 dark:text-gray-400 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <span>Shipping:</span>
                  <span className="font-semibold text-gray-500 dark:text-gray-500">Calculated at checkout</span>
                </div>
                <div className="border-t-2 border-[#06b6d4]/30 pt-4">
                  <div className={`flex justify-between text-3xl font-extrabold text-[#06b6d4] ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <span>Total:</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <Link
                href={`/${locale}/checkout`}
                className="block w-full btn-primary text-center text-lg py-4 mb-4"
              >
                Proceed to Checkout {isRTL ? '←' : '→'}
              </Link>

              <Link
                href={`/${locale}`}
                className="block w-full text-center text-gray-600 dark:text-gray-400 hover:text-[#06b6d4] transition-colors font-medium py-2"
              >
                {isRTL ? '→' : '←'} Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
