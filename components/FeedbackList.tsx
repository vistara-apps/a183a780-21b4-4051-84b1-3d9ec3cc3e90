'use client';

import { useState, useEffect } from 'react';
import { FeedbackListItem } from './FeedbackListItem';
import { Feedback } from '@/lib/types';
import { Search, Filter, RefreshCw, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

interface FeedbackListProps {
  onUpvote?: (feedbackId: string) => void;
}

export function FeedbackList({ onUpvote }: FeedbackListProps) {
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'created_at' | 'upvotes'>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchFeedback = async (reset = false) => {
    try {
      if (reset) {
        setIsLoading(true);
        setPage(1);
      }

      const params = new URLSearchParams({
        page: reset ? '1' : page.toString(),
        limit: '10',
        sortBy,
        sortOrder,
        ...(searchQuery && { search: searchQuery }),
      });

      const response = await fetch(`/api/feedback?${params}`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch feedback');
      }

      if (reset) {
        setFeedback(result.data || []);
      } else {
        setFeedback(prev => [...prev, ...(result.data || [])]);
      }

      setHasMore(result.pagination?.hasNext || false);
      setError(null);
    } catch (error) {
      console.error('Error fetching feedback:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch feedback');
      toast.error('Failed to load feedback');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchFeedback(true);
  };

  const handleLoadMore = () => {
    setPage(prev => prev + 1);
  };

  const handleUpvote = async (feedbackId: string) => {
    try {
      // For now, we'll use a mock user ID. In production, this would come from authentication
      const mockUserId = 'user_mock_' + Date.now();
      
      const response = await fetch('/api/votes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          feedbackId,
          userId: mockUserId,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to vote');
      }

      // Update the feedback list with the new upvote count
      setFeedback(prev => 
        prev.map(item => 
          item.feedbackId === feedbackId 
            ? { ...item, upvotes: result.data.upvotes, hasUserVoted: result.data.action === 'added' }
            : item
        )
      );

      toast.success(`Vote ${result.data.action} successfully!`);
      if (onUpvote) {
        onUpvote(feedbackId);
      }
    } catch (error) {
      console.error('Error voting:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to vote');
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchFeedback(true);
  };

  const handleSortChange = (newSortBy: 'created_at' | 'upvotes', newSortOrder: 'asc' | 'desc') => {
    setSortBy(newSortBy);
    setSortOrder(newSortOrder);
    fetchFeedback(true);
  };

  useEffect(() => {
    fetchFeedback(true);
  }, []);

  useEffect(() => {
    if (page > 1) {
      fetchFeedback();
    }
  }, [page]);

  if (isLoading && feedback.length === 0) {
    return (
      <div className="space-y-4">
        <div className="glass-card p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="h-6 bg-gray-200 rounded w-48 animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
          </div>
        </div>
        {[...Array(3)].map((_, i) => (
          <div key={i} className="glass-card p-6 rounded-lg animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-full mb-1"></div>
            <div className="h-3 bg-gray-200 rounded w-2/3"></div>
          </div>
        ))}
      </div>
    );
  }

  if (error && feedback.length === 0) {
    return (
      <div className="glass-card p-8 rounded-lg text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to Load Feedback</h3>
        <p className="text-gray-600 mb-4">{error}</p>
        <button
          onClick={handleRefresh}
          className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Search and Filters */}
      <div className="glass-card p-4 rounded-lg">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Community Feedback</h2>
            <div className="flex items-center gap-2">
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
                title="Refresh"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              </button>
              <span className="text-sm text-gray-500">{feedback.length} items</span>
            </div>
          </div>

          {/* Search and Sort Controls */}
          <div className="flex flex-col sm:flex-row gap-4">
            <form onSubmit={handleSearch} className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search feedback..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </form>

            <div className="flex gap-2">
              <Filter className="w-4 h-4 text-gray-500 mt-2.5" />
              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [newSortBy, newSortOrder] = e.target.value.split('-') as ['created_at' | 'upvotes', 'asc' | 'desc'];
                  handleSortChange(newSortBy, newSortOrder);
                }}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="created_at-desc">Newest First</option>
                <option value="created_at-asc">Oldest First</option>
                <option value="upvotes-desc">Most Upvoted</option>
                <option value="upvotes-asc">Least Upvoted</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Feedback List */}
      <AnimatePresence>
        {feedback.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card p-8 rounded-lg text-center"
          >
            <div className="text-gray-400 mb-4">
              <Filter className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Feedback Found</h3>
            <p className="text-gray-600">
              {searchQuery 
                ? `No feedback matches "${searchQuery}". Try adjusting your search.`
                : 'Be the first to submit feedback to the community!'
              }
            </p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {feedback.map((item, index) => (
              <motion.div
                key={item.feedbackId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <FeedbackListItem
                  feedback={item}
                  variant="withUpvote"
                  onUpvote={handleUpvote}
                />
              </motion.div>
            ))}

            {/* Load More Button */}
            {hasMore && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center pt-4"
              >
                <button
                  onClick={handleLoadMore}
                  disabled={isLoading}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-2 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 mx-auto"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    'Load More'
                  )}
                </button>
              </motion.div>
            )}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
