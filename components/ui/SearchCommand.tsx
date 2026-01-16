'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { usePathname, useRouter } from 'next/navigation'
import type { Locale } from '@/lib/i18n'

interface SearchCommandProps {
  locale: Locale
  isRTL?: boolean
}

export function SearchCommand({ locale, isRTL = false }: SearchCommandProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const router = useRouter()
  const pathname = usePathname()

  const quickLinks = [
    { label: 'New Arrivals', href: `/${locale}?filter=new` },
    { label: 'Running', href: `/${locale}?category=running` },
    { label: 'Training', href: `/${locale}?category=training` },
    { label: 'Sale', href: `/${locale}?filter=sale` },
  ]

  const brands = ['Nike', 'Adidas', 'New Balance', 'Asics', 'Puma', 'Reebok']

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setIsOpen(true)
      }
      if (e.key === 'Escape') {
        setIsOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <>
      {/* Search Trigger Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setIsOpen(true)}
        className={`flex-1 max-w-2xl mx-4 md:mx-8 relative group ${isRTL ? 'flex-row-reverse' : ''}`}
      >
        <div className="w-full px-6 py-3 pl-12 rounded-xl border-2 border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 hover:border-[#06b6d4]/50 transition-all text-left flex items-center justify-between">
          <span className="text-gray-400 dark:text-gray-500 text-sm">
            Search products, brands...
          </span>
          <span className="hidden md:flex items-center gap-1 text-xs text-gray-400 dark:text-gray-500 bg-gray-200 dark:bg-gray-800 px-2 py-1 rounded">
            <kbd className="text-xs">Ctrl</kbd>
            <span>+</span>
            <kbd className="text-xs">K</kbd>
          </span>
        </div>
        <span className={`absolute top-1/2 -translate-y-1/2 ${isRTL ? 'right-4' : 'left-4'} text-[#06b6d4] text-lg`}>
          🔍
        </span>
      </motion.button>

      {/* Command Palette Modal */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ duration: 0.2 }}
              className="fixed top-20 left-1/2 -translate-x-1/2 w-full max-w-2xl mx-4 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 z-50 overflow-hidden"
            >
              {/* Search Input */}
              <div className="p-4 border-b border-gray-200 dark:border-gray-800">
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products, brands, categories..."
                    autoFocus
                    className={`w-full px-6 py-4 pl-12 rounded-xl border-2 border-[#06b6d4] bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#06b6d4] ${
                      isRTL ? 'text-right pr-12 pl-6' : 'text-left'
                    }`}
                  />
                  <span className={`absolute top-1/2 -translate-y-1/2 ${isRTL ? 'right-4' : 'left-4'} text-[#06b6d4] text-lg`}>
                    🔍
                  </span>
                </div>
              </div>

              {/* Quick Links */}
              <div className="p-4 border-b border-gray-200 dark:border-gray-800">
                <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-3">
                  Quick Links
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {quickLinks.map((link) => (
                    <motion.button
                      key={link.label}
                      whileHover={{ x: isRTL ? -4 : 4, scale: 1.02 }}
                      onClick={() => {
                        router.push(link.href)
                        setIsOpen(false)
                      }}
                      className={`px-4 py-2 ${isRTL ? 'text-right' : 'text-left'} rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 transition-all`}
                    >
                      {link.label} {isRTL ? '←' : '→'}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Brands */}
              <div className="p-4">
                <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-3">
                  Top Brands
                </h4>
                <div className="flex flex-wrap gap-2">
                  {brands.map((brand) => (
                    <motion.button
                      key={brand}
                      whileHover={{ scale: 1.05, y: -2 }}
                      onClick={() => {
                        router.push(`/${locale}?brand=${brand.toLowerCase()}`)
                        setIsOpen(false)
                      }}
                      className="px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-[#06b6d4] hover:text-black rounded-full text-sm font-semibold transition-all"
                    >
                      {brand}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Close Hint */}
              <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                  Press <kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded">ESC</kbd> to close
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
