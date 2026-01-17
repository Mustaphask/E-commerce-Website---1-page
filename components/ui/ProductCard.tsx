'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { useCart } from '@/context/CartContext'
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

interface ProductCardProps {
  product: Product
  locale: Locale
  isRTL?: boolean
  index?: number
}

export function ProductCard({ product, locale, isRTL = false, index = 0 }: ProductCardProps) {
  const { addToCart } = useCart()
  const [isHovered, setIsHovered] = useState(false)

  const getProductImage = () => {
    if (product.image) {
      if (product.image.startsWith('/uploads/')) {
        return product.image
      }
      if (product.image.startsWith('http://') || product.image.startsWith('https://')) {
        return product.image
      }
      return product.image
    }
    return 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop'
  }

  const isOutOfStock = product.stockQty === 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      whileHover={{ y: -4 }}
      className="group bg-white dark:bg-black border border-gray-200 dark:border-gray-800 overflow-hidden transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Container */}
      <Link href={`/${locale}/products/${product.id}`} className="block relative h-64 md:h-72 overflow-hidden bg-gray-100 dark:bg-gray-900">
        <img
          src={getProductImage()}
          alt={product.name}
          className={`w-full h-full object-cover transition-transform duration-500 ${isHovered ? 'scale-105' : 'scale-100'}`}
          onError={(e) => {
            e.currentTarget.src = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop'
          }}
        />
        
        {/* Badge - Minimal Black Outline */}
        {product.stockQty > 0 && (
          <div className="absolute top-4 left-4 z-10">
            <span className="px-3 py-1 bg-white dark:bg-black border border-black dark:border-white text-black dark:text-white text-xs font-medium uppercase tracking-wide">
              New
            </span>
          </div>
        )}
        {isOutOfStock && (
          <div className="absolute top-4 left-4 z-10">
            <span className="px-3 py-1 bg-white dark:bg-black border border-gray-400 dark:border-gray-500 text-gray-500 dark:text-gray-400 text-xs font-medium uppercase tracking-wide">
              Sold Out
            </span>
          </div>
        )}
      </Link>

      {/* Product Info */}
      <div className="p-4 md:p-6">
        {/* Category */}
        {product.category && (
          <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2 block">
            {product.category.name}
          </span>
        )}

        {/* Product Name */}
        <Link href={`/${locale}/products/${product.id}`}>
          <h3 className={`text-base font-medium mb-2 text-black dark:text-white ${isRTL ? 'text-right' : 'text-left'} group-hover:underline transition-all`}>
            {product.name}
          </h3>
        </Link>

        {/* Price */}
        <div className={`flex items-center justify-between mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <div className="text-lg font-medium text-black dark:text-white">
            ${product.price.toFixed(2)}
          </div>
          {!isOutOfStock && (
            <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              In Stock
            </span>
          )}
        </div>

        {/* Add to Cart Button */}
        <motion.button
          whileHover={{ opacity: 0.8 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => addToCart({
            productId: product.id,
            name: product.name,
            price: product.price,
            image: product.image || undefined,
            qty: 1,
          })}
          disabled={isOutOfStock}
          className={`w-full py-3 px-4 border border-black dark:border-white bg-black dark:bg-white text-white dark:text-black font-medium text-sm uppercase tracking-wide transition-all ${
            isOutOfStock
              ? 'opacity-50 cursor-not-allowed border-gray-400 dark:border-gray-500 bg-gray-100 dark:bg-gray-900 text-gray-500 dark:text-gray-400'
              : 'hover:bg-white dark:hover:bg-black hover:text-black dark:hover:text-white'
          }`}
        >
          {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
        </motion.button>
      </div>
    </motion.div>
  )
}
