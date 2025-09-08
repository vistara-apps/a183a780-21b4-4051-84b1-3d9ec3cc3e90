export interface Feedback {
  feedbackId: string;
  userId: string;
  castHash?: string;
  title: string;
  description: string;
  proposedSolution: string;
  impact: string;
  upvotes: number;
  createdAt: string;
  updatedAt: string;
  user?: User;
  hasUserVoted?: boolean;
  priority?: 'high' | 'medium' | 'low';
  status?: 'new' | 'in-progress' | 'resolved' | 'closed';
  category?: 'bug' | 'feature' | 'improvement' | 'question';
  tags?: string[];
}

export interface User {
  userId: string;
  farcasterId: string;
  displayName: string;
  avatarUrl?: string;
}

export interface Vote {
  voteId: string;
  feedbackId: string;
  userId: string;
  createdAt: string;
}

export interface CreateFeedbackData {
  title: string;
  description: string;
  proposedSolution: string;
  impact: string;
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  error?: string;
}
