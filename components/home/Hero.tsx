'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Locale } from '@/lib/i18n'

interface HeroProps {
  locale: Locale
  isRTL?: boolean
}

export function Hero({ locale, isRTL = false }: HeroProps) {
  const [currentIndex, setCurrentIndex] = useState(0)

  const heroSlides = [
    {
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1600&h=800&fit=crop',
      headline: 'Run Faster. Live Stronger.',
      subtext: 'Premium athletic footwear engineered for peak performance',
      cta1: 'Shop New Arrivals',
      cta2: 'Explore Brands',
    },
    {
      image: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=1600&h=800&fit=crop',
      headline: 'Elevate Your Game',
      subtext: 'Discover the latest innovations in sports technology',
      cta1: 'Shop Now',
      cta2: 'View Collection',
    },
    {
      image: 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=1600&h=800&fit=crop',
      headline: 'Authentic. Premium. You.',
      subtext: 'Top brands, verified quality, delivered to your door',
      cta1: 'Shop Authentic',
      cta2: 'Learn More',
    },
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % heroSlides.length)
    }, 6000)
    return () => clearInterval(interval)
  }, [])

  const scrollToProducts = () => {
    const productsSection = document.getElementById('products')
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <section className="relative h-[500px] md:h-[600px] lg:h-[700px] overflow-hidden bg-black -mt-0">
      <AnimatePresence mode="wait">
        {heroSlides.map((slide, index) => (
          index === currentIndex && (
            <motion.div
              key={index}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              className="absolute inset-0"
            >
              {/* Background Image */}
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${slide.image})` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/40"></div>
              </div>

              {/* Content */}
              <div className={`relative z-10 container mx-auto px-4 h-full flex items-center ${isRTL ? 'justify-end' : 'justify-start'}`}>
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  className={`max-w-2xl ${isRTL ? 'text-right' : 'text-left'}`}
                >
                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.4 }}
                    className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-black mb-4 text-white leading-tight"
                  >
                    {slide.headline}
                  </motion.h1>
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.6 }}
                    className="text-lg md:text-xl lg:text-2xl mb-8 text-gray-200 font-medium"
                  >
                    {slide.subtext}
                  </motion.p>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.8 }}
                    className={`flex flex-wrap gap-4 ${isRTL ? 'flex-row-reverse justify-end' : ''}`}
                  >
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={scrollToProducts}
                      className="px-8 py-4 bg-[#06b6d4] hover:bg-[#0891b2] text-black font-bold rounded-xl text-lg shadow-2xl hover:shadow-[#06b6d4]/50 transition-all"
                    >
                      {slide.cta1} {isRTL ? '←' : '→'}
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-8 py-4 bg-transparent border-2 border-white text-white font-bold rounded-xl text-lg hover:bg-white/10 transition-all backdrop-blur-sm"
                    >
                      {slide.cta2}
                    </motion.button>
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>
          )
        ))}
      </AnimatePresence>

      {/* Indicators */}
      <div className={`absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
        {heroSlides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`h-2 rounded-full transition-all ${
              index === currentIndex ? 'bg-[#06b6d4] w-8' : 'bg-white/50 w-2'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Highlight Badges */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 1 }}
        className={`absolute bottom-20 left-1/2 -translate-x-1/2 z-20 flex flex-wrap gap-4 justify-center px-4 ${isRTL ? 'flex-row-reverse' : ''}`}
      >
        {['Free Delivery', 'Authentic Brands', 'Easy Returns'].map((badge, index) => (
          <motion.div
            key={badge}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 1 + index * 0.1 }}
            className="px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white text-sm font-semibold"
          >
            {badge}
          </motion.div>
        ))}
      </motion.div>

      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#06b6d4]/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#22d3ee]/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
    </section>
  )
}
