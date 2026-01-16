'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { usePathname } from 'next/navigation'
import type { Locale } from '@/lib/i18n'

interface UserMenuProps {
  locale: Locale
  isRTL?: boolean
}

export function UserMenu({ locale, isRTL = false }: UserMenuProps) {
  const { user, logout } = useAuth()
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  if (!user) {
    return (
      <Link
        href={`/${locale}/auth/login`}
        className="px-4 py-2 rounded-xl bg-[#06b6d4] hover:bg-[#0891b2] text-black font-bold transition-all shadow-lg hover:shadow-xl hover:shadow-[#06b6d4]/30"
      >
        Sign in
      </Link>
    )
  }

  return (
    <div className="relative" ref={menuRef}>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:border-[#06b6d4] hover:shadow-lg hover:shadow-[#06b6d4]/20 transition-all"
      >
        <div className="w-8 h-8 rounded-full bg-[#06b6d4] flex items-center justify-center text-black font-bold text-sm">
          {user.name?.[0]?.toUpperCase() || 'U'}
        </div>
        <span className="hidden md:block text-sm font-semibold text-black dark:text-white">
          {user.name || 'User'}
        </span>
        <span className="text-gray-400">▼</span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={`absolute ${isRTL ? 'left-0' : 'right-0'} top-full mt-2 w-56 bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden z-50`}
          >
            <div className="p-2">
              <Link
                href={`/${locale}/profile`}
                onClick={() => setIsOpen(false)}
                className="block px-4 py-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 transition-all"
              >
                👤 Profile
              </Link>
              <Link
                href={`/${locale}/orders`}
                onClick={() => setIsOpen(false)}
                className="block px-4 py-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 transition-all"
              >
                📦 Orders
              </Link>
              {user.role === 'ADMIN' && (
                <Link
                  href={`/${locale}/admin`}
                  onClick={() => setIsOpen(false)}
                  className="block px-4 py-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-[#06b6d4] font-semibold transition-all"
                >
                  ⚙️ Admin Panel
                </Link>
              )}
              {user.role === 'SHOP' && (
                <Link
                  href={`/${locale}/dashboard`}
                  onClick={() => setIsOpen(false)}
                  className="block px-4 py-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-[#06b6d4] font-semibold transition-all"
                >
                  📊 Dashboard
                </Link>
              )}
              <div className="border-t border-gray-200 dark:border-gray-800 my-2"></div>
              <button
                onClick={() => {
                  logout()
                  setIsOpen(false)
                }}
                className="w-full text-left px-4 py-3 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 transition-all"
              >
                🚪 Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
