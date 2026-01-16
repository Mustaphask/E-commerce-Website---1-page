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
  const [isWishlisted, setIsWishlisted] = useState(false)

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
  const rating = 4.5 // Placeholder rating

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      whileHover={{ y: -8 }}
      className="group relative bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-2xl hover:shadow-[#06b6d4]/10 transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Container */}
      <Link href={`/${locale}/products/${product.id}`} className="block relative h-64 md:h-72 overflow-hidden bg-gray-100 dark:bg-gray-800">
        <img
          src={getProductImage()}
          alt={product.name}
          className={`w-full h-full object-cover transition-transform duration-500 ${isHovered ? 'scale-110' : 'scale-100'}`}
          onError={(e) => {
            e.currentTarget.src = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop'
          }}
        />
        
        {/* Gradient Overlay on Hover */}
        <div className={`absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2 z-10">
          {product.stockQty > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="bg-[#06b6d4] text-black text-xs font-bold px-3 py-1 rounded-full shadow-lg"
            >
              NEW
            </motion.span>
          )}
          {isOutOfStock && (
            <span className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
              SOLD OUT
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={(e) => {
            e.preventDefault()
            setIsWishlisted(!isWishlisted)
          }}
          className={`absolute top-3 right-3 z-10 p-2 rounded-full backdrop-blur-md transition-all ${
            isWishlisted 
              ? 'bg-red-500 text-white' 
              : 'bg-white/90 dark:bg-gray-900/90 text-gray-700 dark:text-gray-300'
          } opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
          aria-label="Add to wishlist"
        >
          <span className="text-lg">{isWishlisted ? '❤️' : '🤍'}</span>
        </motion.button>

        {/* Quick View Overlay */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 10 }}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10"
        >
          <Link
            href={`/${locale}/products/${product.id}`}
            className="px-6 py-2 bg-white dark:bg-gray-900 text-black dark:text-white font-semibold rounded-full shadow-lg hover:bg-[#06b6d4] hover:text-black transition-all text-sm"
          >
            Quick View →
          </Link>
        </motion.div>
      </Link>

      {/* Product Info */}
      <div className="p-5">
        {/* Category Badge */}
        {product.category && (
          <span className="text-xs px-2 py-1 bg-[#06b6d4]/10 dark:bg-[#06b6d4]/20 text-[#06b6d4] rounded-full font-medium mb-2 inline-block">
            {product.category.name}
          </span>
        )}

        {/* Product Name */}
        <Link href={`/${locale}/products/${product.id}`}>
          <h3 className={`text-base font-bold mb-1 text-black dark:text-white ${isRTL ? 'text-right' : 'text-left'} group-hover:text-[#06b6d4] transition-colors line-clamp-2`}>
            {product.name}
          </h3>
        </Link>

        {/* Rating Stars */}
        <div className={`flex items-center gap-1 mb-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <div className="flex text-yellow-400">
            {[...Array(5)].map((_, i) => (
              <span key={i} className={i < Math.floor(rating) ? 'text-yellow-400' : 'text-gray-300'}>
                ★
              </span>
            ))}
          </div>
          <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">({rating})</span>
        </div>

        {/* Price */}
        <div className={`flex items-center justify-between mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <div className="text-2xl font-extrabold text-[#06b6d4]">
            ${product.price.toFixed(2)}
          </div>
          {!isOutOfStock && (
            <span className="text-xs text-green-600 dark:text-green-400 font-medium">
              In Stock
            </span>
          )}
        </div>

        {/* Add to Cart Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => addToCart({
            productId: product.id,
            name: product.name,
            price: product.price,
            image: product.image || undefined,
            qty: 1,
          })}
          disabled={isOutOfStock}
          className={`w-full py-3 px-4 rounded-xl font-bold transition-all ${
            isOutOfStock
              ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
              : 'bg-[#06b6d4] hover:bg-[#0891b2] text-black shadow-lg hover:shadow-xl hover:shadow-[#06b6d4]/30'
          } flex items-center justify-center gap-2`}
        >
          <span>🛒</span>
          <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
        </motion.button>
      </div>
    </motion.div>
  )
}
