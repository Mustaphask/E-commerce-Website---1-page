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
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [editName, setEditName] = useState('')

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

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await apiFetch('/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name: newCategoryName }),
      })
      setNewCategoryName('')
      setShowAddForm(false)
      await loadCategories()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to create category')
    }
  }

  const handleUpdateCategory = async (categoryId: number) => {
    try {
      await apiFetch(`/admin/categories/${categoryId}`, {
        method: 'PUT',
        body: JSON.stringify({ name: editName }),
      })
      setEditingCategory(null)
      await loadCategories()
    } catch (err) {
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
              <form onSubmit={handleCreateCategory} className="flex gap-4">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Category name"
                  required
                  className="flex-1 input-field"
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-[#06b6d4] hover:bg-[#0891b2] text-black font-bold rounded-xl"
                >
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white font-bold rounded-xl"
                >
                  Cancel
                </button>
              </form>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
              <div key={category.id} className="card p-6">
                {editingCategory?.id === category.id ? (
                  <div className="space-y-4">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full input-field"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdateCategory(category.id)}
                        className="flex-1 py-2 bg-[#06b6d4] hover:bg-[#0891b2] text-black font-bold rounded-lg"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingCategory(null)}
                        className="flex-1 py-2 bg-gray-500 hover:bg-gray-600 text-white font-bold rounded-lg"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h3 className="text-xl font-bold text-black dark:text-white mb-2">{category.name}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      {category.productCount} products
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingCategory(category)
                          setEditName(category.name)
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
