import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle, Clock, Play } from 'lucide-react';
import { Chapter } from '../../lib/hooks';

interface ChapterTileProps {
  chapter: Chapter;
  isCompleted: boolean;
  onClick: () => void;
  delay?: number;
}

export const ChapterTile: React.FC<ChapterTileProps> = ({
  chapter,
  isCompleted,
  onClick,
  delay = 0,
}) => {
  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ y: -4 }}
      onClick={onClick}
      className="w-full text-left"
    >
      <div className="bg-white rounded-xl p-4 shadow-md hover:shadow-lg transition-all border border-gray-100">
        <div className="flex gap-4">
          {chapter.thumbnailUrl ? (
            <img
              src={chapter.thumbnailUrl}
              alt={chapter.title}
              className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
            />
          ) : (
            <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-purple-200 to-blue-200 flex items-center justify-center flex-shrink-0">
              <Play className="w-8 h-8 text-purple-600" />
            </div>
          )}
          
          <div className="flex-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-gray-900 line-clamp-2">{chapter.title}</h3>
                <p className="text-xs text-gray-500 mt-1">{chapter.module}</p>
              </div>
              {isCompleted && (
                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-1" />
              )}
            </div>
            
            <div className="flex items-center gap-3 mt-2">
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-gray-400" />
                <span className="text-xs text-gray-500">{chapter.duration}</span>
              </div>
              {!isCompleted && (
                <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded font-medium">
                  Incomplete
                </span>
              )}
              {isCompleted && (
                <span className="inline-block px-2 py-1 bg-green-100 text-green-700 text-xs rounded font-medium">
                  Completed
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.button>
  );
};
