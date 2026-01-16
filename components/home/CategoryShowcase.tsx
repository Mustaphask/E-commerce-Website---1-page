'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { CategoryCard } from '@/components/ui/CategoryCard'
import { CategoryCardSkeleton } from '@/components/ui/CategoryCardSkeleton'
import { getTranslations, type Locale } from '@/lib/i18n'

interface Category {
  id: number
  name: string
  image: string | null
  createdAt: string
}

interface CategoryShowcaseProps {
  locale: Locale
  selectedCategory: number | null
  onCategorySelect: (categoryId: number | null) => void
}

export function CategoryShowcase({ locale, selectedCategory, onCategorySelect }: CategoryShowcaseProps) {
  const t = getTranslations(locale)
  const isRTL = locale === 'ar'
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/categories')
      if (!response.ok) throw new Error('Failed to load categories')
      const data = await response.json()
      setCategories(data.categories || [])
    } catch (err) {
      console.error('Error loading categories:', err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section className="py-16 md:py-20 bg-white dark:bg-black">
      <div className="container mx-auto px-4 max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className={`mb-12 ${isRTL ? 'text-right' : 'text-left'}`}
        >
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black mb-4 text-black dark:text-white">
            {t?.home?.categories ?? "Shop by Category"}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Discover our curated collections
          </p>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {[...Array(8)].map((_, i) => (
              <CategoryCardSkeleton key={i} />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className={`text-center py-12 text-gray-500 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>
            No categories available
          </div>
        ) : (
          <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
            {categories.map((category, index) => (
              <CategoryCard
                key={category.id}
                category={category}
                locale={locale}
                isRTL={isRTL}
                isSelected={selectedCategory === category.id}
                onClick={() => onCategorySelect(selectedCategory === category.id ? null : category.id)}
                index={index}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
