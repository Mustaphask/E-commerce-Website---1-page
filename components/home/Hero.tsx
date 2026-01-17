'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { Container } from '@/components/layout/Container'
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
      cta2: 'Explore Collection',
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

  return (
    <section className="relative h-[500px] md:h-[600px] lg:h-[700px] overflow-hidden bg-black">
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
                <div className="absolute inset-0 bg-black/70"></div>
              </div>

              {/* Content */}
              <Container>
                <div className={`relative z-10 h-full flex items-center ${isRTL ? 'justify-end' : 'justify-start'}`}>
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
                      className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold mb-4 text-white leading-tight"
                    >
                      {slide.headline}
                    </motion.h1>
                    <motion.p
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.6 }}
                      className="text-lg md:text-xl lg:text-2xl mb-8 text-gray-300 font-normal"
                    >
                      {slide.subtext}
                    </motion.p>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.8 }}
                      className={`flex flex-wrap gap-4 ${isRTL ? 'flex-row-reverse justify-end' : ''}`}
                    >
                      <Link
                        href={`/${locale}?filter=new`}
                        className="px-8 py-4 bg-white text-black font-medium text-sm uppercase tracking-wide hover:opacity-90 transition-opacity"
                      >
                        {slide.cta1}
                      </Link>
                      <Link
                        href={`/${locale}`}
                        className="px-8 py-4 bg-transparent border-2 border-white text-white font-medium text-sm uppercase tracking-wide hover:bg-white hover:text-black transition-all"
                      >
                        {slide.cta2}
                      </Link>
                    </motion.div>
                  </motion.div>
                </div>
              </Container>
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
            className={`h-1 rounded-full transition-all ${
              index === currentIndex ? 'bg-white w-8' : 'bg-white/30 w-1'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  )
}
