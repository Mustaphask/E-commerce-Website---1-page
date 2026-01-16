'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Container } from '@/components/layout/Container'
import type { Locale } from '@/lib/i18n'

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
        headers: { 'Content-Type': 'application/json' },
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
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
          disabled={isLoading}
          className={`flex-1 px-4 py-3 rounded-xl border-2 border-white/20 bg-white/10 backdrop-blur-sm text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 disabled:opacity-50 ${
            isRTL ? 'text-right' : 'text-left'
          }`}
        />
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="submit"
          disabled={isLoading}
          className="px-6 py-3 bg-white text-black font-bold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transition-all"
        >
          {isLoading ? '...' : 'Subscribe'}
        </motion.button>
      </div>
      {message && (
        <p className={`text-sm ${message.type === 'success' ? 'text-green-200' : 'text-red-200'}`}>
          {message.text}
        </p>
      )}
    </form>
  )
}

export function SportifyFooter() {
  const pathname = usePathname()
  const locale = (pathname.split('/')[1] || 'en') as Locale
  const isRTL = locale === 'ar'
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-white dark:bg-black border-t border-gray-200 dark:border-gray-800 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5 dark:opacity-10" style={{
        backgroundImage: `radial-gradient(circle, #06b6d4 1px, transparent 1px)`,
        backgroundSize: '20px 20px',
      }}></div>

      {/* Pre-footer CTA Band */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="relative bg-gradient-to-r from-[#06b6d4] via-[#0891b2] to-[#06b6d4] py-12 md:py-16 border-y-4 border-[#06b6d4]"
      >
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            {/* Left: Text Content */}
            <div className={`${isRTL ? 'text-right lg:text-left' : 'text-left'}`}>
              <h3 className="text-3xl md:text-4xl font-black text-black mb-4">
                Join Sportify Club
              </h3>
              <p className="text-black/80 text-lg mb-4">
                Get exclusive access to new releases, special offers, and member-only discounts.
              </p>
              <ul className={`space-y-2 text-black/70 ${isRTL ? 'text-right' : 'text-left'}`}>
                <li>✓ Early access to new collections</li>
                <li>✓ Free shipping on all orders</li>
                <li>✓ Exclusive member discounts</li>
                <li>✓ Priority customer support</li>
              </ul>
            </div>

            {/* Right: Newsletter + App Buttons */}
            <div className="space-y-6">
              <NewsletterForm locale={locale} isRTL={isRTL} />
              
              {/* App Download Buttons */}
              <div className={`flex flex-wrap gap-3 ${isRTL ? 'justify-end' : 'justify-start'}`}>
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  disabled
                  className="px-6 py-3 bg-black/20 backdrop-blur-sm border-2 border-white/30 rounded-xl text-white font-semibold opacity-50 cursor-not-allowed"
                >
                  📱 Download iOS App
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  disabled
                  className="px-6 py-3 bg-black/20 backdrop-blur-sm border-2 border-white/30 rounded-xl text-white font-semibold opacity-50 cursor-not-allowed"
                >
                  🤖 Download Android App
                </motion.button>
              </div>
            </div>
          </div>
        </Container>
      </motion.section>

      {/* Main Footer */}
      <Container>
        <div className="py-12 md:py-16 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 md:gap-12">
            {/* Left: Brand */}
            <div className={`lg:col-span-2 ${isRTL ? 'text-right lg:text-left' : 'text-left'}`}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#06b6d4] to-[#0891b2] flex items-center justify-center shadow-lg">
                  <span className="text-2xl">👟</span>
                </div>
                <div>
                  <h3 className="text-2xl font-black text-[#06b6d4]">Sportify</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Sportswear • Sneakers • Fitness</p>
                </div>
              </div>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-6 leading-relaxed">
                Your premium destination for authentic athletic footwear and sports gear. 
                Run faster, live stronger. Built for performance, designed for you.
              </p>
              
              {/* Social Icons */}
              <div className={`flex gap-3 ${isRTL ? 'justify-end lg:justify-start' : 'justify-start'}`}>
                {['📷', '🎵', '📘', '🐦'].map((icon, index) => (
                  <motion.a
                    key={index}
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    href="#"
                    className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-[#06b6d4] hover:text-white flex items-center justify-center text-lg transition-all"
                  >
                    {icon}
                  </motion.a>
                ))}
              </div>
            </div>

            {/* Shop */}
            <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
              <h4 className="text-lg font-bold text-black dark:text-white mb-4">Shop</h4>
              <ul className="space-y-2">
                {['New Arrivals', 'Best Sellers', 'Brands', 'Sale'].map((item) => (
                  <li key={item}>
                    <Link
                      href={`/${locale}?filter=${item.toLowerCase().replace(/\s+/g, '-')}`}
                      className="text-gray-600 dark:text-gray-400 hover:text-[#06b6d4] transition-colors text-sm"
                    >
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Support */}
            <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
              <h4 className="text-lg font-bold text-black dark:text-white mb-4">Support</h4>
              <ul className="space-y-2">
                {[
                  { label: 'Returns', href: `/${locale}/returns` },
                  { label: 'Shipping', href: `/${locale}/shipping` },
                  { label: 'Track Order', href: `/${locale}/track` },
                  { label: 'Contact', href: `/${locale}/contact` },
                ].map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="text-gray-600 dark:text-gray-400 hover:text-[#06b6d4] transition-colors text-sm"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company + Store Info */}
            <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
              <h4 className="text-lg font-bold text-black dark:text-white mb-4">Company</h4>
              <ul className="space-y-2 mb-6">
                {[
                  { label: 'About Us', href: `/${locale}/about` },
                  { label: 'Careers', href: `/${locale}/careers` },
                  { label: 'Privacy', href: `/${locale}/privacy` },
                  { label: 'Terms', href: `/${locale}/terms` },
                ].map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="text-gray-600 dark:text-gray-400 hover:text-[#06b6d4] transition-colors text-sm"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>

              {/* Store Hours Card */}
              <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
                <h5 className="font-bold text-black dark:text-white mb-2 text-sm">Support Hours</h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Mon-Fri: 9AM-6PM<br />
                  Sat-Sun: 10AM-4PM
                </p>
              </div>
            </div>
          </div>
        </div>
      </Container>

      {/* Bottom Bar */}
      <div className="border-t border-gray-200 dark:border-gray-800 relative z-10">
        <Container>
          <div className={`py-6 flex flex-col md:flex-row justify-between items-center gap-4 ${isRTL ? 'md:flex-row-reverse' : ''}`}>
            {/* Copyright */}
            <div className={`text-gray-600 dark:text-gray-400 text-sm ${isRTL ? 'text-right' : 'text-left'}`}>
              <span className="font-bold text-[#06b6d4]">Sportify</span> © {currentYear}. All rights reserved.
            </div>

            {/* Payment Icons */}
            <div className="flex items-center gap-3">
              {['💳', '💵', '📱'].map((icon, index) => (
                <span key={index} className="text-2xl opacity-60">{icon}</span>
              ))}
            </div>

            {/* Micro Text */}
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Built for performance
            </div>
          </div>
        </Container>
      </div>
    </footer>
  )
}
