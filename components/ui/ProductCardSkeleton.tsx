'use client'

export function ProductCardSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-sm animate-pulse">
      <div className="h-64 md:h-72 bg-gray-200 dark:bg-gray-800"></div>
      <div className="p-5 space-y-3">
        <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-20"></div>
        <div className="h-5 bg-gray-200 dark:bg-gray-800 rounded w-3/4"></div>
        <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-1/2"></div>
        <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded"></div>
      </div>
    </div>
  )
}
