'use client';

import { useEffect, useState } from 'react';
import { useMiniKit } from '@coinbase/onchainkit/minikit';
import { FrameHeader } from '@/components/FrameHeader';
import { FeedbackForm } from '@/components/FeedbackForm';
import { FeedbackList } from '@/components/FeedbackList';
import { CreateFeedbackData } from '@/lib/types';
import { Toaster } from 'react-hot-toast';
import { TrendingUp, MessageSquare } from 'lucide-react';

export default function HomePage() {
  const { setFrameReady } = useMiniKit();
  const [feedbackCount, setFeedbackCount] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [stats, setStats] = useState({
    totalFeedback: 0,
    totalVotes: 0,
  });

  useEffect(() => {
    setFrameReady();
    fetchStats();
  }, [setFrameReady]);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/feedback?limit=1');
      const result = await response.json();
      
      if (response.ok && result.pagination) {
        setStats({
          totalFeedback: result.pagination.total || 0,
          totalVotes: result.pagination.totalVotes || 0,
        });
        setFeedbackCount(result.pagination.total || 0);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleFeedbackSubmit = (data: CreateFeedbackData) => {
    console.log('New feedback submitted:', data);
    setFeedbackCount(prev => prev + 1);
    setRefreshKey(prev => prev + 1);
    fetchStats(); // Refresh stats
  };

  const handleUpvote = (feedbackId: string) => {
    console.log('Upvoted feedback:', feedbackId);
    fetchStats(); // Refresh stats to update vote count
  };

  return (
    <div className="min-h-screen p-4 bg-gradient-to-br from-blue-50 via-white to-green-50">
      <div className="max-w-2xl mx-auto">
        <FrameHeader />
        
        {/* Stats */}
        <div className="glass-card p-4 rounded-lg mb-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-1">
                <MessageSquare className="w-5 h-5 text-primary" />
                <div className="text-2xl font-bold text-primary">{stats.totalFeedback}</div>
              </div>
              <div className="text-sm text-gray-600">Total Feedback</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-1">
                <TrendingUp className="w-5 h-5 text-accent" />
                <div className="text-2xl font-bold text-accent">{stats.totalVotes}</div>
              </div>
              <div className="text-sm text-gray-600">Community Votes</div>
            </div>
          </div>
        </div>

        {/* Feedback Form */}
        <div className="mb-6">
          <FeedbackForm
            variant="compact"
            onSubmit={handleFeedbackSubmit}
          />
        </div>

        {/* Feedback List */}
        <FeedbackList key={refreshKey} onUpvote={handleUpvote} />
      </div>
      
      {/* Toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
            borderRadius: '8px',
            fontSize: '14px',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: 'hsl(130, 70%, 45%)',
              secondary: '#fff',
            },
          },
          error: {
            duration: 5000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
          loading: {
            iconTheme: {
              primary: 'hsl(210, 100%, 50%)',
              secondary: '#fff',
            },
          },
        }}
      />
    </div>
  );
}
