'use client'

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { apiFetch } from '@/lib/api'
import { useAuth } from './AuthContext'
import type { CartItem } from '@/types'

interface CartContextType {
  cartItems: CartItem[]
  cartCount: number
  subtotal: number
  addToCart: (item: CartItem) => void
  removeFromCart: (productId: number) => void
  updateQty: (productId: number, qty: number) => void
  clearCart: () => void
  isLoading: boolean
}

const CartContext = createContext<CartContextType | undefined>(undefined)

const CART_STORAGE_KEY = 'cart'
let syncTimeout: NodeJS.Timeout | null = null

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, token } = useAuth()
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // Load cart from localStorage on mount (guest cart)
  useEffect(() => {
    if (typeof window !== 'undefined' && !token) {
      const stored = localStorage.getItem(CART_STORAGE_KEY)
      if (stored) {
        try {
          const items = JSON.parse(stored) as CartItem[]
          setCartItems(items)
        } catch (error) {
          console.error('Failed to parse cart from localStorage:', error)
        }
      }
    }
  }, [token])

  // Load server cart when user logs in
  useEffect(() => {
    if (token && user) {
      loadServerCart()
    }
  }, [token, user])

  // Save guest cart to localStorage
  const saveGuestCart = useCallback((items: CartItem[]) => {
    if (typeof window !== 'undefined' && !token) {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    }
  }, [token])

  // Sync cart to server (debounced)
  const syncToServer = useCallback((items: CartItem[]) => {
    if (!token || !user) return

    // Clear existing timeout
    if (syncTimeout) {
      clearTimeout(syncTimeout)
    }

    // Set new timeout
    syncTimeout = setTimeout(async () => {
      try {
        await apiFetch('/cart/set', {
          method: 'POST',
          body: JSON.stringify({ items }),
          requireAuth: true,
        })
      } catch (error) {
        console.error('Failed to sync cart to server:', error)
      }
    }, 300)
  }, [token, user])

  // Load cart from server
  const loadServerCart = async () => {
    if (!token) return

    setIsLoading(true)
    try {
      const data = await apiFetch<{ items: CartItem[] }>('/cart', {
        method: 'GET',
        requireAuth: true,
      })
      setCartItems(data.items || [])
    } catch (error) {
      console.error('Failed to load cart from server:', error)
      // Keep local cart if server load fails
    } finally {
      setIsLoading(false)
    }
  }

  // Merge local cart with server cart on login
  const mergeCart = async (localItems: CartItem[]) => {
    if (!token || localItems.length === 0) return

    try {
      await apiFetch('/cart/merge', {
        method: 'POST',
        body: JSON.stringify({ items: localItems }),
        requireAuth: true,
      })
      // Reload cart after merge
      await loadServerCart()
    } catch (error) {
      console.error('Failed to merge cart:', error)
    }
  }

  // Merge cart when user logs in
  useEffect(() => {
    if (token && user && typeof window !== 'undefined') {
      const localCart = localStorage.getItem(CART_STORAGE_KEY)
      if (localCart) {
        try {
          const items = JSON.parse(localCart) as CartItem[]
          if (items.length > 0) {
            mergeCart(items)
            localStorage.removeItem(CART_STORAGE_KEY)
          }
        } catch (error) {
          console.error('Failed to parse local cart for merge:', error)
        }
      }
    }
  }, [token, user])

  const addToCart = (item: CartItem) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.productId === item.productId)
      let newItems: CartItem[]

      if (existing) {
        newItems = prev.map((i) =>
          i.productId === item.productId
            ? { ...i, qty: i.qty + item.qty }
            : i
        )
      } else {
        newItems = [...prev, item]
      }

      // Save guest cart or sync to server
      if (token) {
        syncToServer(newItems)
      } else {
        saveGuestCart(newItems)
      }

      return newItems
    })
  }

  const removeFromCart = (productId: number) => {
    setCartItems((prev) => {
      const newItems = prev.filter((item) => item.productId !== productId)

      if (token) {
        syncToServer(newItems)
      } else {
        saveGuestCart(newItems)
      }

      return newItems
    })
  }

  const updateQty = (productId: number, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId)
      return
    }

    setCartItems((prev) => {
      const newItems = prev.map((item) =>
        item.productId === productId ? { ...item, qty } : item
      )

      if (token) {
        syncToServer(newItems)
      } else {
        saveGuestCart(newItems)
      }

      return newItems
    })
  }

  const clearCart = () => {
    setCartItems([])
    if (token) {
      syncToServer([])
    } else {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(CART_STORAGE_KEY)
      }
    }
  }

  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0)
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0)

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        subtotal,
        addToCart,
        removeFromCart,
        updateQty,
        clearCart,
        isLoading,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
