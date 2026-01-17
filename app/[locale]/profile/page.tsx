'use client'

import { useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { apiFetch } from '@/lib/api'
import { Container } from '@/components/layout/Container'
import type { Locale } from '@/lib/i18n'

export default function ProfilePage() {
  const router = useRouter()
  const pathname = usePathname()
  const locale = (pathname.split('/')[1] || 'en') as Locale
  const { user, loadUser } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    address: '',
  })

  useEffect(() => {
    if (!user) {
      router.push(`/${locale}/auth/login`)
      return
    }

    // Load user profile data
    loadProfile()
  }, [user])

  const loadProfile = async () => {
    try {
      setIsLoading(true)
      const response = await apiFetch<{ user: any }>('/users/profile', {
        method: 'GET',
        requireAuth: true,
      })

      if (response && response.user) {
        setFormData({
          name: response.user.name || '',
          email: response.user.email || '',
          mobile: response.user.mobile || '',
          address: response.user.address || '',
        })
      }
    } catch (err) {
      console.error('Error loading profile:', err)
      setError('Failed to load profile data')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setIsSaving(true)

    try {
      const response = await apiFetch<{ message: string; user: any }>('/users/profile', {
        method: 'PUT',
        body: JSON.stringify(formData),
        requireAuth: true,
      })

      if (response && response.user) {
        setSuccess('Profile updated successfully')
        // Reload user data in auth context
        await loadUser()
        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(null), 3000)
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update profile')
    } finally {
      setIsSaving(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-black py-16">
        <Container>
          <div className="max-w-2xl mx-auto">
            <div className="animate-pulse space-y-6">
              <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded w-1/3"></div>
              <div className="h-64 bg-gray-200 dark:bg-gray-800 rounded"></div>
            </div>
          </div>
        </Container>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black py-16">
      <Container>
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-black dark:text-white mb-2">
              Profile
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Manage your account information and address
            </p>
          </div>

          {/* Messages */}
          {error && (
            <div className="mb-6 p-4 border border-gray-300 dark:border-gray-700 bg-white dark:bg-black">
              <p className="text-sm text-gray-600 dark:text-gray-400">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 border border-black dark:border-white bg-white dark:bg-black">
              <p className="text-sm text-black dark:text-white">{success}</p>
            </div>
          )}

          {/* Profile Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-black dark:text-white mb-2 uppercase tracking-wide">
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 bg-white dark:bg-black text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white transition-colors"
                placeholder="Enter your full name"
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-black dark:text-white mb-2 uppercase tracking-wide">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 bg-white dark:bg-black text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white transition-colors"
                placeholder="Enter your email (optional)"
              />
            </div>

            {/* Mobile */}
            <div>
              <label htmlFor="mobile" className="block text-sm font-medium text-black dark:text-white mb-2 uppercase tracking-wide">
                Mobile Number
              </label>
              <input
                type="tel"
                id="mobile"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 bg-white dark:bg-black text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white transition-colors"
                placeholder="Enter your mobile number"
              />
            </div>

            {/* Address */}
            <div>
              <label htmlFor="address" className="block text-sm font-medium text-black dark:text-white mb-2 uppercase tracking-wide">
                Address
              </label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 bg-white dark:bg-black text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white transition-colors resize-none"
                placeholder="Enter your address (saved for future purchases)"
              />
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Your address will be saved and used for future orders
              </p>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={isSaving}
                className="w-full py-3 px-6 bg-black dark:bg-white text-white dark:text-black font-medium text-sm uppercase tracking-wide hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>

          {/* Account Info */}
          <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
            <h2 className="text-lg font-medium text-black dark:text-white mb-4">
              Account Information
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Account Type:</span>
                <span className="text-black dark:text-white uppercase tracking-wide">{user.role}</span>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </div>
  )
}
