'use client';

import { useState } from 'react';
import { ChevronUp, MessageCircle, Clock, AlertCircle, CheckCircle, Zap, Tag } from 'lucide-react';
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

  const getPriorityConfig = (priority?: string) => {
    switch (priority) {
      case 'high':
        return { icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' };
      case 'medium':
        return { icon: Zap, color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200' };
      case 'low':
        return { icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' };
      default:
        return { icon: Clock, color: 'text-gray-600', bg: 'bg-gray-50', border: 'border-gray-200' };
    }
  };

  const getStatusConfig = (status?: string) => {
    switch (status) {
      case 'new':
        return { label: 'New', color: 'text-blue-700', bg: 'bg-blue-100' };
      case 'in-progress':
        return { label: 'In Progress', color: 'text-yellow-700', bg: 'bg-yellow-100' };
      case 'resolved':
        return { label: 'Resolved', color: 'text-green-700', bg: 'bg-green-100' };
      case 'closed':
        return { label: 'Closed', color: 'text-gray-700', bg: 'bg-gray-100' };
      default:
        return { label: 'New', color: 'text-blue-700', bg: 'bg-blue-100' };
    }
  };

  const getCategoryConfig = (category?: string) => {
    switch (category) {
      case 'bug':
        return { label: 'Bug', color: 'text-red-600', bg: 'bg-red-50' };
      case 'feature':
        return { label: 'Feature', color: 'text-purple-600', bg: 'bg-purple-50' };
      case 'improvement':
        return { label: 'Improvement', color: 'text-green-600', bg: 'bg-green-50' };
      case 'question':
        return { label: 'Question', color: 'text-blue-600', bg: 'bg-blue-50' };
      default:
        return { label: 'General', color: 'text-gray-600', bg: 'bg-gray-50' };
    }
  };

  const priorityConfig = getPriorityConfig(feedback.priority);
  const statusConfig = getStatusConfig(feedback.status);
  const categoryConfig = getCategoryConfig(feedback.category);

  return (
    <div className={cn(
      "feedback-card relative",
      feedback.priority === 'high' && "ring-2 ring-red-200 ring-opacity-50"
    )}>
      {/* Priority Indicator */}
      {feedback.priority && (
        <div className={cn(
          "absolute top-4 right-4 p-1.5 rounded-full",
          priorityConfig.bg,
          priorityConfig.border,
          "border"
        )}>
          <priorityConfig.icon className={cn("w-3 h-3", priorityConfig.color)} />
        </div>
      )}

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
        <div className="flex-1 min-w-0 pr-12">
          <div className="flex items-center gap-2 mb-2">
            <h4 className="font-semibold text-gray-900 text-sm">
              {feedback.user?.displayName || 'Anonymous'}
            </h4>
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatDate(feedback.createdAt)}
            </span>
          </div>

          {/* Status and Category Badges */}
          <div className="flex items-center gap-2 mb-2">
            <span className={cn(
              "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium",
              statusConfig.bg,
              statusConfig.color
            )}>
              {statusConfig.label}
            </span>
            
            <span className={cn(
              "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium",
              categoryConfig.bg,
              categoryConfig.color
            )}>
              {categoryConfig.label}
            </span>

            {feedback.priority && (
              <span className={cn(
                "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium capitalize",
                priorityConfig.bg,
                priorityConfig.color
              )}>
                {feedback.priority} Priority
              </span>
            )}
          </div>

          <h3 className="font-semibold text-gray-900 mb-2 text-base leading-tight">{feedback.title}</h3>
          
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

          {/* Tags */}
          {feedback.tags && feedback.tags.length > 0 && (
            <div className="mb-3">
              <div className="flex items-center gap-1 flex-wrap">
                <Tag className="w-3 h-3 text-gray-400" />
                {feedback.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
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
