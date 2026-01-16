'use client'

import { motion } from 'framer-motion'
import type { Locale } from '@/lib/i18n'

interface TopBrandsProps {
  locale: Locale
  isRTL?: boolean
}

const brands = [
  { name: 'Nike', logo: '✓' },
  { name: 'Adidas', logo: '✕' },
  { name: 'New Balance', logo: 'N' },
  { name: 'Asics', logo: 'A' },
  { name: 'Puma', logo: 'P' },
  { name: 'Reebok', logo: 'R' },
]

export function TopBrands({ locale, isRTL = false }: TopBrandsProps) {
  return (
    <section className="py-12 bg-gray-50 dark:bg-gray-950 border-y border-gray-200 dark:border-gray-800">
      <div className="container mx-auto px-4 max-w-7xl">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className={`mb-8 ${isRTL ? 'text-right' : 'text-left'}`}
        >
          <h3 className="text-xl md:text-2xl font-bold text-black dark:text-white mb-2">
            Top Brands
          </h3>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Shop authentic products from trusted brands
          </p>
        </motion.div>

        <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6 lg:gap-8">
          {brands.map((brand, index) => (
            <motion.button
              key={brand.name}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              whileHover={{ scale: 1.1, y: -4 }}
              whileTap={{ scale: 0.95 }}
              className="px-6 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-800 rounded-xl hover:border-[#06b6d4] hover:shadow-lg transition-all font-bold text-black dark:text-white"
            >
              {brand.name}
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  )
}
