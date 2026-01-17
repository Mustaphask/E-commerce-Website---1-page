'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Container } from '@/components/layout/Container'
import type { Locale } from '@/lib/i18n'

// Social Media Icons (SVG - Black only)
const InstagramIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" fill="currentColor"/>
  </svg>
)

const FacebookIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" fill="currentColor"/>
  </svg>
)

const TikTokIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" fill="currentColor"/>
  </svg>
)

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
          className={`flex-1 px-4 py-3 border border-gray-300 dark:border-gray-700 bg-white dark:bg-black text-black dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-black dark:focus:border-white disabled:opacity-50 ${
            isRTL ? 'text-right' : 'text-left'
          }`}
        />
        <motion.button
          whileHover={{ opacity: 0.9 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={isLoading}
          className="px-6 py-3 bg-black dark:bg-white text-white dark:text-black font-medium text-sm uppercase tracking-wide disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
        >
          {isLoading ? '...' : 'Subscribe'}
        </motion.button>
      </div>
      {message && (
        <p className={`text-sm ${message.type === 'success' ? 'text-black dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>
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
    <footer className="w-full bg-white dark:bg-black border-t border-gray-200 dark:border-gray-800">
      {/* Pre-footer CTA Band */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="bg-black dark:bg-white py-12 md:py-16"
      >
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            {/* Left: Text Content */}
            <div className={`${isRTL ? 'text-right lg:text-left' : 'text-left'}`}>
              <h3 className="text-2xl md:text-3xl font-bold text-white dark:text-black mb-4">
                Join Sportify Club
              </h3>
              <p className="text-gray-300 dark:text-gray-700 text-base mb-4">
                Get exclusive access to new releases, special offers, and member-only discounts.
              </p>
            </div>

            {/* Right: Newsletter */}
            <div>
              <NewsletterForm locale={locale} isRTL={isRTL} />
            </div>
          </div>
        </Container>
      </motion.section>

      {/* Main Footer */}
      <div className="w-full bg-white dark:bg-black">
        <Container>
          <div className="py-12 md:py-16">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
              {/* Sportify */}
              <div className={`lg:col-span-1 ${isRTL ? 'text-right lg:text-left' : 'text-left'}`}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 border border-black dark:border-white flex items-center justify-center">
                    <span className="text-sm">S</span>
                  </div>
                  <h3 className="text-xl font-bold text-black dark:text-white">Sportify</h3>
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-6 leading-relaxed">
                  Your premium destination for authentic athletic footwear and sports gear.
                </p>
                
                {/* Social Icons */}
                <div className={`flex gap-3 ${isRTL ? 'justify-end lg:justify-start' : 'justify-start'}`}>
                  <a
                    href="#"
                    className="text-black dark:text-white hover:text-gray-600 dark:hover:text-gray-400 transition-colors"
                    aria-label="Instagram"
                  >
                    <InstagramIcon />
                  </a>
                  <a
                    href="#"
                    className="text-black dark:text-white hover:text-gray-600 dark:hover:text-gray-400 transition-colors"
                    aria-label="Facebook"
                  >
                    <FacebookIcon />
                  </a>
                  <a
                    href="#"
                    className="text-black dark:text-white hover:text-gray-600 dark:hover:text-gray-400 transition-colors"
                    aria-label="TikTok"
                  >
                    <TikTokIcon />
                  </a>
                </div>
              </div>

              {/* Shop */}
              <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
                <h4 className="text-sm font-bold text-black dark:text-white uppercase tracking-wide mb-4">Shop</h4>
                <ul className="space-y-2">
                  {['New Arrivals', 'Best Sellers', 'Brands', 'Sale'].map((item) => (
                    <li key={item}>
                      <Link
                        href={`/${locale}?filter=${item.toLowerCase().replace(/\s+/g, '-')}`}
                        className="text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors text-sm"
                      >
                        {item}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Support */}
              <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
                <h4 className="text-sm font-bold text-black dark:text-white uppercase tracking-wide mb-4">Support</h4>
                <ul className="space-y-2 mb-4">
                  {[
                    { label: 'Returns', href: `/${locale}/returns` },
                    { label: 'Shipping', href: `/${locale}/shipping` },
                    { label: 'Track Order', href: `/${locale}/track` },
                    { label: 'Contact', href: `/${locale}/contact` },
                  ].map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className="text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors text-sm"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
                  <p className="text-xs text-gray-500 dark:text-gray-500 uppercase tracking-wide mb-2">Support Hours</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Mon-Fri: 9AM-6PM<br />
                    Sat-Sun: 10AM-4PM
                  </p>
                </div>
              </div>

              {/* Company */}
              <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
                <h4 className="text-sm font-bold text-black dark:text-white uppercase tracking-wide mb-4">Company</h4>
                <ul className="space-y-2">
                  {[
                    { label: 'About Us', href: `/${locale}/about` },
                    { label: 'Careers', href: `/${locale}/careers` },
                    { label: 'Privacy', href: `/${locale}/privacy` },
                    { label: 'Terms', href: `/${locale}/terms` },
                  ].map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className="text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors text-sm"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Container>
      </div>

      {/* Bottom Bar */}
      <div className="w-full border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-black">
        <Container>
          <div className={`py-6 flex flex-col md:flex-row justify-between items-center gap-4 ${isRTL ? 'md:flex-row-reverse' : ''}`}>
            {/* Copyright */}
            <div className={`text-gray-600 dark:text-gray-400 text-sm ${isRTL ? 'text-right' : 'text-left'}`}>
              © {currentYear} <span className="font-bold text-black dark:text-white">Sportify</span>. All rights reserved.
            </div>

            {/* Links */}
            <div className={`flex items-center gap-4 text-sm ${isRTL ? 'flex-row-reverse' : ''}`}>
              <Link
                href={`/${locale}/terms`}
                className="text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors"
              >
                Terms
              </Link>
              <span className="text-gray-300 dark:text-gray-700">|</span>
              <Link
                href={`/${locale}/privacy`}
                className="text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors"
              >
                Privacy
              </Link>
            </div>
          </div>
        </Container>
      </div>
    </footer>
  )
}
