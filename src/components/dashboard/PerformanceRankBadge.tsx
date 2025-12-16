import React from 'react';
import { motion } from 'motion/react';
import { Trophy, TrendingUp } from 'lucide-react';
import { PerformanceRank } from '../../lib/hooks';

interface PerformanceRankBadgeProps {
  performanceRank: PerformanceRank | null;
}

export const PerformanceRankBadge: React.FC<PerformanceRankBadgeProps> = ({
  performanceRank,
}) => {
  if (!performanceRank) return null;

  const getRankColor = (rank: string) => {
    switch (rank.toLowerCase()) {
      case 'gold':
        return 'from-yellow-400 to-yellow-600';
      case 'silver':
        return 'from-gray-300 to-gray-500';
      case 'bronze':
        return 'from-orange-300 to-orange-600';
      default:
        return 'from-gray-300 to-gray-500';
    }
  };

  const isRanked = performanceRank.rank !== 'unranked';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3 }}
      className={`bg-gradient-to-br ${getRankColor(
        performanceRank.rank
      )} rounded-2xl p-4 text-white shadow-lg`}
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Trophy className="w-5 h-5" />
            <span className="text-sm font-medium opacity-90">Performance Rank</span>
          </div>
          {isRanked ? (
            <div>
              <p className="text-2xl font-bold capitalize">{performanceRank.rank}</p>
              <div className="flex items-center gap-1 mt-1">
                <TrendingUp className="w-3 h-3" />
                <p className="text-xs opacity-90">
                  Top {performanceRank.percentile}%
                </p>
              </div>
            </div>
          ) : (
            <p className="text-lg font-semibold">Unranked</p>
          )}
        </div>
        {isRanked && (
          <div className="text-right">
            <p className="text-xs opacity-90">Score</p>
            <p className="text-3xl font-bold">{performanceRank.score}</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};
