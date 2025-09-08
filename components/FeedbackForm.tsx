'use client';

import { useState } from 'react';
import { Send, Lightbulb, Target, Zap, AlertCircle, Plus, X } from 'lucide-react';
import { CreateFeedbackData } from '@/lib/types';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

interface FeedbackFormProps {
  variant?: 'default' | 'compact';
  onSubmit?: (data: CreateFeedbackData) => void;
  onCancel?: () => void;
}

export function FeedbackForm({ variant = 'compact', onSubmit, onCancel }: FeedbackFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState<CreateFeedbackData>({
    title: '',
    description: '',
    proposedSolution: '',
    impact: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<CreateFeedbackData>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<CreateFeedbackData> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.length < 5) {
      newErrors.title = 'Title must be at least 5 characters';
    } else if (formData.title.length > 100) {
      newErrors.title = 'Title must be less than 100 characters';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    } else if (formData.description.length > 1000) {
      newErrors.description = 'Description must be less than 1000 characters';
    }

    if (!formData.proposedSolution.trim()) {
      newErrors.proposedSolution = 'Proposed solution is required';
    } else if (formData.proposedSolution.length < 10) {
      newErrors.proposedSolution = 'Proposed solution must be at least 10 characters';
    } else if (formData.proposedSolution.length > 1000) {
      newErrors.proposedSolution = 'Proposed solution must be less than 1000 characters';
    }

    if (!formData.impact.trim()) {
      newErrors.impact = 'Impact is required';
    } else if (formData.impact.length < 5) {
      newErrors.impact = 'Impact must be at least 5 characters';
    } else if (formData.impact.length > 500) {
      newErrors.impact = 'Impact must be less than 500 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setIsSubmitting(true);
    
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to submit feedback');
      }

      toast.success('Feedback submitted successfully!');
      
      // Reset form after successful submission
      setFormData({
        title: '',
        description: '',
        proposedSolution: '',
        impact: '',
      });
      setErrors({});
      setIsOpen(false);
      
      // Call the parent onSubmit handler
      if (onSubmit) {
        onSubmit(formData);
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to submit feedback');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof CreateFeedbackData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined,
      }));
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
    setErrors({});
    if (onCancel) {
      onCancel();
    }
  };

  const isFormValid = formData.title.trim() && formData.description.trim() && 
                     formData.proposedSolution.trim() && formData.impact.trim();

  if (!isOpen) {
    return (
      <motion.button
        onClick={() => setIsOpen(true)}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full glass-card p-4 rounded-lg hover:bg-opacity-95 transition-all duration-200 flex items-center justify-center gap-2 text-primary font-medium"
      >
        <Plus className="w-5 h-5" />
        Submit New Feedback
      </motion.button>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 rounded-lg"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold text-gray-900">Submit Feedback</h3>
        </div>
        <button
          onClick={handleCancel}
          className="p-1 hover:bg-gray-100 rounded-full transition-colors duration-200"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Title *
          </label>
          <input
            id="title"
            type="text"
            value={formData.title}
            onChange={(e) => handleInputChange('title', e.target.value)}
            placeholder="Brief title for your feedback..."
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors ${
              errors.title ? 'border-red-500' : 'border-gray-300'
            }`}
            maxLength={100}
            required
          />
          <div className="flex justify-between items-center mt-1">
            <AnimatePresence>
              {errors.title && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-1 text-red-500 text-xs"
                >
                  <AlertCircle className="w-3 h-3" />
                  {errors.title}
                </motion.div>
              )}
            </AnimatePresence>
            <span className="text-xs text-gray-500">{formData.title.length}/100</span>
          </div>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description *
          </label>
          <textarea
            id="description"
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            placeholder="Describe the issue or idea in detail..."
            rows={variant === 'compact' ? 3 : 4}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none transition-colors ${
              errors.description ? 'border-red-500' : 'border-gray-300'
            }`}
            maxLength={1000}
            required
          />
          <div className="flex justify-between items-center mt-1">
            <AnimatePresence>
              {errors.description && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-1 text-red-500 text-xs"
                >
                  <AlertCircle className="w-3 h-3" />
                  {errors.description}
                </motion.div>
              )}
            </AnimatePresence>
            <span className="text-xs text-gray-500">{formData.description.length}/1000</span>
          </div>
        </div>

        {/* Proposed Solution */}
        <div>
          <label htmlFor="solution" className="flex items-center gap-1 text-sm font-medium text-gray-700 mb-1">
            <Target className="w-4 h-4" />
            Proposed Solution *
          </label>
          <textarea
            id="solution"
            value={formData.proposedSolution}
            onChange={(e) => handleInputChange('proposedSolution', e.target.value)}
            placeholder="How would you solve this or implement this idea?"
            rows={variant === 'compact' ? 2 : 3}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none transition-colors ${
              errors.proposedSolution ? 'border-red-500' : 'border-gray-300'
            }`}
            maxLength={1000}
            required
          />
          <div className="flex justify-between items-center mt-1">
            <AnimatePresence>
              {errors.proposedSolution && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-1 text-red-500 text-xs"
                >
                  <AlertCircle className="w-3 h-3" />
                  {errors.proposedSolution}
                </motion.div>
              )}
            </AnimatePresence>
            <span className="text-xs text-gray-500">{formData.proposedSolution.length}/1000</span>
          </div>
        </div>

        {/* Impact */}
        <div>
          <label htmlFor="impact" className="flex items-center gap-1 text-sm font-medium text-gray-700 mb-1">
            <Zap className="w-4 h-4" />
            Expected Impact *
          </label>
          <textarea
            id="impact"
            value={formData.impact}
            onChange={(e) => handleInputChange('impact', e.target.value)}
            placeholder="What impact would this have on the community?"
            rows={variant === 'compact' ? 2 : 3}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none transition-colors ${
              errors.impact ? 'border-red-500' : 'border-gray-300'
            }`}
            maxLength={500}
            required
          />
          <div className="flex justify-between items-center mt-1">
            <AnimatePresence>
              {errors.impact && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-1 text-red-500 text-xs"
                >
                  <AlertCircle className="w-3 h-3" />
                  {errors.impact}
                </motion.div>
              )}
            </AnimatePresence>
            <span className="text-xs text-gray-500">{formData.impact.length}/500</span>
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="flex gap-3 pt-2">
          <motion.button
            type="submit"
            disabled={!isFormValid || isSubmitting}
            whileHover={{ scale: isFormValid && !isSubmitting ? 1.02 : 1 }}
            whileTap={{ scale: isFormValid && !isSubmitting ? 0.98 : 1 }}
            className="flex-1 bg-primary text-white py-2 px-4 rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Submit Feedback
              </>
            )}
          </motion.button>
          <button
            type="button"
            onClick={handleCancel}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </motion.div>
  );
}
