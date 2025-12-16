import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, Lightbulb, MessageCircle, Clock } from 'lucide-react';
import { Progress } from '../../lib/hooks';
import { ProgressDonut } from './ProgressDonut';

interface ProgressSummaryProps {
  progress: Progress | null;
  totalChapters: number;
}

export const ProgressSummary: React.FC<ProgressSummaryProps> = ({
  progress,
  totalChapters,
}) => {
  const completionPercentage = totalChapters > 0 
    ? Math.round((progress?.totalChaptersCompleted || 0) / totalChapters * 100)
    : 0;

  const stats = [
    {
      icon: BookOpen,
      label: 'Chapters',
      value: `${progress?.totalChaptersCompleted || 0}/${totalChapters}`,
      color: 'text-blue-600',
      bg: 'bg-blue-100',
    },
    {
      icon: Lightbulb,
      label: 'Notes',
      value: progress?.notesCount || 0,
      color: 'text-yellow-600',
      bg: 'bg-yellow-100',
    },
    {
      icon: MessageCircle,
      label: 'Doubts',
      value: progress?.doubtsCount || 0,
      color: 'text-green-600',
      bg: 'bg-green-100',
    },
    {
      icon: Clock,
      label: 'Time Spent',
      value: `${Math.floor((progress?.timeSpent || 0) / 60)}h`,
      color: 'text-purple-600',
      bg: 'bg-purple-100',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-white rounded-3xl p-6 shadow-lg"
    >
      <h2 className="text-xl font-bold text-gray-900 mb-6">Your Progress</h2>
      
      <div className="flex flex-col md:flex-row items-center gap-8">
        <div className="flex-shrink-0">
          <div className="flex flex-col items-center">
            <ProgressDonut percentage={completionPercentage} size="lg" />
            <p className="text-center text-xs text-gray-600 mt-2">Course Progress</p>
          </div>
        </div>
        
        <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className={`${stat.bg} rounded-xl p-4 text-center`}
              >
                <Icon className={`w-6 h-6 ${stat.color} mx-auto mb-2`} />
                <p className="text-xs text-gray-600">{stat.label}</p>
                <p className="text-lg font-bold text-gray-900">{stat.value}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};
