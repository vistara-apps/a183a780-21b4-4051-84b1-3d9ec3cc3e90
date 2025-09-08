'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { CreateFeedbackData } from '@/lib/types';
import { generateId } from '@/lib/utils';

interface FeedbackFormProps {
  variant?: 'compact';
  onSubmit?: (data: CreateFeedbackData) => void;
  onCancel?: () => void;
}

export function FeedbackForm({ variant = 'compact', onSubmit, onCancel }: FeedbackFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<CreateFeedbackData>({
    title: '',
    description: '',
    proposedSolution: '',
    impact: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) return;

    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (onSubmit) {
        onSubmit(formData);
      }
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        proposedSolution: '',
        impact: ''
      });
      setIsOpen(false);
    } catch (error) {
      console.error('Error submitting feedback:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setIsOpen(false);
    setFormData({
      title: '',
      description: '',
      proposedSolution: '',
      impact: ''
    });
    if (onCancel) {
      onCancel();
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="w-full glass-card p-4 rounded-lg hover:bg-opacity-95 transition-all duration-200 flex items-center justify-center gap-2 text-primary font-medium"
      >
        <Plus className="w-5 h-5" />
        Submit New Feedback
      </button>
    );
  }

  return (
    <div className="glass-card p-6 rounded-lg">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Submit Feedback</h3>
        <button
          onClick={handleCancel}
          className="p-1 hover:bg-gray-100 rounded-full transition-colors duration-200"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Title *
          </label>
          <input
            type="text"
            id="title"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            placeholder="Brief title for your feedback"
            required
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description *
          </label>
          <textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
            placeholder="Describe the issue or idea in detail"
            required
          />
        </div>

        <div>
          <label htmlFor="solution" className="block text-sm font-medium text-gray-700 mb-1">
            Proposed Solution
          </label>
          <textarea
            id="solution"
            value={formData.proposedSolution}
            onChange={(e) => setFormData(prev => ({ ...prev, proposedSolution: e.target.value }))}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
            placeholder="How would you solve this?"
          />
        </div>

        <div>
          <label htmlFor="impact" className="block text-sm font-medium text-gray-700 mb-1">
            Expected Impact
          </label>
          <textarea
            id="impact"
            value={formData.impact}
            onChange={(e) => setFormData(prev => ({ ...prev, impact: e.target.value }))}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
            placeholder="What impact would this have?"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting || !formData.title.trim() || !formData.description.trim()}
            className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="btn-secondary px-6"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
