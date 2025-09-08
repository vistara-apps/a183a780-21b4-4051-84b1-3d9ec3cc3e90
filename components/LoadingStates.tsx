'use client';

import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function LoadingSpinner({ size = 'md', className = '' }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  return (
    <Loader2 className={`animate-spin text-primary ${sizeClasses[size]} ${className}`} />
  );
}

interface SkeletonProps {
  className?: string;
  width?: string;
  height?: string;
}

export function Skeleton({ className = '', width = 'w-full', height = 'h-4' }: SkeletonProps) {
  return (
    <div className={`skeleton ${width} ${height} ${className}`} />
  );
}

export function FeedbackCardSkeleton() {
  return (
    <div className="glass-card p-5 rounded-xl">
      <div className="flex items-start gap-3">
        {/* Avatar skeleton */}
        <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
        
        {/* Content skeleton */}
        <div className="flex-1 space-y-3">
          {/* User info */}
          <div className="flex items-center gap-2">
            <Skeleton width="w-20" height="h-3" />
            <Skeleton width="w-16" height="h-3" />
          </div>
          
          {/* Badges */}
          <div className="flex gap-2">
            <Skeleton width="w-12" height="h-5" className="rounded-full" />
            <Skeleton width="w-16" height="h-5" className="rounded-full" />
            <Skeleton width="w-20" height="h-5" className="rounded-full" />
          </div>
          
          {/* Title */}
          <Skeleton width="w-3/4" height="h-5" />
          
          {/* Description */}
          <div className="space-y-2">
            <Skeleton width="w-full" height="h-3" />
            <Skeleton width="w-5/6" height="h-3" />
            <Skeleton width="w-4/5" height="h-3" />
          </div>
          
          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <Skeleton width="w-16" height="h-7" className="rounded-full" />
            <Skeleton width="w-20" height="h-7" className="rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function StatsCardSkeleton() {
  return (
    <div className="glass-card p-6 rounded-xl mb-6">
      <div className="flex items-center justify-between mb-4">
        <Skeleton width="w-32" height="h-5" />
        <Skeleton width="w-20" height="h-4" className="rounded-full" />
      </div>
      
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, index) => (
          <div key={index} className="text-center space-y-2">
            <Skeleton width="w-10 h-10 mx-auto" className="rounded-lg" />
            <Skeleton width="w-12" height="h-6" className="mx-auto" />
            <Skeleton width="w-16" height="h-3" className="mx-auto" />
            <Skeleton width="w-8" height="h-3" className="mx-auto" />
          </div>
        ))}
      </div>
      
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <Skeleton width="w-24" height="h-3" />
          <Skeleton width="w-8" height="h-3" />
        </div>
        <Skeleton width="w-full" height="h-2" className="rounded-full" />
      </div>
    </div>
  );
}

interface LoadingStateProps {
  message?: string;
  showSpinner?: boolean;
  className?: string;
}

export function LoadingState({ 
  message = 'Loading...', 
  showSpinner = true, 
  className = '' 
}: LoadingStateProps) {
  return (
    <div className={`glass-card p-8 rounded-lg ${className}`}>
      <div className="flex items-center justify-center">
        {showSpinner && <LoadingSpinner className="mr-3" />}
        <span className="text-gray-600">{message}</span>
      </div>
    </div>
  );
}

export function EmptyState({ 
  title = 'No items found', 
  description = 'There are no items to display at the moment.',
  className = '' 
}: {
  title?: string;
  description?: string;
  className?: string;
}) {
  return (
    <div className={`glass-card p-8 rounded-lg text-center ${className}`}>
      <div className="text-gray-400 mb-3">
        <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
        </svg>
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}
