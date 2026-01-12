'use client'

import { usePathname, useRouter } from 'next/navigation'
import type { Locale } from '@/lib/i18n'

export function LanguageSwitcher() {
  const pathname = usePathname()
  const router = useRouter()

  const currentLocale = pathname.split('/')[1] as Locale
  const otherLocale: Locale = currentLocale === 'en' ? 'ar' : 'en'

  const switchLanguage = () => {
    const newPath = pathname.replace(`/${currentLocale}`, `/${otherLocale}`)
    router.push(newPath)
  }

  return (
    <button
      onClick={switchLanguage}
      className="px-4 py-2 rounded-xl bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 hover:from-gray-200 hover:to-gray-300 dark:hover:from-gray-700 dark:hover:to-gray-600 transition-all font-semibold text-sm shadow-sm hover:shadow-md transform hover:scale-105"
      aria-label="Switch language"
    >
      {otherLocale.toUpperCase()}
    </button>
  )
}

