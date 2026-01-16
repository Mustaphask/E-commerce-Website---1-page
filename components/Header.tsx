'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import { LanguageSwitcher } from './LanguageSwitcher'
import { ThemeToggle } from './ThemeToggle'
import { getTranslations, type Locale } from '@/lib/i18n'

export function Header() {
  const pathname = usePathname()
  const locale = (pathname.split('/')[1] || 'en') as Locale
  const t = getTranslations(locale)
  const { cartCount } = useCart()
  const { user, logout } = useAuth()
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const isRTL = locale === 'ar'

  const handleLogout = () => {
    logout()
  }

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-50 bg-white/95 dark:bg-black/95 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-800/50 shadow-lg"
    >
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Top Bar - Welcome Message (Desktop) */}
        {user && (
          <div className={`hidden md:block py-2 border-b border-gray-200/50 dark:border-gray-800/50 ${isRTL ? 'text-right' : 'text-left'}`}>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Welcome back, <span className="text-[#06b6d4] font-semibold">{user.name || 'User'}</span>
            </p>
          </div>
        )}

        {/* Main Header */}
        <div className={`flex items-center gap-4 py-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
          {/* Logo */}
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              href={`/${locale}`}
              className="flex items-center gap-2 text-xl md:text-2xl font-black text-[#06b6d4] hover:text-[#0891b2] transition-all duration-300 tracking-tight flex-shrink-0"
            >
              <span className="text-2xl md:text-3xl">👟</span>
              <span className="hidden sm:inline">SportX</span>
            </Link>
          </motion.div>

          {/* Search Bar - Centered & Prominent */}
          <div className="flex-1 max-w-2xl mx-4 md:mx-8">
            <motion.div
              animate={{ scale: isSearchFocused ? 1.02 : 1 }}
              transition={{ duration: 0.2 }}
              className="relative"
            >
              <input
                type="text"
                placeholder={t?.header?.search ?? "Search products, brands, categories..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                className={`w-full px-6 py-3 pl-12 rounded-xl border-2 ${
                  isSearchFocused 
                    ? 'border-[#06b6d4] bg-white dark:bg-gray-900 shadow-lg shadow-[#06b6d4]/20' 
                    : 'border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50'
                } text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#06b6d4] transition-all ${
                  isRTL ? 'text-right pr-12 pl-6' : 'text-left'
                }`}
              />
              <span className={`absolute top-1/2 -translate-y-1/2 ${isRTL ? 'right-4' : 'left-4'} text-[#06b6d4] text-lg`}>
                🔍
              </span>
              {searchQuery && (
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSearchQuery('')}
                  className={`absolute top-1/2 -translate-y-1/2 ${isRTL ? 'left-4' : 'right-4'} text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors`}
                >
                  ✕
                </motion.button>
              )}
            </motion.div>
          </div>

          {/* Right Side Actions */}
          <div className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
            {/* Language & Theme (Desktop) */}
            <div className="hidden md:flex items-center gap-1 border-r border-gray-200 dark:border-gray-800 pr-2">
              <LanguageSwitcher />
              <ThemeToggle />
            </div>
            
            {/* Wishlist Icon */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="relative p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-900 transition-all"
              aria-label="Wishlist"
            >
              <span className="text-xl md:text-2xl">❤️</span>
            </motion.button>
            
            {/* Cart Icon */}
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <Link
                href={`/${locale}/cart`}
                className="relative p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-900 transition-all"
                aria-label={t?.header?.cart ?? "Cart"}
              >
                <span className="text-xl md:text-2xl">🛒</span>
                {cartCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 bg-[#06b6d4] text-black text-xs font-bold rounded-full w-5 h-5 md:w-6 md:h-6 flex items-center justify-center shadow-lg border-2 border-white dark:border-black"
                  >
                    {cartCount > 99 ? '99+' : cartCount}
                  </motion.span>
                )}
              </Link>
            </motion.div>

            {/* Profile / Auth */}
            {user ? (
              <div className="hidden md:flex items-center gap-2 border-l border-gray-200 dark:border-gray-800 pl-2">
                {/* Admin/Shop Dashboard */}
                {user.role === 'ADMIN' && (
                  <Link
                    href={`/${locale}/admin`}
                    className="px-3 py-2 rounded-lg text-xs font-semibold text-[#06b6d4] hover:bg-gray-100 dark:hover:bg-gray-900 border border-[#06b6d4]/30 hover:border-[#06b6d4] transition-all"
                  >
                    Admin
                  </Link>
                )}
                {user.role === 'SHOP' && (
                  <Link
                    href={`/${locale}/dashboard`}
                    className="px-3 py-2 rounded-lg text-xs font-semibold text-[#06b6d4] hover:bg-gray-100 dark:hover:bg-gray-900 border border-[#06b6d4]/30 hover:border-[#06b6d4] transition-all"
                  >
                    Shop
                  </Link>
                )}
                {/* Profile Button */}
                <button
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-900 transition-all"
                  aria-label="Profile"
                >
                  <span className="text-lg">👤</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="px-3 py-2 rounded-lg text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-900 transition-all font-medium"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2 border-l border-gray-200 dark:border-gray-800 pl-2">
                <Link
                  href={`/${locale}/auth/login`}
                  className="px-4 py-2 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-900 transition-all font-medium"
                >
                  {t?.header?.login ?? "Login"}
                </Link>
                <Link
                  href={`/${locale}/auth/register`}
                  className="px-5 py-2.5 rounded-lg bg-[#06b6d4] hover:bg-[#0891b2] text-black font-bold transition-all shadow-lg hover:shadow-xl hover:shadow-[#06b6d4]/30 transform hover:-translate-y-0.5"
                >
                  {t?.header?.signup ?? "Sign up"}
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-900 transition-all"
              aria-label="Menu"
            >
              <span className="text-2xl">{isMobileMenuOpen ? '✕' : '☰'}</span>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200 dark:border-gray-800 animate-fadeIn">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <LanguageSwitcher />
                <ThemeToggle />
              </div>
              {user ? (
                <>
                  {user.role === 'ADMIN' && (
                    <Link
                      href={`/${locale}/admin`}
                      className="px-4 py-2 rounded-lg text-sm font-semibold text-[#06b6d4] hover:bg-gray-100 dark:hover:bg-gray-900"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      handleLogout()
                      setIsMobileMenuOpen(false)
                    }}
                    className="px-4 py-2 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-900 text-left"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href={`/${locale}/auth/login`}
                    className="px-4 py-2 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-900"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {t?.header?.login ?? "Login"}
                  </Link>
                  <Link
                    href={`/${locale}/auth/register`}
                    className="px-4 py-2 rounded-lg text-sm bg-[#06b6d4] hover:bg-[#0891b2] text-black font-bold"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {t?.header?.signup ?? "Sign up"}
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </motion.header>
  )
}
