import React from 'react';

// Reusable loading skeleton components for better UX
export const ShopCardSkeleton = () => (
  <div className="animate-pulse">
    <div className="bg-gray-300 h-48 rounded-lg mb-4"></div>
    <div className="h-4 bg-gray-300 rounded mb-2"></div>
    <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
    <div className="flex justify-between">
      <div className="h-3 bg-gray-300 rounded w-1/4"></div>
      <div className="h-3 bg-gray-300 rounded w-1/4"></div>
    </div>
  </div>
);

export const OrderCardSkeleton = () => (
  <div className="bg-white rounded-lg shadow-sm p-6 animate-pulse">
    <div className="h-4 bg-gray-300 rounded w-1/4 mb-4"></div>
    <div className="h-3 bg-gray-300 rounded w-1/2 mb-2"></div>
    <div className="h-3 bg-gray-300 rounded w-1/3"></div>
  </div>
);

export const MealCardSkeleton = () => (
  <div className="flex items-center gap-4 p-4 border-b animate-pulse">
    <div className="w-20 h-20 bg-gray-300 rounded-lg"></div>
    <div className="flex-1">
      <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
      <div className="h-3 bg-gray-300 rounded w-1/2 mb-2"></div>
      <div className="h-3 bg-gray-300 rounded w-1/4"></div>
    </div>
  </div>
);

export const CategorySkeleton = () => (
  <div className="p-4 rounded-lg border-2 border-gray-200 animate-pulse">
    <div className="w-12 h-12 bg-gray-300 rounded-full mx-auto mb-2"></div>
    <div className="h-3 bg-gray-300 rounded w-3/4 mx-auto"></div>
  </div>
);

export const LoadingGrid = ({ count = 6, Component = ShopCardSkeleton }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
    {[...Array(count)].map((_, i) => (
      <Component key={i} />
    ))}
  </div>
);

export default {
  ShopCardSkeleton,
  OrderCardSkeleton,
  MealCardSkeleton,
  CategorySkeleton,
  LoadingGrid
};
