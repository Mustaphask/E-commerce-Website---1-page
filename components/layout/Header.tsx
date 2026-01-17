'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import { Container } from '@/components/layout/Container'
import type { Locale } from '@/lib/i18n'

// Minimal inline SVG icons (black only)
const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M9 17C13.4183 17 17 13.4183 17 9C17 4.58172 13.4183 1 9 1C4.58172 1 1 4.58172 1 9C1 13.4183 4.58172 17 9 17Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M19 19L14.65 14.65" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

const CartIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M3 3H5L5.4 5M7 13H17L19 5H5.4M7 13L5.4 5M7 13L4.7 15.3C4.3 15.7 4.6 16.5 5.1 16.5H17M17 13V16M9 19.5C9.82843 19.5 10.5 18.8284 10.5 18C10.5 17.1716 9.82843 16.5 9 16.5C8.17157 16.5 7.5 17.1716 7.5 18C7.5 18.8284 8.17157 19.5 9 19.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M16 19.5C16.8284 19.5 17.5 18.8284 17.5 18C17.5 17.1716 16.8284 16.5 16 16.5C15.1716 16.5 14.5 17.1716 14.5 18C14.5 18.8284 15.1716 19.5 16 19.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

const MenuIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M3 12H21M3 6H21M3 18H21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

const CloseIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

const ShoeIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 12H20M4 12C4 10.8954 4.89543 10 6 10H8M4 12C4 13.1046 4.89543 14 6 14H8M20 12C20 10.8954 19.1046 10 18 10H16M20 12C20 13.1046 19.1046 14 18 14H16M8 10V14M16 10V14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 10C8 8.89543 8.89543 8 10 8H14C15.1046 8 16 8.89543 16 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

// Newsletter Modal Component
function NewsletterModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage(null)

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (response.ok) {
        setMessage({ type: 'success', text: 'Successfully subscribed!' })
        setEmail('')
        setTimeout(() => {
          onClose()
          setMessage(null)
        }, 1500)
      } else {
        setMessage({ type: 'error', text: data.error || 'Subscription failed' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Something went wrong. Please try again.' })
    } finally {
      setIsLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="bg-white w-full max-w-md mx-4 p-8 shadow-lg" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-black hover:text-gray-600 transition-colors"
          aria-label="Close"
        >
          <CloseIcon />
        </button>
        <h2 className="text-2xl font-bold text-black mb-4">Join Us</h2>
        <p className="text-gray-600 mb-6">Subscribe to our newsletter for exclusive updates and offers.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            disabled={isLoading}
            className="w-full px-4 py-3 border border-gray-300 focus:outline-none focus:border-black text-black placeholder-gray-400 disabled:opacity-50"
          />
          {message && (
            <p className={`text-sm ${message.type === 'success' ? 'text-black' : 'text-red-600'}`}>
              {message.text}
            </p>
          )}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-black text-white font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Subscribing...' : 'Subscribe'}
          </button>
        </form>
      </div>
    </div>
  )
}

// Mobile Menu Component
function MobileMenu({ 
  isOpen, 
  onClose, 
  locale, 
  user, 
  logout, 
  onJoinClick 
}: { 
  isOpen: boolean
  onClose: () => void
  locale: Locale
  user: any
  logout: () => void
  onJoinClick: () => void
}) {
  const [isAccountOpen, setIsAccountOpen] = useState(false)

  const navLinks = [
    { label: 'Categories', href: `/${locale}` },
    { label: 'Products', href: `/${locale}` },
    { label: 'New Arrivals', href: `/${locale}?filter=new` },
    { label: 'Sale', href: `/${locale}?filter=sale` },
  ]

  const brands = ['Nike', 'Adidas', 'New Balance', 'Asics', 'Puma', 'Reebok']

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>
      <div className="absolute right-0 top-0 h-full w-80 bg-white shadow-xl overflow-y-auto">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <span className="text-xl font-bold text-black">Menu</span>
          <button
            onClick={onClose}
            className="text-black hover:text-gray-600 transition-colors"
            aria-label="Close menu"
          >
            <CloseIcon />
          </button>
        </div>
        <nav className="p-6 space-y-6">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={onClose}
              className="block text-black hover:text-gray-600 transition-colors text-lg font-medium"
            >
              {link.label}
            </Link>
          ))}
          <div className="border-t border-gray-200 pt-6">
            <Link
              href={`/${locale}`}
              onClick={onClose}
              className="block text-black hover:text-gray-600 transition-colors text-lg font-medium mb-4"
            >
              Shop Now
            </Link>
            <Link
              href={`/${locale}/contact`}
              onClick={onClose}
              className="block text-black hover:text-gray-600 transition-colors text-lg font-medium mb-4"
            >
              Help
            </Link>
            <button
              onClick={() => {
                onJoinClick()
                onClose()
              }}
              className="block w-full text-left text-black hover:text-gray-600 transition-colors text-lg font-medium mb-4"
            >
              Join Us
            </button>
            {user ? (
              <div>
                <button
                  onClick={() => setIsAccountOpen(!isAccountOpen)}
                  className="flex items-center justify-between w-full text-black hover:text-gray-600 transition-colors text-lg font-medium mb-2"
                >
                  Account
                  <span className="text-sm">{isAccountOpen ? '−' : '+'}</span>
                </button>
                {isAccountOpen && (
                  <div className="pl-4 space-y-2 mt-2">
                    <Link
                      href={`/${locale}/profile`}
                      onClick={onClose}
                      className="block text-gray-600 hover:text-black transition-colors"
                    >
                      Profile
                    </Link>
                    <Link
                      href={`/${locale}/orders`}
                      onClick={onClose}
                      className="block text-gray-600 hover:text-black transition-colors"
                    >
                      Orders
                    </Link>
                    {user.role === 'ADMIN' && (
                      <Link
                        href={`/${locale}/admin`}
                        onClick={onClose}
                        className="block text-gray-600 hover:text-black transition-colors"
                      >
                        Admin
                      </Link>
                    )}
                    {user.role === 'SHOP' && (
                      <Link
                        href={`/${locale}/dashboard`}
                        onClick={onClose}
                        className="block text-gray-600 hover:text-black transition-colors"
                      >
                        Dashboard
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        logout()
                        onClose()
                      }}
                      className="block text-gray-600 hover:text-black transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href={`/${locale}/auth/login`}
                onClick={onClose}
                className="block text-black hover:text-gray-600 transition-colors text-lg font-medium"
              >
                Sign In
              </Link>
            )}
          </div>
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-4">Brands</h3>
            <div className="space-y-2">
              {brands.map((brand) => (
                <Link
                  key={brand}
                  href={`/${locale}?brand=${brand.toLowerCase()}`}
                  onClick={onClose}
                  className="block text-gray-600 hover:text-black transition-colors"
                >
                  {brand}
                </Link>
              ))}
            </div>
          </div>
        </nav>
      </div>
    </div>
  )
}

// Account Dropdown Component
function AccountDropdown({ 
  user, 
  locale, 
  logout 
}: { 
  user: any
  locale: Locale
  logout: () => void
}) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="text-black hover:text-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
        aria-label="Account menu"
      >
        Account
      </button>
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-200 shadow-lg z-50">
          <div className="py-2">
            <Link
              href={`/${locale}/profile`}
              onClick={() => setIsOpen(false)}
              className="block px-4 py-2 text-black hover:bg-gray-100 transition-colors text-sm"
            >
              Profile
            </Link>
            <Link
              href={`/${locale}/orders`}
              onClick={() => setIsOpen(false)}
              className="block px-4 py-2 text-black hover:bg-gray-100 transition-colors text-sm"
            >
              Orders
            </Link>
            {user.role === 'ADMIN' && (
              <Link
                href={`/${locale}/admin`}
                onClick={() => setIsOpen(false)}
                className="block px-4 py-2 text-black hover:bg-gray-100 transition-colors text-sm"
              >
                Admin
              </Link>
            )}
            {user.role === 'SHOP' && (
              <Link
                href={`/${locale}/dashboard`}
                onClick={() => setIsOpen(false)}
                className="block px-4 py-2 text-black hover:bg-gray-100 transition-colors text-sm"
              >
                Dashboard
              </Link>
            )}
            <div className="border-t border-gray-200 my-1"></div>
            <button
              onClick={() => {
                logout()
                setIsOpen(false)
              }}
              className="block w-full text-left px-4 py-2 text-black hover:bg-gray-100 transition-colors text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export function Header() {
  const pathname = usePathname()
  const router = useRouter()
  const locale = (pathname.split('/')[1] || 'en') as Locale
  const { cartCount } = useCart()
  const { user, logout } = useAuth()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isNewsletterOpen, setIsNewsletterOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const brands = ['Nike', 'Adidas', 'New Balance', 'Asics', 'Puma', 'Reebok']

  const navLinks = [
    { label: 'Categories', href: `/${locale}` },
    { label: 'Products', href: `/${locale}` },
    { label: 'New Arrivals', href: `/${locale}?filter=new` },
    { label: 'Sale', href: `/${locale}?filter=sale` },
  ]

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/${locale}?search=${encodeURIComponent(searchQuery.trim())}`)
      setIsSearchOpen(false)
      setSearchQuery('')
    }
  }

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 w-full">
        {/* Top Brand Bar */}
        <div className="hidden lg:block border-b border-gray-200 bg-white w-full">
          <Container>
            <div className="h-9 flex items-center justify-center">
            <nav className="flex items-center gap-6 text-xs font-medium text-black">
              {brands.map((brand, index) => (
                <div key={brand} className="flex items-center">
                  <Link
                    href={`/${locale}?brand=${brand.toLowerCase()}`}
                    className="hover:text-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-1"
                  >
                    {brand}
                  </Link>
                  {index < brands.length - 1 && (
                    <span className="mx-3 text-gray-300">|</span>
                  )}
                </div>
              ))}
            </nav>
            </div>
          </Container>
        </div>

        {/* Main Navbar */}
        <Container>
          <div className="h-16 lg:h-18 flex items-center justify-between">
            {/* Left: Logo (Mobile: Hamburger + Logo) */}
            <div className="flex items-center gap-4">
              {/* Mobile Hamburger */}
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden text-black hover:text-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                aria-label="Open menu"
              >
                <MenuIcon />
              </button>

              {/* Logo */}
              <Link
                href={`/${locale}`}
                className="flex items-center gap-2 text-black hover:text-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
              >
                <ShoeIcon />
                <span className="text-xl font-bold tracking-tight">Sportify</span>
              </Link>
            </div>

            {/* Center: Navigation (Desktop only) */}
            <nav className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="relative text-black hover:text-gray-600 transition-colors text-sm font-medium focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 group"
                >
                  {link.label}
                  <span className="absolute bottom-0 left-0 w-0 h-px bg-black transition-all group-hover:w-full"></span>
                </Link>
              ))}
            </nav>

            {/* Right: Utilities */}
            <div className="flex items-center gap-6">
              {/* Search (Desktop) */}
              <div className="hidden lg:block relative">
                <button
                  onClick={() => setIsSearchOpen(true)}
                  className="text-black hover:text-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                  aria-label="Search"
                >
                  <SearchIcon />
                </button>
                {isSearchOpen && (
                  <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-gray-200 shadow-lg p-4">
                    <form onSubmit={handleSearch} className="flex gap-2">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search products..."
                        autoFocus
                        className="flex-1 px-3 py-2 border border-gray-300 focus:outline-none focus:border-black text-black text-sm"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 bg-black text-white text-sm font-medium hover:bg-gray-800 transition-colors"
                      >
                        Search
                      </button>
                    </form>
                  </div>
                )}
              </div>

              {/* Mobile Search */}
              <button
                onClick={() => setIsSearchOpen(true)}
                className="lg:hidden text-black hover:text-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                aria-label="Search"
              >
                <SearchIcon />
              </button>

              {/* Utility Links (Desktop) */}
              <div className="hidden lg:flex items-center gap-6 text-sm font-medium">
                <Link
                  href={`/${locale}`}
                  className="text-black hover:text-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                >
                  Shop Now
                </Link>
                <Link
                  href={`/${locale}/contact`}
                  className="text-black hover:text-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                >
                  Help
                </Link>
                <button
                  onClick={() => setIsNewsletterOpen(true)}
                  className="text-black hover:text-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                >
                  Join Us
                </button>
                {user ? (
                  <AccountDropdown user={user} locale={locale} logout={logout} />
                ) : (
                  <Link
                    href={`/${locale}/auth/login`}
                    className="text-black hover:text-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                  >
                    Sign In
                  </Link>
                )}
              </div>

              {/* Cart */}
              <Link
                href={`/${locale}/cart`}
                className="relative text-black hover:text-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                aria-label="Cart"
              >
                <CartIcon />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 w-5 h-5 bg-black text-white text-xs font-medium rounded-full flex items-center justify-center">
                    {cartCount > 99 ? '99+' : cartCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </Container>
      </header>

      {/* Mobile Menu */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        locale={locale}
        user={user}
        logout={logout}
        onJoinClick={() => setIsNewsletterOpen(true)}
      />

      {/* Newsletter Modal */}
      <NewsletterModal isOpen={isNewsletterOpen} onClose={() => setIsNewsletterOpen(false)} />

      {/* Mobile Search Modal */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-white">
          <div className="p-4 border-b border-gray-200 flex items-center gap-4">
            <button
              onClick={() => {
                setIsSearchOpen(false)
                setSearchQuery('')
              }}
              className="text-black"
              aria-label="Close search"
            >
              <CloseIcon />
            </button>
            <form onSubmit={handleSearch} className="flex-1 flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                autoFocus
                className="flex-1 px-3 py-2 border border-gray-300 focus:outline-none focus:border-black text-black"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-black text-white font-medium hover:bg-gray-800 transition-colors"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
