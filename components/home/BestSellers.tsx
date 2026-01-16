'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ProductCard } from '@/components/ui/ProductCard'
import { ProductCardSkeleton } from '@/components/ui/ProductCardSkeleton'
import type { Locale } from '@/lib/i18n'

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

  const bestSellers = products.slice(0, 6)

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
            Best Sellers
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Top-rated products loved by our customers
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Promotional Card */}
          <motion.div
            initial={{ opacity: 0, x: isRTL ? 50 : -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-1 relative h-full min-h-[400px] rounded-3xl overflow-hidden bg-gradient-to-br from-[#06b6d4] to-[#0891b2] p-8 flex flex-col justify-between shadow-2xl"
          >
            <div>
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-6xl mb-4"
              >
                🏆
              </motion.div>
              <h3 className="text-3xl md:text-4xl font-black text-black mb-4">
                Best Sellers This Week
              </h3>
              <p className="text-black/80 text-lg font-medium mb-6">
                Discover the most popular products chosen by thousands of customers
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-6 py-4 bg-black text-white font-bold rounded-xl text-lg shadow-xl hover:shadow-2xl transition-all"
            >
              View All →
            </motion.button>
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
          </motion.div>

          {/* Best Seller Products Grid */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {isLoading ? (
              [...Array(4)].map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))
            ) : bestSellers.length === 0 ? (
              <div className={`col-span-2 text-center py-12 text-gray-500 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>
                No products found
              </div>
            ) : (
              bestSellers.slice(0, 4).map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  locale={locale}
                  isRTL={isRTL}
                  index={index}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
