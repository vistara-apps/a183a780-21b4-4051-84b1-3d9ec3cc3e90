'use client';

import { useState, useEffect, useMemo } from 'react';
import { FeedbackListItem } from './FeedbackListItem';
import { SearchAndFilter, FilterState } from './SearchAndFilter';
import { FeedbackCardSkeleton, EmptyState } from './LoadingStates';
import { Feedback } from '@/lib/types';
import { mockFeedback } from '@/lib/mock-data';

interface FeedbackListProps {
  onUpvote?: (feedbackId: string) => void;
}

export function FeedbackList({ onUpvote }: FeedbackListProps) {
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    category: '',
    status: '',
    priority: '',
    sortBy: 'recent'
  });

  useEffect(() => {
    // Simulate API call
    const loadFeedback = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setFeedback(mockFeedback);
      setLoading(false);
    };

    loadFeedback();
  }, []);

  const handleUpvote = (feedbackId: string) => {
    setFeedback(prev => 
      prev.map(item => 
        item.feedbackId === feedbackId 
          ? { 
              ...item, 
              upvotes: item.hasUserVoted ? item.upvotes - 1 : item.upvotes + 1,
              hasUserVoted: !item.hasUserVoted 
            }
          : item
      )
    );
    
    if (onUpvote) {
      onUpvote(feedbackId);
    }
  };

  // Filter and sort feedback
  const filteredAndSortedFeedback = useMemo(() => {
    let filtered = [...feedback];

    // Apply search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(searchLower) ||
        item.description.toLowerCase().includes(searchLower) ||
        item.proposedSolution.toLowerCase().includes(searchLower) ||
        item.tags?.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }

    // Apply category filter
    if (filters.category) {
      filtered = filtered.filter(item => item.category === filters.category);
    }

    // Apply status filter
    if (filters.status) {
      filtered = filtered.filter(item => item.status === filters.status);
    }

    // Apply priority filter
    if (filters.priority) {
      filtered = filtered.filter(item => item.priority === filters.priority);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'popular':
          return b.upvotes - a.upvotes;
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          const aPriority = priorityOrder[a.priority as keyof typeof priorityOrder] || 0;
          const bPriority = priorityOrder[b.priority as keyof typeof priorityOrder] || 0;
          return bPriority - aPriority;
        case 'recent':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return filtered;
  }, [feedback, filters]);

  if (loading) {
    return (
      <div className="space-y-4">
        {/* Loading skeleton for search/filter */}
        <div className="glass-card p-4 rounded-lg">
          <div className="space-y-4">
            <div className="h-10 bg-gray-200 rounded-lg animate-pulse" />
            <div className="flex gap-3">
              <div className="h-8 w-20 bg-gray-200 rounded-lg animate-pulse" />
              <div className="h-8 w-32 bg-gray-200 rounded-lg animate-pulse" />
            </div>
          </div>
        </div>
        
        {/* Loading skeletons for feedback cards */}
        {[...Array(3)].map((_, index) => (
          <FeedbackCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search and Filter */}
      <SearchAndFilter
        filters={filters}
        onFiltersChange={setFilters}
        resultCount={filteredAndSortedFeedback.length}
      />

      {/* Feedback Items */}
      <div className="space-y-4">
        {filteredAndSortedFeedback.length === 0 ? (
          <EmptyState
            title={feedback.length === 0 ? "No feedback yet" : "No matches found"}
            description={
              feedback.length === 0 
                ? "No feedback submitted yet. Be the first to share your ideas!"
                : "No feedback matches your current filters. Try adjusting your search criteria."
            }
          />
        ) : (
          filteredAndSortedFeedback.map((item) => (
            <FeedbackListItem
              key={item.feedbackId}
              feedback={item}
              variant="withUpvote"
              onUpvote={handleUpvote}
            />
          ))
        )}
      </div>
    </div>
  );
}
