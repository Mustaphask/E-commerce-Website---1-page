export type Category = {
  id: string
  name: {
    en: string
    ar: string
  }
  icon: string
}

export type Product = {
  id: string
  name: string
  description: string
  price: number
  rating: number
  category: string
  image?: string
}

export const categories: Category[] = [
  {
    id: 'clothing',
    name: {
      en: 'Clothing & Shoes',
      ar: 'الملابس والأحذية',
    },
    icon: '👕',
  },
  {
    id: 'electronics',
    name: {
      en: 'Electronics',
      ar: 'الإلكترونيات',
    },
    icon: '📱',
  },
  {
    id: 'accessories',
    name: {
      en: 'Mobile Accessories',
      ar: 'إكسسوارات الجوال',
    },
    icon: '🎧',
  },
]

export const products: Product[] = [
  {
    id: '1',
    name: 'Classic White T-Shirt',
    description: 'Comfortable cotton t-shirt, perfect for everyday wear',
    price: 29.99,
    rating: 4.5,
    category: 'clothing',
  },
  {
    id: '2',
    name: 'Running Sneakers',
    description: 'Lightweight running shoes with cushioned sole',
    price: 89.99,
    rating: 4.8,
    category: 'clothing',
  },
  {
    id: '3',
    name: 'Smartphone Pro Max',
    description: 'Latest flagship phone with advanced camera system',
    price: 999.99,
    rating: 4.9,
    category: 'electronics',
  },
  {
    id: '4',
    name: 'Wireless Earbuds',
    description: 'Premium sound quality with noise cancellation',
    price: 149.99,
    rating: 4.6,
    category: 'accessories',
  },
  {
    id: '5',
    name: 'Denim Jacket',
    description: 'Classic denim jacket, timeless style',
    price: 79.99,
    rating: 4.4,
    category: 'clothing',
  },
  {
    id: '6',
    name: 'Laptop Stand',
    description: 'Ergonomic aluminum laptop stand for better posture',
    price: 49.99,
    rating: 4.7,
    category: 'electronics',
  },
  {
    id: '7',
    name: 'Phone Case',
    description: 'Protective case with shock absorption',
    price: 24.99,
    rating: 4.3,
    category: 'accessories',
  },
  {
    id: '8',
    name: 'Wireless Charger',
    description: 'Fast wireless charging pad for smartphones',
    price: 34.99,
    rating: 4.5,
    category: 'accessories',
  },
]

