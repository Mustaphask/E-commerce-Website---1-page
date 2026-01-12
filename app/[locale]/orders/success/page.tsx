'use client'

import { useSearchParams, usePathname } from 'next/navigation'
import Link from 'next/link'
import { getTranslations, type Locale } from '@/lib/i18n'

export default function OrderSuccessPage() {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const locale = (pathname.split('/')[1] || 'en') as Locale
  const t = getTranslations(locale)
  const isRTL = locale === 'ar'
  const orderId = searchParams.get('orderId')

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-6">✅</div>
        <h1 className={`text-4xl font-bold mb-4 text-gray-900 dark:text-white ${isRTL ? 'text-right' : 'text-left'}`}>
          Order Placed Successfully!
        </h1>
        {orderId && (
          <p className={`text-lg text-gray-600 dark:text-gray-400 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
            Order ID: <span className="font-semibold text-blue-600 dark:text-blue-400">{orderId}</span>
          </p>
        )}
        <p className={`text-gray-600 dark:text-gray-400 mb-8 ${isRTL ? 'text-right' : 'text-left'}`}>
          Thank you for your purchase! We'll send you a confirmation email shortly.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href={`/${locale}`}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl transition-all shadow-md hover:shadow-lg"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  )
}
