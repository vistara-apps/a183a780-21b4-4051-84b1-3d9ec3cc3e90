'use client';

import { useState } from 'react';
import { ChevronUp, MessageCircle, Clock } from 'lucide-react';
import { Feedback } from '@/lib/types';
import { formatDate, truncateText, cn } from '@/lib/utils';

interface FeedbackListItemProps {
  feedback: Feedback;
  variant?: 'withUpvote';
  onUpvote?: (feedbackId: string) => void;
}

export function FeedbackListItem({ 
  feedback, 
  variant = 'withUpvote', 
  onUpvote 
}: FeedbackListItemProps) {
  const [isUpvoting, setIsUpvoting] = useState(false);
  const [localUpvotes, setLocalUpvotes] = useState(feedback.upvotes);
  const [hasVoted, setHasVoted] = useState(feedback.hasUserVoted || false);

  const handleUpvote = async () => {
    if (isUpvoting) return;
    
    setIsUpvoting(true);
    
    try {
      // Optimistic update
      if (hasVoted) {
        setLocalUpvotes(prev => prev - 1);
        setHasVoted(false);
      } else {
        setLocalUpvotes(prev => prev + 1);
        setHasVoted(true);
      }
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      if (onUpvote) {
        onUpvote(feedback.feedbackId);
      }
    } catch (error) {
      // Revert optimistic update on error
      if (hasVoted) {
        setLocalUpvotes(prev => prev + 1);
        setHasVoted(true);
      } else {
        setLocalUpvotes(prev => prev - 1);
        setHasVoted(false);
      }
      console.error('Error upvoting feedback:', error);
    } finally {
      setIsUpvoting(false);
    }
  };

  return (
    <div className="feedback-card">
      <div className="flex items-start gap-3">
        {/* User Avatar */}
        <div className="flex-shrink-0">
          {feedback.user?.avatarUrl ? (
            <img
              src={feedback.user.avatarUrl}
              alt={feedback.user.displayName}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
              <span className="text-gray-600 font-medium text-sm">
                {feedback.user?.displayName?.charAt(0) || 'U'}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold text-gray-900 text-sm">
              {feedback.user?.displayName || 'Anonymous'}
            </h4>
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatDate(feedback.createdAt)}
            </span>
          </div>

          <h3 className="font-medium text-gray-900 mb-2">{feedback.title}</h3>
          
          <p className="text-sm text-gray-600 leading-normal mb-3">
            {truncateText(feedback.description, 150)}
          </p>

          {feedback.proposedSolution && (
            <div className="mb-3">
              <p className="text-xs font-medium text-gray-700 mb-1">Proposed Solution:</p>
              <p className="text-sm text-gray-600">
                {truncateText(feedback.proposedSolution, 100)}
              </p>
            </div>
          )}

          {feedback.impact && (
            <div className="mb-3">
              <p className="text-xs font-medium text-gray-700 mb-1">Expected Impact:</p>
              <p className="text-sm text-gray-600">
                {truncateText(feedback.impact, 100)}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3">
            {variant === 'withUpvote' && (
              <button
                onClick={handleUpvote}
                disabled={isUpvoting}
                className={cn(
                  'upvote-btn',
                  hasVoted && 'active',
                  isUpvoting && 'opacity-50 cursor-not-allowed'
                )}
              >
                <ChevronUp className="w-4 h-4" />
                <span>{localUpvotes}</span>
              </button>
            )}
            
            <button className="flex items-center gap-2 px-3 py-1 rounded-full bg-gray-100 hover:bg-gray-200 transition-all duration-200 text-sm font-medium text-gray-600">
              <MessageCircle className="w-4 h-4" />
              <span>Discuss</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
