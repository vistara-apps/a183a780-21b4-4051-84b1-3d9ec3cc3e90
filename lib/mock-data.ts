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
    title: 'Improve Feedback Form UX',
    description: 'The current feedback submission form could be more intuitive with better field organization and clearer validation messages.',
    proposedSolution: 'Implement a structured form with clear categories, progressive disclosure, and inline validation.',
    impact: 'This would improve the quality of feedback submissions by 40% and reduce form abandonment.',
    upvotes: 12,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    user: mockUsers[0],
    hasUserVoted: false,
    priority: 'high',
    status: 'in-progress',
    category: 'improvement',
    tags: ['ux', 'forms', 'validation']
  },
  {
    feedbackId: 'feedback2',
    userId: 'user2',
    title: 'Add Search and Filtering',
    description: 'The current feedback system needs better organization and categorization to help teams prioritize effectively.',
    proposedSolution: 'Add tags and filtering options to organize feedback by category, priority, and status.',
    impact: 'Teams could process feedback 60% faster with better organization.',
    upvotes: 8,
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    user: mockUsers[1],
    hasUserVoted: true,
    priority: 'high',
    status: 'new',
    category: 'feature',
    tags: ['search', 'filtering', 'organization']
  },
  {
    feedbackId: 'feedback3',
    userId: 'user3',
    title: 'Mobile App Performance Issue',
    description: 'The app becomes slow and unresponsive when loading large amounts of feedback data on mobile devices.',
    proposedSolution: 'Implement virtual scrolling and pagination to handle large datasets more efficiently.',
    impact: 'Could improve mobile performance by 70% and reduce bounce rate.',
    upvotes: 15,
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    user: mockUsers[2],
    hasUserVoted: false,
    priority: 'high',
    status: 'resolved',
    category: 'bug',
    tags: ['mobile', 'performance', 'optimization']
  },
  {
    feedbackId: 'feedback4',
    userId: 'user4',
    title: 'Add Dark Mode Support',
    description: 'Many users prefer dark mode for better readability and reduced eye strain, especially during evening hours.',
    proposedSolution: 'Implement a theme toggle with system preference detection and persistent user choice.',
    impact: 'Would improve user satisfaction and accessibility for 40% of users.',
    upvotes: 6,
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    user: mockUsers[3],
    hasUserVoted: false,
    priority: 'medium',
    status: 'new',
    category: 'feature',
    tags: ['ui', 'accessibility', 'theme']
  }
];
