import React, { useEffect, useState } from 'react';
import { ArrowLeft, Play, CheckCircle } from 'lucide-react';
import { useAuth } from '../../lib/auth-context';
import { useChapters, useProgress } from '../../lib/hooks';
import { motion } from 'motion/react';

interface ChapterPlayerProps {
  chapterId: string;
  onBack: () => void;
}

export const ChapterPlayer: React.FC<ChapterPlayerProps> = ({
  chapterId,
  onBack,
}) => {
  const { user } = useAuth();
  const { chapters } = useChapters();
  const { progress, completeChapter } = useProgress(user?.id);
  
  const chapter = chapters.find((ch) => ch.id === chapterId);
  const isCompleted = progress?.completedChapters.includes(chapterId) || false;

  const handleMarkComplete = async () => {
    if (chapterId) {
      await completeChapter(chapterId);
    }
  };

  if (!chapter) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Chapter not found</p>
          <button
            onClick={onBack}
            className="mt-4 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-purple-600 hover:text-purple-700 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back</span>
          </button>
          {isCompleted && (
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Completed</span>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg overflow-hidden"
        >
          {/* Video Container */}
          <div className="relative bg-black aspect-video flex items-center justify-center">
            {chapter.videoUrl ? (
              <iframe
                src={chapter.videoUrl}
                title={chapter.title}
                className="w-full h-full"
                allowFullScreen
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-white">
                <Play className="w-16 h-16 opacity-50 mb-4" />
                <p className="text-center">Video player will appear here</p>
              </div>
            )}
          </div>

          {/* Chapter Details */}
          <div className="p-6 md:p-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{chapter.title}</h1>
            <p className="text-sm text-gray-500 mb-4">Module: {chapter.module}</p>
            
            <p className="text-gray-700 mb-6 leading-relaxed">{chapter.description}</p>

            <div className="flex flex-wrap items-center gap-4 mb-6">
              <div className="flex items-center gap-2 text-gray-600">
                <span className="text-sm">Duration:</span>
                <span className="font-semibold">{chapter.duration}</span>
              </div>
            </div>

            {!isCompleted ? (
              <button
                onClick={handleMarkComplete}
                className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg transition-shadow"
              >
                Mark as Complete
              </button>
            ) : (
              <div className="w-full px-6 py-3 bg-green-100 text-green-700 rounded-lg font-semibold text-center">
                ✓ Chapter Completed
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
