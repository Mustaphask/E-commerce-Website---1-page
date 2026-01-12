'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { ProtectedRole } from '@/components/ProtectedRole'
import { useAuth } from '@/context/AuthContext'
import { getTranslations, type Locale } from '@/lib/i18n'

export default function AdminDashboard() {
  const pathname = usePathname()
  const locale = (pathname.split('/')[1] || 'en') as Locale
  const { user } = useAuth()
  const isRTL = locale === 'ar'

  return (
    <ProtectedRole roles={['ADMIN']}>
      <div className="min-h-screen bg-white dark:bg-black py-12 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="mb-8">
            <h1 className={`text-5xl font-extrabold text-black dark:text-white mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
              Admin Control Panel
            </h1>
            <p className={`text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>
              Welcome, {user?.name}. Manage your entire e-commerce platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Users Management */}
            <Link
              href={`/${locale}/admin/users`}
              className="card p-6 hover:border-[#06b6d4] transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-[#06b6d4]/10 rounded-xl flex items-center justify-center group-hover:bg-[#06b6d4]/20 transition-colors">
                  <span className="text-3xl">👥</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-black dark:text-white mb-1">Users</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Manage all users and roles</p>
                </div>
              </div>
            </Link>

            {/* Products Management */}
            <Link
              href={`/${locale}/admin/products`}
              className="card p-6 hover:border-[#06b6d4] transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-[#06b6d4]/10 rounded-xl flex items-center justify-center group-hover:bg-[#06b6d4]/20 transition-colors">
                  <span className="text-3xl">📦</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-black dark:text-white mb-1">Products</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Manage products and inventory</p>
                </div>
              </div>
            </Link>

            {/* Orders Management */}
            <Link
              href={`/${locale}/admin/orders`}
              className="card p-6 hover:border-[#06b6d4] transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-[#06b6d4]/10 rounded-xl flex items-center justify-center group-hover:bg-[#06b6d4]/20 transition-colors">
                  <span className="text-3xl">📋</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-black dark:text-white mb-1">Orders</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">View and manage all orders</p>
                </div>
              </div>
            </Link>

            {/* Categories Management */}
            <Link
              href={`/${locale}/admin/categories`}
              className="card p-6 hover:border-[#06b6d4] transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-[#06b6d4]/10 rounded-xl flex items-center justify-center group-hover:bg-[#06b6d4]/20 transition-colors">
                  <span className="text-3xl">🏷️</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-black dark:text-white mb-1">Categories</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Manage product categories</p>
                </div>
              </div>
            </Link>

            {/* Contact Messages */}
            <Link
              href={`/${locale}/admin/contact`}
              className="card p-6 hover:border-[#06b6d4] transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-[#06b6d4]/10 rounded-xl flex items-center justify-center group-hover:bg-[#06b6d4]/20 transition-colors">
                  <span className="text-3xl">✉️</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-black dark:text-white mb-1">Contact Messages</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">View customer inquiries</p>
                </div>
              </div>
            </Link>

            {/* Analytics */}
            <div className="card p-6 border-gray-200 dark:border-gray-800 opacity-60">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center">
                  <span className="text-3xl">📊</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-black dark:text-white mb-1">Analytics</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Coming soon</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRole>
  )
}
