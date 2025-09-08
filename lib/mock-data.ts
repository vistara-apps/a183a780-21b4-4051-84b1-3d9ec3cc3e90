import { Feedback, User } from './types';

export const mockUsers: User[] = [
  {
    userId: 'user1',
    farcasterId: 'fid123',
    displayName: 'Makedonov',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face'
  },
  {
    userId: 'user2',
    farcasterId: 'fid456',
    displayName: 'Trending Topics',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face'
  },
  {
    userId: 'user3',
    farcasterId: 'fid789',
    displayName: 'Humanistic Reels',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=40&h=40&fit=crop&crop=face'
  },
  {
    userId: 'user4',
    farcasterId: 'fid101',
    displayName: 'Link Pools',
    avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face'
  }
];

export const mockFeedback: Feedback[] = [
  {
    feedbackId: 'feedback1',
    userId: 'user1',
    title: 'My AlexGina',
    description: 'Feedback for submission should include detailed context about the issue and proposed improvements.',
    proposedSolution: 'Implement a structured form with clear categories and validation.',
    impact: 'This would improve the quality of feedback submissions by 40%.',
    upvotes: 12,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    user: mockUsers[0],
    hasUserVoted: false
  },
  {
    feedbackId: 'feedback2',
    userId: 'user2',
    title: 'Community Ideas Clarity',
    description: 'The current feedback system needs better organization and categorization to help teams prioritize effectively.',
    proposedSolution: 'Add tags and filtering options to organize feedback by category, priority, and status.',
    impact: 'Teams could process feedback 60% faster with better organization.',
    upvotes: 8,
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    user: mockUsers[1],
    hasUserVoted: true
  },
  {
    feedbackId: 'feedback3',
    userId: 'user3',
    title: 'Massive Feedback',
    description: 'We need a way to handle large volumes of feedback without overwhelming the review process.',
    proposedSolution: 'Implement AI-powered categorization and duplicate detection to streamline the review process.',
    impact: 'Could reduce review time by 50% and improve feedback quality.',
    upvotes: 15,
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    user: mockUsers[2],
    hasUserVoted: false
  },
  {
    feedbackId: 'feedback4',
    userId: 'user4',
    title: 'Enhanced User Experience',
    description: 'The feedback interface should be more intuitive and provide better guidance for users.',
    proposedSolution: 'Add tooltips, examples, and a step-by-step wizard for feedback submission.',
    impact: 'Would increase feedback submission completion rate by 35%.',
    upvotes: 6,
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    user: mockUsers[3],
    hasUserVoted: false
  }
];
