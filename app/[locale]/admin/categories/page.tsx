'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { ProtectedRole } from '@/components/ProtectedRole'
import { apiFetch } from '@/lib/api'
import { getTranslations, type Locale } from '@/lib/i18n'

interface Category {
  id: number
  name: string
  image: string | null
  productCount: number
  createdAt: string
}

export default function AdminCategoriesPage() {
  const pathname = usePathname()
  const locale = (pathname.split('/')[1] || 'en') as Locale
  const isRTL = locale === 'ar'
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [newCategoryImage, setNewCategoryImage] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [editName, setEditName] = useState('')
  const [editImage, setEditImage] = useState('')

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const data = await apiFetch<{ categories: Category[] }>('/admin/categories')
      setCategories(data.categories)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load categories')
    } finally {
      setIsLoading(false)
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, isEdit: boolean = false) => {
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
        if (isEdit) {
          setEditImage(data.url)
        } else {
          setNewCategoryImage(data.url)
        }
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
      e.target.value = ''
    }
  }

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload: any = { name: newCategoryName.trim() }
      if (newCategoryImage && newCategoryImage.trim()) {
        payload.image = newCategoryImage.trim()
      }

      await apiFetch('/admin/categories', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      setNewCategoryName('')
      setNewCategoryImage('')
      setShowAddForm(false)
      await loadCategories()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to create category')
    }
  }

  const handleUpdateCategory = async (categoryId: number) => {
    try {
      if (!editName || !editName.trim()) {
        alert('Category name is required')
        return
      }

      const payload: any = { 
        name: editName.trim() 
      }
      
      // Include image if it was set (even if empty string, to clear it)
      if (editImage !== undefined) {
        payload.image = editImage && editImage.trim() ? editImage.trim() : null
      }

      console.log('Updating category with payload:', payload)

      await apiFetch(`/admin/categories/${categoryId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      })
      setEditingCategory(null)
      setEditName('')
      setEditImage('')
      await loadCategories()
    } catch (err) {
      console.error('Update category error:', err)
      alert(err instanceof Error ? err.message : 'Failed to update category')
    }
  }

  const handleDeleteCategory = async (categoryId: number) => {
    if (!confirm('Are you sure you want to delete this category?')) return
    try {
      await apiFetch(`/admin/categories/${categoryId}`, {
        method: 'DELETE',
      })
      await loadCategories()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete category')
    }
  }

  if (isLoading) {
    return (
      <ProtectedRole roles={['ADMIN', 'SHOP']}>
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#06b6d4] mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading categories...</p>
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
                Categories Management
              </h1>
              <p className={`text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>
                Manage product categories
              </p>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-4 py-2 bg-[#06b6d4] hover:bg-[#0891b2] text-black font-bold rounded-xl"
            >
              + Add Category
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/30 border-2 border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 rounded-xl">
              {error}
            </div>
          )}

          {showAddForm && (
            <div className="mb-6 card p-6">
              <h3 className="text-xl font-bold text-black dark:text-white mb-4">Add New Category</h3>
              <form onSubmit={handleCreateCategory} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-black dark:text-white mb-2">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="Category name"
                    required
                    className="w-full input-field"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-black dark:text-white mb-2">
                    Category Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, false)}
                    disabled={isUploading}
                    className="hidden"
                    id="new-category-image-upload"
                  />
                  <label 
                    htmlFor="new-category-image-upload"
                    className="btn-secondary inline-block cursor-pointer text-center disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isUploading ? 'Uploading...' : '📤 Upload Image from Device'}
                  </label>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                    Supported: All image formats (Max 5MB)
                  </p>
                  {newCategoryImage && (
                    <div className="mt-4">
                      <img
                        src={newCategoryImage}
                        alt="Preview"
                        className="w-32 h-32 object-cover rounded-xl border-2 border-gray-300 dark:border-gray-700"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setNewCategoryImage('')}
                        className="mt-2 text-sm text-red-600 dark:text-red-400 hover:underline"
                      >
                        Remove image
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    className="px-6 py-3 bg-[#06b6d4] hover:bg-[#0891b2] text-black font-bold rounded-xl"
                  >
                    Create
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false)
                      setNewCategoryName('')
                      setNewCategoryImage('')
                    }}
                    className="px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white font-bold rounded-xl"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
              <div key={category.id} className="card p-6">
                {editingCategory?.id === category.id ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-black dark:text-white mb-2">
                        Category Name *
                      </label>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full input-field"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-bold text-black dark:text-white mb-2">
                        Category Image
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, true)}
                        disabled={isUploading}
                        className="hidden"
                        id={`edit-category-image-upload-${category.id}`}
                      />
                      <label 
                        htmlFor={`edit-category-image-upload-${category.id}`}
                        className="btn-secondary inline-block cursor-pointer text-center disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isUploading ? 'Uploading...' : '📤 Upload Image from Device'}
                      </label>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                        Supported: All image formats (Max 5MB)
                      </p>
                      {editImage && (
                        <div className="mt-4">
                          <img
                            src={editImage}
                            alt="Preview"
                            className="w-32 h-32 object-cover rounded-xl border-2 border-gray-300 dark:border-gray-700"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none'
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => setEditImage('')}
                            className="mt-2 text-sm text-red-600 dark:text-red-400 hover:underline"
                          >
                            Remove image
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdateCategory(category.id)}
                        className="flex-1 py-2 bg-[#06b6d4] hover:bg-[#0891b2] text-black font-bold rounded-lg"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => {
                          setEditingCategory(null)
                          setEditName('')
                          setEditImage('')
                        }}
                        className="flex-1 py-2 bg-gray-500 hover:bg-gray-600 text-white font-bold rounded-lg"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {category.image && (
                      <div className="mb-4 h-32 bg-gray-200 dark:bg-gray-800 rounded-xl overflow-hidden">
                        <img
                          src={category.image}
                          alt={category.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none'
                          }}
                        />
                      </div>
                    )}
                    <h3 className="text-xl font-bold text-black dark:text-white mb-2">{category.name}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      {category.productCount} products
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingCategory(category)
                          setEditName(category.name)
                          setEditImage(category.image || '')
                        }}
                        className="flex-1 py-2 bg-[#06b6d4] hover:bg-[#0891b2] text-black font-bold rounded-lg"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(category.id)}
                        className="flex-1 py-2 bg-red-500 hover:bg-red-600 text-white font-bold rounded-lg"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>

          {categories.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-600 dark:text-gray-400">No categories found</p>
            </div>
          )}
        </div>
      </div>
    </ProtectedRole>
  )
}
