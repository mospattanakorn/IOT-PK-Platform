import React from 'react';

// Card Skeleton for Device Cards
export const CardSkeleton = () => (
  <div className="bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-6 shadow-lg animate-pulse">
    <div className="flex items-start gap-4 mb-4">
      <div className="w-12 h-12 bg-gray-200 rounded-2xl" />
      <div className="flex-1">
        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
        <div className="h-3 bg-gray-200 rounded w-1/2" />
      </div>
    </div>
    <div className="h-20 bg-gray-200 rounded-xl mb-3" />
    <div className="h-3 bg-gray-200 rounded w-2/3" />
  </div>
);

// Table Skeleton
export const TableSkeleton = ({ rows = 5 }) => (
  <div className="bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 shadow-lg overflow-hidden">
    <div className="animate-pulse">
      {/* Header */}
      <div className="h-14 bg-green-500/20" />
      
      {/* Rows */}
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="border-b border-green-100 p-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gray-200 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-1/4" />
              <div className="h-3 bg-gray-200 rounded w-1/3" />
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// Chart Skeleton
export const ChartSkeleton = ({ height = 300 }) => (
  <div className="bg-white/70 backdrop-blur-lg rounded-3xl border border-green-100 p-8 shadow-lg">
    <div className="animate-pulse">
      <div className="h-6 bg-gray-200 rounded w-1/4 mb-6" />
      <div 
        className="bg-gray-200 rounded-xl" 
        style={{ height: `${height}px` }}
      />
    </div>
  </div>
);

// Stats Card Skeleton
export const StatsCardSkeleton = () => (
  <div className="bg-white/70 backdrop-blur-lg rounded-2xl border border-green-100 p-6 shadow-md animate-pulse">
    <div className="h-8 bg-gray-200 rounded w-1/2 mb-2" />
    <div className="h-4 bg-gray-200 rounded w-2/3" />
  </div>
);

// List Item Skeleton
export const ListItemSkeleton = () => (
  <div className="bg-white/70 backdrop-blur-lg rounded-2xl border border-green-100 p-4 shadow-md animate-pulse">
    <div className="flex items-center gap-3">
      <div className="w-12 h-12 bg-gray-200 rounded-full" />
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-200 rounded w-1/2" />
      </div>
    </div>
  </div>
);

// Full Page Loading
export const PageLoader = () => (
  <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center">
    <div className="text-center">
      <div className="spinner mx-auto mb-4" />
      <p className="text-gray-600 font-medium">กำลังโหลด...</p>
    </div>
  </div>
);

// Compact Loader (for buttons)
export const ButtonLoader = () => (
  <div className="flex items-center gap-2">
    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
    <span>กำลังโหลด...</span>
  </div>
);