'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { ProtectedRole } from '@/components/ProtectedRole'
import { apiFetch } from '@/lib/api'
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
  createdAt: string
  updatedAt: string
}

export default function AdminProductsPage() {
  const pathname = usePathname()
  const locale = (pathname.split('/')[1] || 'en') as Locale
  const isRTL = locale === 'ar'
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    loadProducts()
  }, [showAll])

  const loadProducts = async () => {
    try {
      setIsLoading(true)
      setError(null)
      // Use admin endpoint to get all products including inactive
      const data = await apiFetch<{ products: Product[] }>('/admin/products')
      // If showAll is false, filter to show only active products
      const filtered = showAll ? data.products : data.products.filter(p => p.isActive)
      setProducts(filtered)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (productId: number) => {
    if (!confirm('Are you sure you want to delete this product? It will be deactivated.')) return
    try {
      await apiFetch(`/products/${productId}`, {
        method: 'DELETE',
      })
      await loadProducts()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete product')
    }
  }

  const handleToggleActive = async (productId: number, currentStatus: boolean) => {
    try {
      await apiFetch(`/products/${productId}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive: !currentStatus }),
      })
      await loadProducts()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update product')
    }
  }

  if (isLoading) {
    return (
      <ProtectedRole roles={['ADMIN', 'SHOP']}>
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#06b6d4] mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading products...</p>
          </div>
        </div>
      </ProtectedRole>
    )
  }

  return (
    <ProtectedRole roles={['ADMIN', 'SHOP']}>
      <div className="min-h-screen bg-white dark:bg-black py-12 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <Link
                href={`/${locale}/admin`}
                className="text-[#06b6d4] hover:text-[#0891b2] mb-4 inline-block font-medium"
              >
                ← Back to Dashboard
              </Link>
              <h1 className={`text-5xl font-extrabold text-black dark:text-white mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                Products Management
              </h1>
              <p className={`text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>
                Manage all products and inventory
              </p>
            </div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm text-black dark:text-white">
                <input
                  type="checkbox"
                  checked={showAll}
                  onChange={(e) => setShowAll(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 dark:border-gray-700"
                />
                Show All
              </label>
              <Link
                href={`/${locale}/admin/products/new`}
                className="px-4 py-2 bg-[#06b6d4] hover:bg-[#0891b2] text-black font-bold rounded-xl"
              >
                + Add Product
              </Link>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/30 border-2 border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 rounded-xl">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <div key={product.id} className="card p-6">
                <div className="mb-4 h-48 bg-black rounded-xl overflow-hidden">
                  {product.image ? (
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl">📦</div>
                  )}
                </div>
                <h3 className="text-lg font-bold text-black dark:text-white mb-2">{product.name}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">{product.description}</p>
                <div className="flex items-center justify-between mb-4">
                  <div className="text-xl font-extrabold text-[#06b6d4]">${product.price.toFixed(2)}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Stock: {product.stockQty}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${product.isActive ? 'bg-green-500/20 text-green-600 dark:text-green-400' : 'bg-red-500/20 text-red-600 dark:text-red-400'}`}>
                    {product.isActive ? 'Active' : 'Inactive'}
                  </span>
                  {product.category && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-500/20 text-gray-600 dark:text-gray-400">
                      {product.category.name}
                    </span>
                  )}
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => handleToggleActive(product.id, product.isActive)}
                    className={`flex-1 py-2 px-4 rounded-lg font-bold text-sm ${
                      product.isActive
                        ? 'bg-red-500/20 text-red-600 dark:text-red-400 hover:bg-red-500/30'
                        : 'bg-green-500/20 text-green-600 dark:text-green-400 hover:bg-green-500/30'
                    }`}
                  >
                    {product.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <Link
                    href={`/${locale}/admin/products/${product.id}`}
                    className="flex-1 py-2 px-4 bg-[#06b6d4] hover:bg-[#0891b2] text-black font-bold rounded-lg text-center text-sm"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(product.id)}
                    className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-bold rounded-lg text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {products.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-600 dark:text-gray-400">No products found</p>
            </div>
          )}
        </div>
      </div>
    </ProtectedRole>
  )
}
