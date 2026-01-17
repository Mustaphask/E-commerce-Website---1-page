'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ProductCard } from '@/components/ui/ProductCard'
import { ProductCardSkeleton } from '@/components/ui/ProductCardSkeleton'
import { getTranslations, type Locale } from '@/lib/i18n'
import { Container } from '@/components/layout/Container'

interface Product {
  id: number
  name: string
  description: string | null
  price: number
  image: string | null
  stockQty: number
  isActive: boolean
  category: {
    id: number
    name: string
  } | null
}

interface FeaturedProductsProps {
  locale: Locale
  selectedCategory: number | null
}

export function FeaturedProducts({ locale, selectedCategory }: FeaturedProductsProps) {
  const t = getTranslations(locale)
  const isRTL = locale === 'ar'
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/products')
      if (!response.ok) throw new Error('Failed to load products')
      const data = await response.json()
      setProducts(data.products || [])
    } catch (err) {
      console.error('Error loading products:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const filteredProducts = selectedCategory
    ? products.filter((p) => p.category?.id === selectedCategory)
    : products

  const displayProducts = filteredProducts.slice(0, 8)

  return (
    <section id="products" className="w-full py-16 md:py-20 bg-gray-50 dark:bg-gray-950">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className={`mb-12 ${isRTL ? 'text-right' : 'text-left'}`}
        >
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-black dark:text-white">
            {selectedCategory ? 'Category Products' : 'Featured Products'}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-base">
            {selectedCategory 
              ? 'Discover amazing products in this category' 
              : 'Handpicked products just for you'}
          </p>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : displayProducts.length === 0 ? (
          <div className={`text-center py-12 text-gray-500 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>
            {t?.home?.noProducts ?? "No products found"}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                locale={locale}
                isRTL={isRTL}
                index={index}
              />
            ))}
          </div>
        )}
      </Container>
    </section>
  )
}
