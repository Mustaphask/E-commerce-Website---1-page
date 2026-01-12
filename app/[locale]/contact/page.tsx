'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import type { Locale } from '@/lib/i18n'

export default function ContactPage() {
  const pathname = usePathname()
  const locale = (pathname.split('/')[1] || 'en') as Locale
  const isRTL = locale === 'ar'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    if (!name || !email || !message) {
      setError('Please fill in all fields.')
      return
    }

    try {
      setIsSubmitting(true)
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      })

      // Read response as text first to handle both JSON and HTML
      const responseText = await response.text()
      
      // Log response details for debugging
      if (!response.ok) {
        console.error('Contact API Error - Status:', response.status)
        console.error('Contact API Error - Response (first 400 chars):', responseText.substring(0, 400))
      }

      // Try to parse as JSON
      let data;
      try {
        data = JSON.parse(responseText)
      } catch (parseError) {
        // If response is HTML (error page), show a helpful message
        console.error('Contact API returned non-JSON response:', parseError)
        setError(`Server returned an error page (status ${response.status}). Check server logs for details.`)
        return
      }

      if (!response.ok) {
        setError(data?.error || 'Something went wrong. Please try again.')
        return
      }

      setSuccess(true)
      setName('')
      setEmail('')
      setMessage('')
    } catch (err) {
      console.error('Contact error:', err)
      setError('Network error. Please check your connection and try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-xl">
        {success && (
          <div
            className={`mb-4 p-4 bg-green-100 dark:bg-green-900 border border-green-400 dark:border-green-700 text-green-700 dark:text-green-300 rounded-lg ${
              isRTL ? 'text-right' : 'text-left'
            }`}
          >
            Thank you for contacting us. We will get back to you soon.
          </div>
        )}
        {error && (
          <div
            className={`mb-4 p-4 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 rounded-lg ${
              isRTL ? 'text-right' : 'text-left'
            }`}
          >
            {error}
          </div>
        )}

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 md:p-10 border border-gray-200 dark:border-gray-700 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-full blur-3xl" />
          <div className="relative z-10">
            <div className="mb-6">
              <h1
                className={`text-3xl md:text-4xl font-extrabold mb-2 text-gray-900 dark:text-white ${
                  isRTL ? 'text-right' : 'text-left'
                }`}
              >
                Contact Us
              </h1>
              <p
                className={`text-gray-600 dark:text-gray-400 mb-4 ${
                  isRTL ? 'text-right' : 'text-left'
                }`}
              >
                Have a question or need help? Send us a message.
              </p>
              <div className="h-1 w-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="name"
                  className={`block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 ${
                    isRTL ? 'text-right' : 'text-left'
                  }`}
                >
                  Name
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    isRTL ? 'text-right' : 'text-left'
                  }`}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className={`block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 ${
                    isRTL ? 'text-right' : 'text-left'
                  }`}
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    isRTL ? 'text-right' : 'text-left'
                  }`}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className={`block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 ${
                    isRTL ? 'text-right' : 'text-left'
                  }`}
                >
                  Message
                </label>
                <textarea
                  id="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none h-32 ${
                    isRTL ? 'text-right' : 'text-left'
                  }`}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-70 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

