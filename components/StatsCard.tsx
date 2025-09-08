'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, MessageSquare, CheckCircle, Clock } from 'lucide-react';

interface StatItem {
  label: string;
  value: number;
  icon: React.ReactNode;
  trend?: number;
  color: string;
}

interface StatsCardProps {
  totalFeedback: number;
  activeDiscussions: number;
  resolvedCount?: number;
  avgResponseTime?: number;
}

export function StatsCard({ 
  totalFeedback, 
  activeDiscussions, 
  resolvedCount = 8,
  avgResponseTime = 2.5 
}: StatsCardProps) {
  const [animatedValues, setAnimatedValues] = useState({
    totalFeedback: 0,
    activeDiscussions: 0,
    resolvedCount: 0,
    avgResponseTime: 0
  });

  // Animate counters on mount
  useEffect(() => {
    const duration = 1500;
    const steps = 60;
    const stepDuration = duration / steps;

    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);

      setAnimatedValues({
        totalFeedback: Math.round(totalFeedback * easeOutQuart),
        activeDiscussions: Math.round(activeDiscussions * easeOutQuart),
        resolvedCount: Math.round(resolvedCount * easeOutQuart),
        avgResponseTime: Math.round(avgResponseTime * easeOutQuart * 10) / 10
      });

      if (currentStep >= steps) {
        clearInterval(interval);
        setAnimatedValues({
          totalFeedback,
          activeDiscussions,
          resolvedCount,
          avgResponseTime
        });
      }
    }, stepDuration);

    return () => clearInterval(interval);
  }, [totalFeedback, activeDiscussions, resolvedCount, avgResponseTime]);

  const stats: StatItem[] = [
    {
      label: 'Total Feedback',
      value: animatedValues.totalFeedback,
      icon: <MessageSquare className="w-5 h-5" />,
      trend: 12,
      color: 'text-blue-600'
    },
    {
      label: 'Active Discussions',
      value: animatedValues.activeDiscussions,
      icon: <TrendingUp className="w-5 h-5" />,
      trend: 8,
      color: 'text-green-600'
    },
    {
      label: 'Resolved',
      value: animatedValues.resolvedCount,
      icon: <CheckCircle className="w-5 h-5" />,
      trend: 15,
      color: 'text-emerald-600'
    },
    {
      label: 'Avg Response (days)',
      value: animatedValues.avgResponseTime,
      icon: <Clock className="w-5 h-5" />,
      trend: -20,
      color: 'text-purple-600'
    }
  ];

  return (
    <div className="glass-card p-6 rounded-xl mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Community Stats</h2>
        <div className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
          Last 30 days
        </div>
      </div>
      
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div key={stat.label} className="text-center">
            <div className="flex items-center justify-center mb-2">
              <div className={`${stat.color} bg-opacity-10 p-2 rounded-lg`}>
                <div className={stat.color}>
                  {stat.icon}
                </div>
              </div>
            </div>
            
            <div className="space-y-1">
              <div className={`text-2xl font-bold ${stat.color}`}>
                {stat.value}
              </div>
              <div className="text-sm text-gray-600 font-medium">
                {stat.label}
              </div>
              
              {stat.trend && (
                <div className="flex items-center justify-center gap-1">
                  <TrendingUp 
                    className={`w-3 h-3 ${
                      stat.trend > 0 
                        ? 'text-green-500 rotate-0' 
                        : 'text-red-500 rotate-180'
                    }`} 
                  />
                  <span className={`text-xs font-medium ${
                    stat.trend > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {Math.abs(stat.trend)}%
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      
      {/* Progress indicators */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Resolution Rate</span>
          <span className="font-medium text-gray-900">
            {Math.round((resolvedCount / totalFeedback) * 100)}%
          </span>
        </div>
        <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-green-400 to-emerald-500 h-2 rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${(resolvedCount / totalFeedback) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
