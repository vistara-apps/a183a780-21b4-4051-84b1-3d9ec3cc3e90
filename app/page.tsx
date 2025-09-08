'use client';

import { useEffect, useState } from 'react';
import { useMiniKit } from '@coinbase/onchainkit/minikit';
import { FrameHeader } from '@/components/FrameHeader';
import { FeedbackForm } from '@/components/FeedbackForm';
import { FeedbackList } from '@/components/FeedbackList';
import { StatsCard } from '@/components/StatsCard';
import { CreateFeedbackData } from '@/lib/types';
import { generateId } from '@/lib/utils';

export default function HomePage() {
  const { setFrameReady } = useMiniKit();
  const [feedbackCount, setFeedbackCount] = useState(4);

  useEffect(() => {
    setFrameReady();
  }, [setFrameReady]);

  const handleFeedbackSubmit = (data: CreateFeedbackData) => {
    console.log('New feedback submitted:', data);
    setFeedbackCount(prev => prev + 1);
    
    // Here you would typically make an API call to save the feedback
    // For now, we'll just log it and update the count
  };

  const handleUpvote = (feedbackId: string) => {
    console.log('Upvoted feedback:', feedbackId);
    
    // Here you would typically make an API call to record the vote
    // For now, we'll just log it
  };

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-2xl mx-auto">
        <FrameHeader />
        
        {/* Enhanced Stats */}
        <StatsCard
          totalFeedback={feedbackCount}
          activeDiscussions={24}
          resolvedCount={8}
          avgResponseTime={2.5}
        />

        {/* Feedback Form */}
        <div className="mb-6">
          <FeedbackForm
            variant="compact"
            onSubmit={handleFeedbackSubmit}
          />
        </div>

        {/* Feedback List */}
        <FeedbackList onUpvote={handleUpvote} />
      </div>
    </div>
  );
}
