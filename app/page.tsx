'use client';

import { useEffect, useState } from 'react';
import { useMiniKit } from '@coinbase/onchainkit/minikit';
import { FrameHeader } from '@/components/FrameHeader';
import { FeedbackForm } from '@/components/FeedbackForm';
import { FeedbackList } from '@/components/FeedbackList';
import { PaymentFlow } from '@/components/PaymentFlow';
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

  const handlePaymentSuccess = (transactionHash: string) => {
    console.log('Payment successful:', transactionHash);
    // Here you could update UI, show success message, etc.
  };

  const handlePaymentError = (error: string) => {
    console.error('Payment failed:', error);
    // Here you could show error message, retry options, etc.
  };

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-2xl mx-auto">
        <FrameHeader />
        
        {/* Stats */}
        <div className="glass-card p-4 rounded-lg mb-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{feedbackCount}</div>
              <div className="text-sm text-gray-600">Total Feedback</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-accent">24</div>
              <div className="text-sm text-gray-600">Active Discussions</div>
            </div>
          </div>
        </div>

        {/* X402 Payment Flow Demo */}
        <div className="mb-6">
          <PaymentFlow
            onPaymentSuccess={handlePaymentSuccess}
            onPaymentError={handlePaymentError}
            defaultAmount="0.50"
          />
        </div>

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
