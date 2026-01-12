'use client'

import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'

interface ProtectedRoleProps {
  children: React.ReactNode
  roles: ('CUSTOMER' | 'SHOP' | 'ADMIN')[]
}

export function ProtectedRole({ children, roles }: ProtectedRoleProps) {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        // Extract locale from pathname
        const locale = pathname.split('/')[1] || 'en'
        router.push(`/${locale}/auth/login?redirect=${encodeURIComponent(pathname)}`)
      } else if (!roles.includes(user.role)) {
        // User doesn't have required role, redirect to home
        const locale = pathname.split('/')[1] || 'en'
        router.push(`/${locale}`)
      }
    }
  }, [user, isLoading, roles, router, pathname])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  if (!roles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Access Denied</h1>
          <p className="text-gray-600 dark:text-gray-400">You don't have permission to access this page.</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
