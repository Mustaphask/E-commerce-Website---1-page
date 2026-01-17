'use client'

export function ProductCardSkeleton() {
  return (
    <div className="bg-white dark:bg-black border border-gray-200 dark:border-gray-800 overflow-hidden animate-pulse">
      <div className="h-64 md:h-72 bg-gray-200 dark:bg-gray-800"></div>
      <div className="p-4 md:p-6 space-y-3">
        <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-20"></div>
        <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-3/4"></div>
        <div className="h-5 bg-gray-200 dark:bg-gray-800 rounded w-1/2"></div>
        <div className="h-10 bg-gray-200 dark:bg-gray-800 rounded"></div>
      </div>
    </div>
  )
}
