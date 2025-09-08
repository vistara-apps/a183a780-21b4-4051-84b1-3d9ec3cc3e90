'use client';

import { useState, useEffect } from 'react';
import { FeedbackListItem } from './FeedbackListItem';
import { Feedback } from '@/lib/types';
import { mockFeedback } from '@/lib/mock-data';
import { Loader2, Filter } from 'lucide-react';

interface FeedbackListProps {
  onUpvote?: (feedbackId: string) => void;
}

export function FeedbackList({ onUpvote }: FeedbackListProps) {
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'recent' | 'popular'>('recent');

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

  const sortedFeedback = [...feedback].sort((a, b) => {
    if (sortBy === 'popular') {
      return b.upvotes - a.upvotes;
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  if (loading) {
    return (
      <div className="glass-card p-8 rounded-lg">
        <div className="flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
          <span className="ml-2 text-gray-600">Loading feedback...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter Controls */}
      <div className="glass-card p-4 rounded-lg">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Community Feedback</h2>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'recent' | 'popular')}
              className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="recent">Most Recent</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </div>
      </div>

      {/* Feedback Items */}
      <div className="space-y-4">
        {sortedFeedback.length === 0 ? (
          <div className="glass-card p-8 rounded-lg text-center">
            <p className="text-gray-600">No feedback submitted yet. Be the first to share your ideas!</p>
          </div>
        ) : (
          sortedFeedback.map((item) => (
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
