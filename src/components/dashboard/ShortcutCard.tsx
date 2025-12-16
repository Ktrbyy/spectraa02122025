import React from 'react';
import { motion } from 'motion/react';

interface ShortcutCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  gradient: string;
  onClick: () => void;
}

export const ShortcutCard: React.FC<ShortcutCardProps> = ({
  icon,
  title,
  description,
  gradient,
  onClick,
}) => {
  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`${gradient} rounded-2xl p-4 text-white text-left w-full shadow-lg hover:shadow-xl transition-all`}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 p-2 bg-white/20 backdrop-blur-sm rounded-lg">
          {icon}
        </div>
        <div>
          <h3 className="font-semibold text-sm">{title}</h3>
          <p className="text-xs opacity-90">{description}</p>
        </div>
      </div>
    </motion.button>
  );
};
