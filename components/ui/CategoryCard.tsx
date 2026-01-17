'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import type { Locale } from '@/lib/i18n'

interface Category {
  id: number
  name: string
  image: string | null
  createdAt: string
}

interface CategoryCardProps {
  category: Category
  locale: Locale
  isRTL?: boolean
  isSelected?: boolean
  onClick: () => void
  index?: number
}

export function CategoryCard({ category, locale, isRTL = false, isSelected = false, onClick, index = 0 }: CategoryCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ y: -2 }}
      className="group relative h-64 md:h-80 overflow-hidden bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800"
    >
      {category.image ? (
        <>
          <img
            src={category.image}
            alt={category.name}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/60 transition-all duration-300"></div>
          <div className="absolute inset-0 flex items-end p-6">
            <div className="w-full">
              <h3 className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-xl md:text-2xl font-medium mb-2">
                {category.name}
              </h3>
              <Link
                href={`/${locale}?category=${category.id}`}
                className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-sm uppercase tracking-wide underline"
                onClick={(e) => {
                  e.stopPropagation()
                  onClick()
                }}
              >
                Shop Now
              </Link>
            </div>
          </div>
        </>
      ) : (
        <div className="relative w-full h-full flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900">
          <h3 className="text-black dark:text-white text-lg md:text-xl font-medium group-hover:underline transition-all">
            {category.name}
          </h3>
        </div>
      )}
    </motion.div>
  )
}
