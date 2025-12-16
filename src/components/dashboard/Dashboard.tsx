import React from 'react';
import { 
  LogOut,
  Settings,
  Lightbulb,
  MessageCircle,
} from 'lucide-react';
import { useAuth } from '../../lib/auth-context';
import { useChapters, useProgress, usePerformanceRank, Chapter } from '../../lib/hooks';
import { motion } from 'motion/react';
import { ContinueLearning } from './ContinueLearning';
import { ChapterList } from './ChapterList';
import { ProgressSummary } from './ProgressSummary';
import { PerformanceRankBadge } from './PerformanceRankBadge';
import { ShortcutCard } from './ShortcutCard';

interface DashboardProps {
  onNavigate: (page: string, chapterId?: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { user, signOut } = useAuth();
  const { chapters, loading: chaptersLoading } = useChapters();
  const { progress, loading: progressLoading } = useProgress(user?.id);
  const { performanceRank } = usePerformanceRank(user?.id);

  const handleChapterSelect = (chapter: Chapter) => {
    onNavigate('chapter-player', chapter.id);
  };

  const shortcuts = [
    {
      icon: <Lightbulb className="w-5 h-5" />,
      title: 'My Notes',
      description: 'Review your study notes',
      gradient: 'bg-gradient-to-br from-yellow-500 to-orange-600',
      page: 'study-notes',
    },
    {
      icon: <MessageCircle className="w-5 h-5" />,
      title: 'Ask AI Tutor',
      description: 'Get instant answers',
      gradient: 'bg-gradient-to-br from-green-500 to-emerald-600',
      page: 'ask-doubt',
    },
  ];

  const isLoading = chaptersLoading || progressLoading;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-6 md:px-8 md:py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold mb-1">Gravity</h1>
              <p className="text-purple-100">Learn Smarter, Not Harder</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onNavigate('admin')}
                className="p-3 bg-white/10 backdrop-blur-sm rounded-xl hover:bg-white/20 transition-colors"
              >
                <Settings className="w-5 h-5" />
              </button>
              <button
                onClick={signOut}
                className="p-3 bg-white/10 backdrop-blur-sm rounded-xl hover:bg-white/20 transition-colors"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-4"
          >
            <p className="text-purple-100">Welcome back,</p>
            <h2 className="text-white text-lg font-semibold">{user?.name || 'Student'}</h2>
            <p className="text-purple-100 text-sm">{user?.className}</p>
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 md:px-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Continue Learning Section */}
            {chapters.length > 0 && (
              <ContinueLearning
                chapters={chapters}
                progress={progress}
                onStart={handleChapterSelect}
              />
            )}

            {/* Performance Rank Badge */}
            {performanceRank && (
              <PerformanceRankBadge performanceRank={performanceRank} />
            )}

            {/* Shortcuts Row */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {shortcuts.map((shortcut, index) => (
                <ShortcutCard
                  key={shortcut.page}
                  icon={shortcut.icon}
                  title={shortcut.title}
                  description={shortcut.description}
                  gradient={shortcut.gradient}
                  onClick={() => onNavigate(shortcut.page)}
                />
              ))}
            </motion.div>

            {/* Progress Summary */}
            {progress && (
              <ProgressSummary
                progress={progress}
                totalChapters={chapters.length}
              />
            )}

            {/* Chapter List */}
            {chapters.length > 0 && (
              <ChapterList
                chapters={chapters}
                progress={progress}
                onChapterSelect={handleChapterSelect}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};
