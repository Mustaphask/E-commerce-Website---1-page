'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { ProtectedRole } from '@/components/ProtectedRole'
import { apiFetch } from '@/lib/api'
import { getTranslations, type Locale } from '@/lib/i18n'

interface User {
  id: number
  name: string
  email: string | null
  mobile: string
  role: 'CUSTOMER' | 'SHOP' | 'ADMIN'
  createdAt: string
  updatedAt: string
}

export default function AdminUsersPage() {
  const pathname = usePathname()
  const locale = (pathname.split('/')[1] || 'en') as Locale
  const isRTL = locale === 'ar'
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [newRole, setNewRole] = useState<'CUSTOMER' | 'SHOP' | 'ADMIN'>('CUSTOMER')

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const data = await apiFetch<{ users: User[] }>('/admin/users')
      setUsers(data.users)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users')
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateRole = async (userId: number) => {
    try {
      await apiFetch(`/admin/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify({ role: newRole }),
      })
      await loadUsers()
      setEditingUser(null)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update user role')
    }
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-red-500/20 text-red-600 dark:text-red-400 border-red-500/30'
      case 'SHOP':
        return 'bg-blue-500/20 text-blue-600 dark:text-blue-400 border-blue-500/30'
      default:
        return 'bg-gray-500/20 text-gray-600 dark:text-gray-400 border-gray-500/30'
    }
  }

  if (isLoading) {
    return (
      <ProtectedRole roles={['ADMIN']}>
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#06b6d4] mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading users...</p>
          </div>
        </div>
      </ProtectedRole>
    )
  }

  return (
    <ProtectedRole roles={['ADMIN']}>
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
                Users Management
              </h1>
              <p className={`text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>
                Manage all users and their roles
              </p>
            </div>
            <div className="text-2xl font-bold text-[#06b6d4]">
              {users.length} Users
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/30 border-2 border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 rounded-xl">
              {error}
            </div>
          )}

          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-black dark:bg-gray-900">
                  <tr>
                    <th className={`px-6 py-4 text-left text-sm font-bold text-white ${isRTL ? 'text-right' : 'text-left'}`}>ID</th>
                    <th className={`px-6 py-4 text-left text-sm font-bold text-white ${isRTL ? 'text-right' : 'text-left'}`}>Name</th>
                    <th className={`px-6 py-4 text-left text-sm font-bold text-white ${isRTL ? 'text-right' : 'text-left'}`}>Email</th>
                    <th className={`px-6 py-4 text-left text-sm font-bold text-white ${isRTL ? 'text-right' : 'text-left'}`}>Mobile</th>
                    <th className={`px-6 py-4 text-left text-sm font-bold text-white ${isRTL ? 'text-right' : 'text-left'}`}>Role</th>
                    <th className={`px-6 py-4 text-left text-sm font-bold text-white ${isRTL ? 'text-right' : 'text-left'}`}>Created</th>
                    <th className={`px-6 py-4 text-left text-sm font-bold text-white ${isRTL ? 'text-right' : 'text-left'}`}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
                      <td className="px-6 py-4 text-sm text-black dark:text-white">{user.id}</td>
                      <td className="px-6 py-4 text-sm font-medium text-black dark:text-white">{user.name}</td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{user.email || 'N/A'}</td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{user.mobile}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold border ${getRoleBadgeColor(user.role)}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        {editingUser?.id === user.id ? (
                          <div className="flex items-center gap-2">
                            <select
                              value={newRole}
                              onChange={(e) => setNewRole(e.target.value as any)}
                              className="px-3 py-1 rounded-lg border-2 border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-black dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#06b6d4]"
                            >
                              <option value="CUSTOMER">CUSTOMER</option>
                              <option value="SHOP">SHOP</option>
                              <option value="ADMIN">ADMIN</option>
                            </select>
                            <button
                              onClick={() => handleUpdateRole(user.id)}
                              className="px-3 py-1 bg-[#06b6d4] hover:bg-[#0891b2] text-black text-sm font-bold rounded-lg"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingUser(null)}
                              className="px-3 py-1 bg-gray-500 hover:bg-gray-600 text-white text-sm font-bold rounded-lg"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setEditingUser(user)
                              setNewRole(user.role)
                            }}
                            className="px-4 py-2 bg-[#06b6d4] hover:bg-[#0891b2] text-black text-sm font-bold rounded-lg"
                          >
                            Edit Role
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRole>
  )
}
