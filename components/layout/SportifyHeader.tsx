'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { usePathname } from 'next/navigation'
import { useCart } from '@/context/CartContext'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { ThemeToggle } from '@/components/ThemeToggle'
import { SearchCommand } from '@/components/ui/SearchCommand'
import { UserMenu } from '@/components/ui/UserMenu'
import { IconButton } from '@/components/ui/IconButton'
import { Container } from '@/components/layout/Container'
import type { Locale } from '@/lib/i18n'

export function SportifyHeader() {
  const pathname = usePathname()
  const locale = (pathname.split('/')[1] || 'en') as Locale
  const { cartCount } = useCart()
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState<string | null>(null)
  const isRTL = locale === 'ar'

  const categories = [
    {
      name: 'Running',
      href: `/${locale}?category=running`,
      subcategories: ['Running Shoes', 'Trail Running', 'Marathon', 'Track & Field'],
      brands: ['Nike', 'Adidas', 'Asics', 'New Balance'],
    },
    {
      name: 'Training',
      href: `/${locale}?category=training`,
      subcategories: ['Cross Training', 'Weightlifting', 'Basketball', 'Soccer'],
      brands: ['Nike', 'Puma', 'Reebok', 'Under Armour'],
    },
    {
      name: 'Lifestyle',
      href: `/${locale}?category=lifestyle`,
      subcategories: ['Casual Sneakers', 'Streetwear', 'Retro', 'Limited Edition'],
      brands: ['Nike', 'Adidas', 'Vans', 'Converse'],
    },
    {
      name: 'Clothing',
      href: `/${locale}?category=clothing`,
      subcategories: ['T-Shirts', 'Hoodies', 'Shorts', 'Leggings'],
      brands: ['Nike', 'Adidas', 'Puma', 'Under Armour'],
    },
    {
      name: 'Accessories',
      href: `/${locale}?category=accessories`,
      subcategories: ['Socks', 'Bags', 'Hats', 'Water Bottles'],
      brands: ['Nike', 'Adidas', 'Gymshark', 'Lululemon'],
    },
    {
      name: 'Sale',
      href: `/${locale}?filter=sale`,
      subcategories: ['Up to 50% Off', 'Clearance', 'Last Chance'],
      brands: ['All Brands'],
    },
  ]

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-50 bg-white/80 dark:bg-black/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-800/50 shadow-lg"
    >
      {/* Row 1: Top Utility Bar */}
      <div className="border-b border-gray-200/50 dark:border-gray-800/50 bg-gray-50/50 dark:bg-gray-900/50">
        <Container>
          <div className={`flex items-center justify-between py-2 text-xs ${isRTL ? 'flex-row-reverse' : ''}`}>
            {/* Left: Shipping Messages */}
            <div className={`flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <motion.span
                whileHover={{ scale: 1.05 }}
                className="px-3 py-1 bg-[#06b6d4]/10 dark:bg-[#06b6d4]/20 text-[#06b6d4] rounded-full font-semibold"
              >
                🚚 Free Delivery over $50
              </motion.span>
              <motion.span
                whileHover={{ scale: 1.05 }}
                className="px-3 py-1 bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-full font-semibold"
              >
                ↻ Easy Returns
              </motion.span>
            </div>

            {/* Right: Language, Theme, Support */}
            <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <LanguageSwitcher />
              <ThemeToggle />
              <Link
                href={`/${locale}/contact`}
                className="px-3 py-1 text-gray-600 dark:text-gray-400 hover:text-[#06b6d4] transition-colors font-medium"
              >
                Support
              </Link>
              <motion.a
                whileHover={{ scale: 1.1 }}
                href="tel:+1234567890"
                className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-800 transition-all"
                aria-label="Phone"
              >
                📞
              </motion.a>
              <motion.a
                whileHover={{ scale: 1.1 }}
                href="https://wa.me/1234567890"
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-800 transition-all"
                aria-label="WhatsApp"
              >
                💬
              </motion.a>
            </div>
          </div>
        </Container>
      </div>

      {/* Row 2: Main Header */}
      <Container>
        <div className={`flex items-center gap-4 py-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
          {/* Left: Logo + Brand */}
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              href={`/${locale}`}
              className="flex items-center gap-3 flex-shrink-0"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#06b6d4] to-[#0891b2] flex items-center justify-center shadow-lg">
                <span className="text-2xl">👟</span>
              </div>
              <div className={`hidden sm:block ${isRTL ? 'text-right' : 'text-left'}`}>
                <div className="text-xl md:text-2xl font-black text-[#06b6d4] leading-tight">
                  Sportify
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                  Sportswear • Sneakers • Fitness
                </div>
              </div>
            </Link>
          </motion.div>

          {/* Center: Search */}
          <SearchCommand locale={locale} isRTL={isRTL} />

          {/* Right: User, Cart, Wishlist */}
          <div className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <UserMenu locale={locale} isRTL={isRTL} />
            <IconButton
              href={`/${locale}/cart`}
              ariaLabel="Cart"
              badge={cartCount}
            >
              🛒
            </IconButton>
            <IconButton
              href={`/${locale}/wishlist`}
              ariaLabel="Wishlist"
            >
              ❤️
            </IconButton>
          </div>
        </div>
      </Container>

      {/* Mega Menu Bar */}
      <div className="border-t border-gray-200/50 dark:border-gray-800/50 bg-white/50 dark:bg-gray-900/50 hidden lg:block">
        <Container>
          <nav className={`flex items-center gap-1 py-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
            {categories.map((category) => (
              <div
                key={category.name}
                className="relative"
                onMouseEnter={() => setIsMegaMenuOpen(category.name)}
                onMouseLeave={() => setIsMegaMenuOpen(null)}
              >
                <Link
                  href={category.href}
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-[#06b6d4] hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
                >
                  {category.name}
                </Link>

                <AnimatePresence>
                  {isMegaMenuOpen === category.name && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{ duration: 0.2 }}
                      className={`absolute ${isRTL ? 'right-0' : 'left-0'} top-full mt-2 w-96 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden z-40`}
                    >
                      <div className="p-6 grid grid-cols-2 gap-6">
                        {/* Subcategories */}
                        <div>
                          <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-3">
                            Categories
                          </h4>
                          <ul className="space-y-2">
                            {category.subcategories.map((sub) => (
                              <li key={sub}>
                                <Link
                                  href={`${category.href}&sub=${sub.toLowerCase().replace(/\s+/g, '-')}`}
                                  className="block px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 transition-all"
                                >
                                  {sub}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Brands */}
                        <div>
                          <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-3">
                            Top Brands
                          </h4>
                          <ul className="space-y-2">
                            {category.brands.map((brand) => (
                              <li key={brand}>
                                <Link
                                  href={`${category.href}&brand=${brand.toLowerCase()}`}
                                  className="block px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 transition-all"
                                >
                                  {brand}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </nav>
        </Container>
      </div>
    </motion.header>
  )
}
