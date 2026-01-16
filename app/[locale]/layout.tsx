'use client'

import { ThemeProvider } from '@/components/theme-provider'
import { AuthProvider } from '@/context/AuthContext'
import { CartProvider } from '@/context/CartContext'
import { LocaleWrapper } from '@/components/LocaleWrapper'
import { SportifyHeader } from '@/components/layout/SportifyHeader'
import { SportifyFooter } from '@/components/layout/SportifyFooter'
import type { Locale } from '@/lib/i18n'

export default function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: { locale: Locale }
}) {
  const { locale } = params

  return (
    <LocaleWrapper locale={locale}>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <div className="min-h-screen bg-white dark:bg-black">
              <SportifyHeader />
              <main className="pt-0">{children}</main>
              <SportifyFooter />
            </div>
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </LocaleWrapper>
  )
}

