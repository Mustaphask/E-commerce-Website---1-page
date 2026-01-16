'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { getTranslations, type Locale } from '@/lib/i18n'

function NewsletterForm({ locale, isRTL }: { locale: Locale; isRTL: boolean }) {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage(null)

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (response.ok) {
        setMessage({ type: 'success', text: 'Successfully subscribed!' })
        setEmail('')
      } else {
        setMessage({ type: 'error', text: data.error || 'Subscription failed' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Something went wrong. Please try again.' })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email"
          required
          disabled={isLoading}
          className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#06b6d4] disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 bg-[#06b6d4] hover:bg-[#0891b2] disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold rounded-lg transition-all"
        >
          {isLoading ? '...' : 'Subscribe'}
        </button>
      </div>
      {message && (
        <p className={`text-xs ${message.type === 'success' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
          {message.text}
        </p>
      )}
    </form>
  )
}

export function Footer() {
  const pathname = usePathname()
  const locale = (pathname.split('/')[1] || 'en') as Locale
  const t = getTranslations(locale)
  const isRTL = locale === 'ar'

  return (
    <footer className="bg-white dark:bg-black border-t border-gray-200 dark:border-gray-800 mt-20">
      <div className="container mx-auto px-4 py-12 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Company Info */}
          <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
            <h3 className="text-2xl font-black text-black dark:text-white mb-4">
              <span className="text-[#06b6d4]">Sport</span>X
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 leading-relaxed">
              Your premium destination for authentic athletic footwear and sports gear. Run faster, live stronger.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-[#06b6d4] transition-colors text-2xl">
                📘
              </a>
              <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-[#06b6d4] transition-colors text-2xl">
                📷
              </a>
              <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-[#06b6d4] transition-colors text-2xl">
                🐦
              </a>
              <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-[#06b6d4] transition-colors text-2xl">
                💼
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
            <h4 className="text-lg font-bold text-black dark:text-white mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link
                  href={`/${locale}`}
                  className="text-gray-600 dark:text-gray-400 hover:text-[#06b6d4] transition-colors text-sm"
                >
                  {t?.footer?.about ?? "About Us"}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/contact`}
                  className="text-gray-600 dark:text-gray-400 hover:text-[#06b6d4] transition-colors text-sm"
                >
                  {t?.footer?.contact ?? "Contact"}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}`}
                  className="text-gray-600 dark:text-gray-400 hover:text-[#06b6d4] transition-colors text-sm"
                >
                  {t?.footer?.terms ?? "Terms & Conditions"}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}`}
                  className="text-gray-600 dark:text-gray-400 hover:text-[#06b6d4] transition-colors text-sm"
                >
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
            <h4 className="text-lg font-bold text-black dark:text-white mb-4">Customer Service</h4>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-[#06b6d4] transition-colors text-sm">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-[#06b6d4] transition-colors text-sm">
                  Shipping Info
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-[#06b6d4] transition-colors text-sm">
                  Returns & Refunds
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-[#06b6d4] transition-colors text-sm">
                  Track Order
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
            <h4 className="text-lg font-bold text-black dark:text-white mb-4">Newsletter</h4>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
              Subscribe to get special offers and updates
            </p>
            <NewsletterForm locale={locale} isRTL={isRTL} />
          </div>
        </div>

        {/* Bottom Bar */}
        <div className={`pt-8 border-t border-gray-200 dark:border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4 ${isRTL ? 'text-right' : 'text-left'}`}>
          <div className="text-gray-600 dark:text-gray-400 text-sm">
            <span className="font-bold text-[#06b6d4]">NewXShop</span> © 2024. {t?.footer?.rights ?? "All rights reserved"}
          </div>
          <div className="flex gap-6 text-sm text-gray-600 dark:text-gray-400">
            <span>🇺🇸 English</span>
            <span>🇸🇦 العربية</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
