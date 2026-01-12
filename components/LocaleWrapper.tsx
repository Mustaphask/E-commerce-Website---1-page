'use client'

import { useEffect } from 'react'
import type { Locale } from '@/lib/i18n'

interface LocaleWrapperProps {
  locale: Locale
  children: React.ReactNode
}

export function LocaleWrapper({ locale, children }: LocaleWrapperProps) {
  useEffect(() => {
    const html = document.documentElement
    html.setAttribute('lang', locale)
    html.setAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr')
  }, [locale])

  return <>{children}</>
}

