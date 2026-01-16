'use client'

import { useState, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ProtectedRole } from '@/components/ProtectedRole'
import { apiFetch } from '@/lib/api'
import { getTranslations, type Locale } from '@/lib/i18n'

interface Category {
  id: number
  name: string
}

export default function EditProductPage() {
  const pathname = usePathname()
  const router = useRouter()
  const locale = (pathname.split('/')[1] || 'en') as Locale
  const isRTL = locale === 'ar'
  const productId = pathname.split('/').pop()
  
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    stockQty: '0',
    categoryId: '',
    isActive: true,
  })

  useEffect(() => {
    if (productId) {
      loadProduct()
      loadCategories()
    }
  }, [productId])

  const loadProduct = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const data = await apiFetch<{ product: any }>(`/products/${productId}`)
      const product = data.product
      setFormData({
        name: product.name || '',
        description: product.description || '',
        price: product.price?.toString() || '',
        image: product.image || '',
        stockQty: product.stockQty?.toString() || '0',
        categoryId: product.category?.id?.toString() || '',
        isActive: product.isActive !== false,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load product')
    } finally {
      setIsLoading(false)
    }
  }

  const loadCategories = async () => {
    try {
      const data = await apiFetch<{ categories: Category[] }>('/admin/categories')
      setCategories(data.categories)
    } catch (err) {
      console.error('Failed to load categories:', err)
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) {
      console.log('No file selected')
      return
    }

    console.log('File selected:', file.name, file.type, file.size)

    // Validate file type
    if (!file.type || !file.type.startsWith('image/')) {
      setError('Please select an image file')
      return
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5MB')
      return
    }

    try {
      setIsUploading(true)
      setError(null)

      const uploadFormData = new FormData()
      uploadFormData.append('file', file)

      console.log('Uploading file to /api/upload...')
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: uploadFormData,
      })

      const data = await response.json()
      console.log('Upload response:', response.status, data)

      if (response.ok && data.url) {
        setFormData((prev) => ({ ...prev, image: data.url }))
        console.log('Image uploaded successfully:', data.url)
      } else {
        const errorMsg = data.error || 'Failed to upload image'
        setError(errorMsg)
        console.error('Upload failed:', errorMsg)
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to upload image'
      setError(errorMsg)
      console.error('Upload error:', err)
    } finally {
      setIsUploading(false)
      // Reset the file input so the same file can be selected again
      e.target.value = ''
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setIsSaving(true)
      setError(null)

      const payload: any = {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        price: parseFloat(formData.price),
        stockQty: parseInt(formData.stockQty) || 0,
        categoryId: formData.categoryId ? parseInt(formData.categoryId) : null,
        isActive: formData.isActive,
      }
      
      // Only include image if it exists and is not empty
      if (formData.image && formData.image.trim()) {
        payload.image = formData.image.trim()
      } else {
        payload.image = null
      }

      console.log('Updating product with payload:', payload)

      await apiFetch(`/products/${productId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      })

      router.push(`/${locale}/admin/products`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update product')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <ProtectedRole roles={['ADMIN', 'SHOP']}>
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#06b6d4] mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading product...</p>
          </div>
        </div>
      </ProtectedRole>
    )
  }

  return (
    <ProtectedRole roles={['ADMIN', 'SHOP']}>
      <div className="min-h-screen bg-white dark:bg-black py-12 px-4">
        <div className="container mx-auto max-w-4xl">
          <Link
            href={`/${locale}/admin/products`}
            className="text-[#06b6d4] hover:text-[#0891b2] mb-4 inline-block font-medium"
          >
            ← Back to Products
          </Link>

          <h1 className={`text-5xl font-extrabold text-black dark:text-white mb-8 ${isRTL ? 'text-right' : 'text-left'}`}>
            Edit Product
          </h1>

          {error && (
            <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/30 border-2 border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 rounded-xl">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="card p-8 space-y-6">
            <div>
              <label className="block text-sm font-bold text-black dark:text-white mb-2">
                Product Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="input-field"
                placeholder="Enter product name"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-black dark:text-white mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                className="input-field"
                placeholder="Enter product description"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-black dark:text-white mb-2">
                  Price ($) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
                  className="input-field"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-black dark:text-white mb-2">
                  Stock Quantity
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.stockQty}
                  onChange={(e) => setFormData({ ...formData, stockQty: e.target.value })}
                  className="input-field"
                  placeholder="0"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-black dark:text-white mb-2">
                Category
              </label>
              <select
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                className="input-field"
              >
                <option value="">No Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-black dark:text-white mb-2">
                Product Image
              </label>
              
              {/* File Upload */}
              <div className="mb-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={isUploading}
                  className="hidden"
                  id="image-upload"
                />
                <label 
                  htmlFor="image-upload"
                  className="btn-secondary inline-block cursor-pointer text-center disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isUploading ? 'Uploading...' : '📤 Upload Image from Device'}
                </label>
                <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                  Supported: All image formats (Max 5MB)
                </p>
              </div>

              {/* Image Preview */}
              {formData.image && (
                <div className="mt-4">
                  <img
                    src={formData.image}
                    alt="Preview"
                    className="w-32 h-32 object-cover rounded-xl border-2 border-gray-300 dark:border-gray-700"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, image: '' })}
                    className="mt-2 text-sm text-red-600 dark:text-red-400 hover:underline"
                  >
                    Remove image
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="w-4 h-4 rounded border-gray-300 dark:border-gray-700"
              />
              <label htmlFor="isActive" className="text-sm font-medium text-black dark:text-white">
                Product is Active (visible on website)
              </label>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={isSaving}
                className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
              <Link
                href={`/${locale}/admin/products`}
                className="px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white font-bold rounded-xl"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </ProtectedRole>
  )
}
