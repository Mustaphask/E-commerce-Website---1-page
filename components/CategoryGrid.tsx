'use client'

import { useState, useEffect } from 'react'
import { getTranslations, type Locale } from '@/lib/i18n'

interface Category {
  id: number
  name: string
  image: string | null
  createdAt: string
}

interface CategoryGridProps {
  locale: Locale
  selectedCategory: number | null
  onCategorySelect: (categoryId: number | null) => void
}

export function CategoryGrid({ locale, selectedCategory, onCategorySelect }: CategoryGridProps) {
  const t = getTranslations(locale)
  const isRTL = locale === 'ar'
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await fetch('/api/categories')
      if (!response.ok) {
        throw new Error('Failed to load categories')
      }
      const data = await response.json()
      setCategories(data.categories || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load categories')
      console.error('Error loading categories:', err)
    } finally {
      setIsLoading(false)
    }
  }

  // Category icon mapping
  const getCategoryIcon = (categoryName: string) => {
    const name = categoryName.toLowerCase()
    if (name.includes('cloth') || name.includes('shoe') || name.includes('wear') || name.includes('fashion')) return '👕'
    if (name.includes('electron') || name.includes('phone') || name.includes('laptop') || name.includes('tech')) return '📱'
    if (name.includes('accessor') || name.includes('mobile') || name.includes('gadget')) return '🎧'
    if (name.includes('home') || name.includes('decor')) return '🏠'
    if (name.includes('beauty') || name.includes('cosmetic')) return '💄'
    if (name.includes('sport') || name.includes('fitness')) return '⚽'
    return '📦'
  }

  if (isLoading) {
    return (
      <section className="py-12 bg-white dark:bg-black">
        <div className="container mx-auto px-4">
          <h2 className={`text-4xl font-extrabold mb-10 text-black dark:text-white ${isRTL ? 'text-right' : 'text-left'}`}>
            {t?.home?.categories ?? "Shop by Category"}
          </h2>
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#06b6d4]"></div>
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="py-12 bg-white dark:bg-black">
        <div className="container mx-auto px-4">
          <h2 className={`text-4xl font-extrabold mb-10 text-black dark:text-white ${isRTL ? 'text-right' : 'text-left'}`}>
            {t?.home?.categories ?? "Shop by Category"}
          </h2>
          <div className={`text-center py-12 text-red-600 dark:text-red-400 ${isRTL ? 'text-right' : 'text-left'}`}>
            {error}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-12 bg-white dark:bg-black">
      <div className="container mx-auto px-4">
        <h2 className={`text-4xl font-extrabold mb-10 text-black dark:text-white ${isRTL ? 'text-right' : 'text-left'}`}>
          {t?.home?.categories ?? "Shop by Category"}
        </h2>
        {categories.length === 0 ? (
          <div className={`text-center py-12 text-gray-500 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>
            No categories available. Admin can add categories from the admin panel.
          </div>
        ) : (
          <div className={`flex flex-wrap justify-center gap-4 md:gap-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => onCategorySelect(selectedCategory === category.id ? null : category.id)}
                className={`group relative flex flex-col items-center justify-center w-28 h-28 md:w-36 md:h-36 rounded-2xl border-2 transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 overflow-hidden ${
                  selectedCategory === category.id
                    ? 'border-[#06b6d4] bg-[#06b6d4]/10 dark:bg-[#06b6d4]/20 shadow-xl scale-105 ring-4 ring-[#06b6d4]/30'
                    : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-[#06b6d4]/50'
                }`}
              >
                <div className={`absolute inset-0 bg-[#06b6d4]/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl ${selectedCategory === category.id ? 'opacity-100' : ''}`}></div>
                {category.image ? (
                  <>
                    <img
                      src={category.image}
                      alt={category.name}
                      className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
                    <div className="relative z-10 flex flex-col items-center justify-end h-full pb-2">
                      <h3 className={`text-xs md:text-sm font-bold text-center px-2 text-white drop-shadow-lg`}>
                        {category.name}
                      </h3>
                    </div>
                  </>
                ) : (
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="text-4xl md:text-5xl mb-2 transform group-hover:scale-110 transition-transform duration-300">
                      {getCategoryIcon(category.name)}
                    </div>
                    <h3 className={`text-xs md:text-sm font-bold text-center px-2 ${selectedCategory === category.id ? 'text-[#06b6d4]' : 'text-black dark:text-white'} group-hover:text-[#06b6d4] transition-colors`}>
                      {category.name}
                    </h3>
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
