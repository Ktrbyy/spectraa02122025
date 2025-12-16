import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { Chapter, Progress } from '../../lib/hooks';
import { ChapterTile } from './ChapterTile';

interface ChapterListProps {
  chapters: Chapter[];
  progress: Progress | null;
  onChapterSelect: (chapter: Chapter) => void;
}

export const ChapterList: React.FC<ChapterListProps> = ({
  chapters,
  progress,
  onChapterSelect,
}) => {
  const groupedChapters = useMemo(() => {
    const groups: Record<string, Chapter[]> = {};
    
    chapters.forEach((chapter) => {
      const module = chapter.module || 'Uncategorized';
      if (!groups[module]) {
        groups[module] = [];
      }
      groups[module].push(chapter);
    });

    return Object.entries(groups).map(([module, chapterList]) => ({
      module,
      chapters: chapterList.sort((a, b) => a.order - b.order),
    }));
  }, [chapters]);

  const getModuleCompletion = (moduleChapters: Chapter[]) => {
    if (!progress) return 0;
    const completed = moduleChapters.filter((ch) =>
      progress.completedChapters.includes(ch.id)
    ).length;
    return Math.round((completed / moduleChapters.length) * 100);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="space-y-4"
    >
      <h2 className="text-xl font-bold text-gray-900">Chapters</h2>
      
      {groupedChapters.map((group, groupIndex) => {
        const completion = getModuleCompletion(group.chapters);
        
        return (
          <motion.details
            key={group.module}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 + groupIndex * 0.05 }}
            className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100"
            open={groupIndex === 0}
          >
            <summary className="cursor-pointer p-4 hover:bg-gray-50 transition-colors flex items-center justify-between">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{group.module}</h3>
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex-1 h-2 bg-gray-200 rounded-full max-w-xs overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${completion}%` }}
                      transition={{ duration: 0.5 }}
                      className="h-full bg-gradient-to-r from-purple-600 to-blue-600"
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-600 whitespace-nowrap">
                    {completion}%
                  </span>
                </div>
              </div>
              <ChevronDown className="w-5 h-5 text-gray-400 transition-transform" />
            </summary>
            
            <div className="px-4 pb-4 bg-gray-50 border-t border-gray-100 space-y-3">
              {group.chapters.map((chapter, chIndex) => (
                <ChapterTile
                  key={chapter.id}
                  chapter={chapter}
                  isCompleted={progress?.completedChapters.includes(chapter.id) || false}
                  onClick={() => onChapterSelect(chapter)}
                  delay={0.05 * chIndex}
                />
              ))}
            </div>
          </motion.details>
        );
      })}
    </motion.div>
  );
};
