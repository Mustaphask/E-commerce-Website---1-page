'use client'

import { useState, useEffect } from 'react'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { getTranslations, type Locale } from '@/lib/i18n'
import { useAuth } from '@/context/AuthContext'

export default function LoginPage() {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const locale = (pathname.split('/')[1] || 'en') as Locale
  const t = getTranslations(locale)
  const isRTL = locale === 'ar'
  const { login, user } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showSuccess, setShowSuccess] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      const redirect = searchParams.get('redirect') || `/${locale}`
      router.push(redirect)
    }
  }, [user, router, locale, searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setApiError(null)

    if (!email || !password) {
      setApiError('Please enter your email and password.')
      return
    }

    try {
      setIsSubmitting(true)
      await login(email, password)
      setShowSuccess(true)
      setTimeout(() => {
        setShowSuccess(false)
        const redirect = searchParams.get('redirect') || `/${locale}`
        router.push(redirect)
      }, 1500)
    } catch (error) {
      console.error('Login error:', error)
      setApiError(error instanceof Error ? error.message : 'Login failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {showSuccess && (
          <div
            className={`mb-4 p-4 bg-green-100 dark:bg-green-900 border border-green-400 dark:border-green-700 text-green-700 dark:text-green-300 rounded-lg ${
              isRTL ? 'text-right' : 'text-left'
            }`}
          >
            {t.auth.login.success}
          </div>
        )}
        {apiError && (
          <div
            className={`mb-4 p-4 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 rounded-lg ${
              isRTL ? 'text-right' : 'text-left'
            }`}
          >
            {apiError}
          </div>
        )}

        <div className="card p-8 md:p-10 relative overflow-hidden border-2 border-[#06b6d4]/30">
          {/* Decorative gradient background */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#06b6d4]/10 rounded-full blur-3xl"></div>
          <div className="relative z-10">
            <div className="mb-6">
              <h1 className={`text-4xl font-extrabold mb-2 text-black dark:text-white ${isRTL ? 'text-right' : 'text-left'}`}>
                {t.auth.login.title}
              </h1>
              <div className="h-1 w-20 bg-[#06b6d4] rounded-full"></div>
            </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className={`block text-sm font-medium text-black dark:text-white mb-2 ${isRTL ? 'text-right' : 'text-left'}`}
              >
                {t.auth.login.emailOrMobile}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={`input-field ${isRTL ? 'text-right' : 'text-left'}`}
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className={`block text-sm font-medium text-black dark:text-white mb-2 ${isRTL ? 'text-right' : 'text-left'}`}
              >
                {t.auth.login.password}
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className={`input-field ${isRTL ? 'text-right' : 'text-left'}`}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-[#06b6d4] hover:bg-[#0891b2] disabled:opacity-70 disabled:cursor-not-allowed text-black font-bold rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              {isSubmitting ? 'Logging in...' : t.auth.login.submit}
            </button>
          </form>

          <p className={`mt-8 text-center text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>
            {t.auth.login.noAccount}{' '}
            <Link
              href={`/${locale}/auth/signup`}
              className="text-[#06b6d4] hover:text-[#22d3ee] font-semibold transition-colors"
            >
              {t.auth.login.signupLink}
            </Link>
          </p>
          </div>
        </div>
      </div>
    </div>
  )
}

