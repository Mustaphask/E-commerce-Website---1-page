'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useCart } from '@/context/CartContext'
import { getTranslations, type Locale } from '@/lib/i18n'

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

interface ProductGridProps {
  locale: Locale
  selectedCategory: number | null
}

export function ProductGrid({ locale, selectedCategory }: ProductGridProps) {
  const t = getTranslations(locale)
  const { addToCart } = useCart()
  const isRTL = locale === 'ar'
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await fetch('/api/products')
      if (!response.ok) {
        throw new Error('Failed to load products')
      }
      const data = await response.json()
      setProducts(data.products || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products')
      console.error('Error loading products:', err)
    } finally {
      setIsLoading(false)
    }
  }

  // Product image helper
  const getProductImage = (product: Product) => {
    if (product.image) {
      // Ensure uploads paths are absolute (not relative to locale)
      if (product.image.startsWith('/uploads/')) {
        return product.image;
      }
      // If it's already a full URL, return as is
      if (product.image.startsWith('http://') || product.image.startsWith('https://')) {
        return product.image;
      }
      // Otherwise, treat as relative path
      return product.image;
    }
    // Premium placeholder images
    return 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop';
  };

  const filteredProducts = selectedCategory
    ? products.filter((p) => p.category?.id === selectedCategory)
    : products

  if (isLoading) {
    return (
      <section className="py-16 bg-white dark:bg-black">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#06b6d4]"></div>
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="py-16 bg-white dark:bg-black">
        <div className="container mx-auto px-4">
          <div className={`text-center py-12 text-red-600 dark:text-red-400 ${isRTL ? 'text-right' : 'text-left'}`}>
            {error}
          </div>
        </div>
      </section>
    )
  }

  if (filteredProducts.length === 0) {
    return (
      <section className="py-16 bg-white dark:bg-black">
        <div className="container mx-auto px-4">
          <div className={`text-center py-12 text-gray-500 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>
            {t?.home?.noProducts ?? "No products found"}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-16 bg-white dark:bg-black">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="product-card p-0 group"
            >
              {/* Product Image Container */}
              <Link href={`/${locale}/products/${product.id}`}>
                <div className="product-card-image h-64 relative group">
                  <img 
                    src={getProductImage(product)} 
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center">
                    <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity font-semibold text-sm">
                      Quick View
                    </span>
                  </div>
                  {/* Badge */}
                  {product.stockQty > 0 && (
                    <div className="absolute top-3 right-3 bg-[#06b6d4] text-black text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                      NEW
                    </div>
                  )}
                  {product.stockQty === 0 && (
                    <div className="absolute top-3 right-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                      SOLD OUT
                    </div>
                  )}
                </div>
              </Link>
              
              {/* Product Info */}
              <div className="p-5 bg-white dark:bg-gray-900">
                {product.category && (
                  <div className="mb-2">
                    <span className="text-xs px-2 py-1 bg-[#06b6d4]/10 text-[#06b6d4] rounded-full font-medium">
                      {product.category.name}
                    </span>
                  </div>
                )}
                <Link href={`/${locale}/products/${product.id}`}>
                  <h3 className={`text-base font-bold mb-2 text-black dark:text-white ${isRTL ? 'text-right' : 'text-left'} group-hover:text-[#06b6d4] transition-colors line-clamp-2`}>
                    {product.name}
                  </h3>
                </Link>
                <p className={`text-xs text-gray-600 dark:text-gray-400 mb-3 line-clamp-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {product.description || 'Premium quality product'}
                </p>
                <div className={`flex items-center justify-between mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <div className="text-xl font-extrabold text-[#06b6d4]">
                    ${product.price.toFixed(2)}
                  </div>
                  {product.stockQty > 0 ? (
                    <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                      In Stock
                    </span>
                  ) : (
                    <span className="text-xs text-red-600 dark:text-red-400 font-medium">
                      Out of Stock
                    </span>
                  )}
                </div>
                <button
                  onClick={() => addToCart({
                    productId: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.image || undefined,
                    qty: 1,
                  })}
                  disabled={product.stockQty === 0}
                  className="w-full py-3 px-4 bg-[#06b6d4] hover:bg-[#0891b2] disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold rounded-xl transition-all shadow-lg hover:shadow-xl hover:shadow-[#06b6d4]/30 transform hover:-translate-y-1 flex items-center justify-center gap-2"
                >
                  <span>🛒</span>
                  <span>{product.stockQty === 0 ? 'Out of Stock' : 'Add to Cart'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
