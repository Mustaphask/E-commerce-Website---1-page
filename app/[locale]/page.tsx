'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { Hero } from '@/components/home/Hero'
import { CategoryShowcase } from '@/components/home/CategoryShowcase'
import { TopBrands } from '@/components/home/TopBrands'
import { FeaturedProducts } from '@/components/home/FeaturedProducts'
import { BestSellers } from '@/components/home/BestSellers'
import type { Locale } from '@/lib/i18n'

export default function HomePage() {
  const pathname = usePathname()
  const locale = (pathname.split('/')[1] || 'en') as Locale
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null)
  const isRTL = locale === 'ar'

  return (
    <div className="bg-white dark:bg-black min-h-screen">
      {/* Hero Section */}
      <div className="pt-0">
        <Hero locale={locale} isRTL={isRTL} />
      </div>

      {/* Top Brands Strip */}
      <TopBrands locale={locale} isRTL={isRTL} />

      {/* Category Showcase */}
      <CategoryShowcase
        locale={locale}
        selectedCategory={selectedCategory}
        onCategorySelect={setSelectedCategory}
      />

      {/* Featured Products */}
      <FeaturedProducts
        locale={locale}
        selectedCategory={selectedCategory}
      />

      {/* Best Sellers */}
      <BestSellers locale={locale} isRTL={isRTL} />
    </div>
  )
}
