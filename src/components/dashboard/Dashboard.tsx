import React from 'react';
import { 
  Video, 
  PlayCircle, 
  BookOpen, 
  MessageCircle, 
  ClipboardList, 
  History, 
  Bell, 
  User,
  LogOut,
  Settings
} from 'lucide-react';
import { useAuth } from '../../lib/auth-context';
import { motion } from 'motion/react';

interface DashboardProps {
  onNavigate: (page: string) => void;
}

const FeatureCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  gradient: string;
  onClick: () => void;
  delay: number;
}> = ({ icon, title, gradient, onClick, delay }) => (
  <motion.button
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay }}
    onClick={onClick}
    className={`${gradient} rounded-3xl p-6 shadow-lg hover:shadow-xl transition-all hover:scale-105 text-left w-full`}
  >
    <div className="flex items-center gap-4">
      <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-3">
        {icon}
      </div>
      <span className="text-white">{title}</span>
    </div>
  </motion.button>
);

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { user, signOut } = useAuth();

  const features = [
    {
      icon: <Video className="w-6 h-6 text-white" />,
      title: 'Live Class',
      gradient: 'bg-gradient-to-br from-red-500 to-pink-600',
      page: 'live-class',
    },
    {
      icon: <PlayCircle className="w-6 h-6 text-white" />,
      title: 'Recorded Classes',
      gradient: 'bg-gradient-to-br from-purple-500 to-indigo-600',
      page: 'recorded-class',
    },
    {
      icon: <BookOpen className="w-6 h-6 text-white" />,
      title: 'Study Materials',
      gradient: 'bg-gradient-to-br from-blue-500 to-cyan-600',
      page: 'study-notes',
    },
    {
      icon: <MessageCircle className="w-6 h-6 text-white" />,
      title: 'Ask Doubt',
      gradient: 'bg-gradient-to-br from-green-500 to-emerald-600',
      page: 'ask-doubt',
    },
    {
      icon: <ClipboardList className="w-6 h-6 text-white" />,
      title: 'Quiz',
      gradient: 'bg-gradient-to-br from-orange-500 to-yellow-600',
      page: 'quiz',
    },
    {
      icon: <History className="w-6 h-6 text-white" />,
      title: 'Watch History',
      gradient: 'bg-gradient-to-br from-teal-500 to-green-600',
      page: 'watch-history',
    },
    {
      icon: <Bell className="w-6 h-6 text-white" />,
      title: 'Updates & News',
      gradient: 'bg-gradient-to-br from-pink-500 to-rose-600',
      page: 'updates',
    },
    {
      icon: <User className="w-6 h-6 text-white" />,
      title: 'My Profile',
      gradient: 'bg-gradient-to-br from-violet-500 to-purple-600',
      page: 'profile',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-6 md:px-8 md:py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="mb-1">Gravity</h1>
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
            <h2 className="text-white">{user?.name || 'Student'}</h2>
            <p className="text-purple-100">{user?.className}</p>
          </motion.div>
        </div>
      </div>

      {/* Feature Cards */}
      <div className="max-w-7xl mx-auto px-4 py-8 md:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {features.map((feature, index) => (
            <FeatureCard
              key={feature.page}
              icon={feature.icon}
              title={feature.title}
              gradient={feature.gradient}
              onClick={() => onNavigate(feature.page)}
              delay={index * 0.05}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
