'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { CategoryGrid } from '@/components/CategoryGrid'
import { ProductGrid } from '@/components/ProductGrid'
import { getTranslations, type Locale } from '@/lib/i18n'

export default function HomePage() {
  const pathname = usePathname()
  const locale = (pathname.split('/')[1] || 'en') as Locale
  const t = getTranslations(locale)
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null)
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0)
  const isRTL = locale === 'ar'

  const scrollToProducts = () => {
    const productsSection = document.getElementById('products')
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: 'smooth' })
    }
  }

  // Hero banner images - Premium e-commerce style
  const heroImages = [
    {
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&h=600&fit=crop',
      title: 'Summer Collection 2024',
      subtitle: 'Discover the latest trends and exclusive deals',
    },
    {
      image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1600&h=600&fit=crop',
      title: 'Tech Essentials',
      subtitle: 'Cutting-edge technology at unbeatable prices',
    },
    {
      image: 'https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?w=1600&h=600&fit=crop',
      title: 'Fashion Forward',
      subtitle: 'Style that speaks to you, quality that lasts',
    },
  ]

  // Auto-rotate hero carousel
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentHeroIndex((prev) => (prev + 1) % heroImages.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="bg-white dark:bg-black min-h-screen">
      {/* Hero Banner / Carousel Section - World-Class Design */}
      <section className="relative overflow-hidden bg-black">
        <div className="relative h-[400px] md:h-[500px] lg:h-[600px]">
          {/* Hero Image Carousel */}
          {heroImages.map((hero, index) => (
            <div
              key={index}
              className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${
                index === currentHeroIndex ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                backgroundImage: `url(${hero.image})`,
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-transparent"></div>
            </div>
          ))}

          {/* Hero Content */}
          <div className="relative z-10 container mx-auto px-4 h-full flex items-center">
            <div className={`max-w-2xl ${isRTL ? 'text-right ml-auto' : 'text-left'}`}>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-4 text-white animate-fadeIn">
                {heroImages[currentHeroIndex].title}
              </h1>
              <p className="text-lg md:text-xl mb-8 text-gray-300 animate-slideIn">
                {heroImages[currentHeroIndex].subtitle}
              </p>
              <div className="flex gap-4 animate-zoomIn">
                <button
                  onClick={scrollToProducts}
                  className="btn-primary text-lg px-8 py-4"
                >
                  {t?.home?.hero?.cta ?? "Shop Now"} {isRTL ? '←' : '→'}
                </button>
                <button
                  onClick={() => setCurrentHeroIndex((prev) => (prev + 1) % heroImages.length)}
                  className="btn-secondary text-lg px-8 py-4 text-white border-white hover:bg-white/10"
                >
                  Explore
                </button>
              </div>
            </div>
          </div>

          {/* Carousel Indicators */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
            {heroImages.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentHeroIndex(index)}
                className={`w-2 h-2 rounded-full transition-all ${
                  index === currentHeroIndex ? 'bg-[#06b6d4] w-8' : 'bg-white/50'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>

          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#06b6d4]/10 rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#22d3ee]/10 rounded-full blur-3xl animate-pulse-slow delay-1000"></div>
        </div>
      </section>

      {/* Categories Section - Horizontal Scroll */}
      <section className="section-padding bg-white dark:bg-black">
        <CategoryGrid
          locale={locale}
          selectedCategory={selectedCategory}
          onCategorySelect={setSelectedCategory}
        />
      </section>

      {/* Featured Products Section */}
      <section id="products" className="section-padding bg-gray-50 dark:bg-gray-950">
        <div className="section-container">
          <div className={`mb-12 ${isRTL ? 'text-right' : 'text-left'}`}>
            <h2 className="heading-2 mb-4">
              {selectedCategory ? 'Category Products' : 'Featured Products'}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              {selectedCategory 
                ? 'Discover amazing products in this category' 
                : 'Handpicked products just for you'}
            </p>
          </div>
          <ProductGrid locale={locale} selectedCategory={selectedCategory} />
        </div>
      </section>

      {/* Best Sellers / Trending Section */}
      <section className="section-padding bg-white dark:bg-black">
        <div className="section-container">
          <div className={`mb-12 ${isRTL ? 'text-right' : 'text-left'}`}>
            <h2 className="heading-2 mb-4">Best Sellers</h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              Top-rated products loved by our customers
            </p>
          </div>
          <ProductGrid locale={locale} selectedCategory={null} />
        </div>
      </section>
    </div>
  )
}
