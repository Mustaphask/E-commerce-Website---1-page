'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ProductCard } from '@/components/ui/ProductCard'
import { ProductCardSkeleton } from '@/components/ui/ProductCardSkeleton'
import type { Locale } from '@/lib/i18n'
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

interface BestSellersProps {
  locale: Locale
  isRTL?: boolean
}

export function BestSellers({ locale, isRTL = false }: BestSellersProps) {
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

  const bestSellers = products.slice(0, 8)

  return (
    <section className="w-full py-16 md:py-20 bg-white dark:bg-black">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className={`mb-12 ${isRTL ? 'text-right' : 'text-left'}`}
        >
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-black dark:text-white">
            Best Sellers
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-base">
            Top-rated products loved by our customers
          </p>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : bestSellers.length === 0 ? (
          <div className={`text-center py-12 text-gray-500 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>
            No products found
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {bestSellers.map((product, index) => (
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
