import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Zap } from 'lucide-react';
import { Chapter, Progress } from '../../lib/hooks';

interface ContinueLearningProps {
  chapters: Chapter[];
  progress: Progress | null;
  onStart: (chapter: Chapter) => void;
}

export const ContinueLearning: React.FC<ContinueLearningProps> = ({
  chapters,
  progress,
  onStart,
}) => {
  const nextIncompleteChapter = useMemo(() => {
    if (!chapters.length || !progress) return null;
    
    const completed = new Set(progress.completedChapters);
    return chapters.find(ch => !completed.has(ch.id)) || null;
  }, [chapters, progress]);

  if (!nextIncompleteChapter) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl p-6 text-white shadow-lg"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-5 h-5" />
            <span className="text-sm font-medium opacity-90">Continue Learning</span>
          </div>
          <h3 className="text-2xl font-bold mb-2">{nextIncompleteChapter.title}</h3>
          <p className="text-sm opacity-90 mb-4 line-clamp-2">{nextIncompleteChapter.description}</p>
          <button
            onClick={() => onStart(nextIncompleteChapter)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
          >
            Start Chapter
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        {nextIncompleteChapter.thumbnailUrl && (
          <img
            src={nextIncompleteChapter.thumbnailUrl}
            alt={nextIncompleteChapter.title}
            className="w-24 h-24 rounded-lg object-cover flex-shrink-0"
          />
        )}
      </div>
    </motion.div>
  );
};
