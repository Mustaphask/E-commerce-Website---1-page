'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'

interface IconButtonProps {
  children: ReactNode
  onClick?: () => void
  href?: string
  ariaLabel?: string
  badge?: number
  className?: string
}

export function IconButton({ children, onClick, href, ariaLabel, badge, className = '' }: IconButtonProps) {
  const content = (
    <motion.div
      whileHover={{ scale: 1.1, y: -2 }}
      whileTap={{ scale: 0.95 }}
      className={`relative p-2.5 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:border-[#06b6d4] hover:shadow-lg hover:shadow-[#06b6d4]/20 transition-all ${className}`}
    >
      <span className="text-xl md:text-2xl">{children}</span>
      {badge !== undefined && badge > 0 && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-1 -right-1 bg-[#06b6d4] text-black text-xs font-bold rounded-full w-5 h-5 md:w-6 md:h-6 flex items-center justify-center shadow-lg border-2 border-white dark:border-black"
        >
          {badge > 99 ? '99+' : badge}
        </motion.span>
      )}
    </motion.div>
  )

  if (href) {
    return (
      <a href={href} aria-label={ariaLabel}>
        {content}
      </a>
    )
  }

  return (
    <button onClick={onClick} aria-label={ariaLabel}>
      {content}
    </button>
  )
}
