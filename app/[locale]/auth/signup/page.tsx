'use client'

import { useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { getTranslations, type Locale } from '@/lib/i18n'

export default function SignupPage() {
  const pathname = usePathname()
  const router = useRouter()
  const locale = (pathname.split('/')[1] || 'en') as Locale
  const t = getTranslations(locale)
  const isRTL = locale === 'ar'

  const [formData, setFormData] = useState({
    fullName: '',
    mobile: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [showSuccess, setShowSuccess] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
    // Clear error when user starts typing
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: '',
      })
    }
  }

  const validate = () => {
    const newErrors: Record<string, string> = {}

    if (formData.password.length < 8) {
      newErrors.password = t.auth.signup.passwordMinLength
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = t.auth.signup.passwordMismatch
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    setApiError(null)

    if (!validate()) {
      return
    }

    try {
      setIsSubmitting(true)

      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.fullName,
          mobile: formData.mobile,
          email: formData.email || undefined,
          password: formData.password,
        }),
      })

      // Read response as text first to handle both JSON and HTML
      const responseText = await response.text()
      
      // Log response details for debugging
      if (!response.ok) {
        console.error('Signup API Error - Status:', response.status)
        console.error('Signup API Error - Response (first 400 chars):', responseText.substring(0, 400))
      }

      // Try to parse as JSON
      let data;
      try {
        data = JSON.parse(responseText)
      } catch (parseError) {
        // If response is HTML (error page), show a helpful message
        console.error('Signup API returned non-JSON response:', parseError)
        setApiError(`Server returned an error page (status ${response.status}). Check server logs for details.`)
        return
      }

      if (!response.ok) {
        setApiError(data?.error || 'Something went wrong. Please try again.')
        return
      }

      // Success - handle auto-login if token/user provided
      if (data.token && data.user && typeof window !== 'undefined') {
        // Store token and user in localStorage for auto-login
        localStorage.setItem('auth_token', data.token)
        // Reload page to trigger AuthContext to load user
        window.location.href = `/${locale}`
        return
      }

      // Fallback: show success message and redirect
      setShowSuccess(true)
      setTimeout(() => {
        setShowSuccess(false)
        router.push(`/${locale}`)
      }, 1500)
    } catch (error) {
      console.error('Signup error:', error)
      setApiError('Network error. Please check your connection and try again.')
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
            {t.auth.signup.success}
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
                {t.auth.signup.title}
              </h1>
              <div className="h-1 w-20 bg-[#06b6d4] rounded-full"></div>
            </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="fullName"
                className={`block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}
              >
                {t.auth.signup.fullName}
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                value={formData.fullName}
                onChange={handleChange}
                required
                className={`input-field ${isRTL ? 'text-right' : 'text-left'}`}
              />
            </div>

            <div>
              <label
                htmlFor="mobile"
                className={`block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}
              >
                {t.auth.signup.mobile}
              </label>
              <input
                id="mobile"
                name="mobile"
                type="tel"
                value={formData.mobile}
                onChange={handleChange}
                required
                className={`input-field ${isRTL ? 'text-right' : 'text-left'}`}
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className={`block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}
              >
                {t.auth.signup.email}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className={`input-field ${isRTL ? 'text-right' : 'text-left'}`}
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className={`block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}
              >
                {t.auth.signup.password}
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                required
                className={`w-full px-4 py-3 rounded-xl border ${
                  errors.password
                    ? 'border-red-500'
                    : 'border-gray-300 dark:border-gray-600'
                } bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                  isRTL ? 'text-right' : 'text-left'
                }`}
              />
              {errors.password && (
                <p className={`mt-1 text-sm text-red-600 dark:text-red-400 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {errors.password}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className={`block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}
              >
                {t.auth.signup.confirmPassword}
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                className={`w-full px-4 py-3 rounded-xl border ${
                  errors.confirmPassword
                    ? 'border-red-500'
                    : 'border-gray-300 dark:border-gray-600'
                } bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                  isRTL ? 'text-right' : 'text-left'
                }`}
              />
              {errors.confirmPassword && (
                <p className={`mt-1 text-sm text-red-600 dark:text-red-400 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-[#06b6d4] hover:bg-[#0891b2] disabled:opacity-70 disabled:cursor-not-allowed text-black font-bold rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              {isSubmitting ? 'Creating account...' : t.auth.signup.submit}
            </button>
          </form>

          <p className={`mt-8 text-center text-gray-600 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>
            {t.auth.signup.haveAccount}{' '}
            <Link
              href={`/${locale}/auth/login`}
              className="text-blue-600 hover:text-purple-600 dark:text-blue-400 dark:hover:text-purple-400 font-semibold transition-colors"
            >
              {t.auth.signup.loginLink}
            </Link>
          </p>
          </div>
        </div>
      </div>
    </div>
  )
}

