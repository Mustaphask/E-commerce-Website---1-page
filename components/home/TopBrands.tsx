'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import type { Locale } from '@/lib/i18n'
import { Container } from '@/components/layout/Container'

interface TopBrandsProps {
  locale: Locale
  isRTL?: boolean
}

const brands = ['Nike', 'Adidas', 'New Balance', 'Asics', 'Puma', 'Reebok']

export function TopBrands({ locale, isRTL = false }: TopBrandsProps) {
  return (
    <section className="w-full py-10 md:py-12 bg-white dark:bg-black border-y border-gray-200 dark:border-gray-800">
      <Container>
        <div className="flex flex-wrap items-center justify-center gap-6 md:gap-8 lg:gap-12">
          {brands.map((brand, index) => (
            <motion.div
              key={brand}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              whileHover={{ y: -2 }}
            >
              <Link
                href={`/${locale}?brand=${brand.toLowerCase()}`}
                className="text-black dark:text-white hover:text-gray-600 dark:hover:text-gray-400 transition-colors text-sm font-medium uppercase tracking-wide"
              >
                {brand}
              </Link>
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  )
}
