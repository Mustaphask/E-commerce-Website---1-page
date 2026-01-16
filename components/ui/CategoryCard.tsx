'use client'

import { motion } from 'framer-motion'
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
  const getCategoryIcon = (categoryName: string) => {
    const name = categoryName.toLowerCase()
    if (name.includes('shoe') || name.includes('sneaker') || name.includes('footwear')) return '👟'
    if (name.includes('cloth') || name.includes('wear') || name.includes('fashion') || name.includes('apparel')) return '👕'
    if (name.includes('electron') || name.includes('tech')) return '📱'
    if (name.includes('sport') || name.includes('fitness') || name.includes('athletic')) return '⚽'
    if (name.includes('accessor')) return '🎧'
    return '🏃'
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ scale: 1.05, y: -4 }}
      whileTap={{ scale: 0.95 }}
    >
      <button
        onClick={onClick}
        className={`group relative w-full h-48 md:h-56 rounded-2xl overflow-hidden border-2 transition-all duration-300 ${
          isSelected
            ? 'border-[#06b6d4] ring-4 ring-[#06b6d4]/30 shadow-xl'
            : 'border-gray-200 dark:border-gray-800 hover:border-[#06b6d4]/50'
        }`}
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
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
            <div className="absolute inset-0 flex items-end p-4">
              <div className="w-full">
                <h3 className="text-white font-bold text-lg md:text-xl mb-2 drop-shadow-lg">
                  {category.name}
                </h3>
                <motion.div
                  initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
                  whileHover={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-2 text-white text-sm font-semibold"
                >
                  <span>Shop Now</span>
                  <span className="text-xl">{isRTL ? '←' : '→'}</span>
                </motion.div>
              </div>
            </div>
          </>
        ) : (
          <div className="relative w-full h-full bg-gradient-to-br from-[#06b6d4]/10 to-[#06b6d4]/5 dark:from-[#06b6d4]/20 dark:to-[#06b6d4]/10 flex flex-col items-center justify-center">
            <div className="text-5xl md:text-6xl mb-3 transform group-hover:scale-110 transition-transform duration-300">
              {getCategoryIcon(category.name)}
            </div>
            <h3 className={`text-base md:text-lg font-bold ${isSelected ? 'text-[#06b6d4]' : 'text-black dark:text-white'} group-hover:text-[#06b6d4] transition-colors`}>
              {category.name}
            </h3>
          </div>
        )}
      </button>
    </motion.div>
  )
}
