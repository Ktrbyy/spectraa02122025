import React, { useEffect, useState } from 'react';
import { ArrowLeft, Video, Calendar, Clock, ExternalLink } from 'lucide-react';
import { useAuth } from '../../lib/auth-context';
import { getServerUrl, getAuthHeaders } from '../../lib/supabase';
import { motion } from 'motion/react';

interface LiveClassType {
  id: string;
  title: string;
  subject: string;
  topic: string;
  scheduledAt: string;
  meetingLink: string;
  platform: string;
  thumbnailUrl?: string;
}

interface LiveClassProps {
  onBack: () => void;
}

export const LiveClass: React.FC<LiveClassProps> = ({ onBack }) => {
  const { accessToken } = useAuth();
  const [classes, setClasses] = useState<LiveClassType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLiveClasses();
  }, []);

  const fetchLiveClasses = async () => {
    try {
      const response = await fetch(getServerUrl('/live-classes'), {
        headers: getAuthHeaders(accessToken || undefined),
      });
      const data = await response.json();
      setClasses(data.classes || []);
    } catch (error) {
      console.error('Error fetching live classes:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };
  };

  const isLive = (scheduledAt: string) => {
    const now = new Date();
    const scheduled = new Date(scheduledAt);
    const diff = scheduled.getTime() - now.getTime();
    return diff < 30 * 60 * 1000 && diff > -2 * 60 * 60 * 1000; // Live if within 30 min before to 2 hours after
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-500 to-pink-600 text-white px-4 py-6 md:px-8 md:py-8">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-white hover:text-red-100 mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <div className="flex items-center gap-3">
            <Video className="w-8 h-8" />
            <div>
              <h1>Live Classes</h1>
              <p className="text-red-100">Join live sessions with your teachers</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 md:px-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : classes.length === 0 ? (
          <div className="text-center py-12">
            <Video className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No live classes scheduled</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map((liveClass, index) => {
              const { date, time } = formatDateTime(liveClass.scheduledAt);
              const live = isLive(liveClass.scheduledAt);

              return (
                <motion.div
                  key={liveClass.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
                >
                  <div className="relative h-48 bg-gradient-to-br from-red-500 to-pink-600">
                    {liveClass.thumbnailUrl && (
                      <img
                        src={liveClass.thumbnailUrl}
                        alt={liveClass.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                    {live && (
                      <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded-full flex items-center gap-2 animate-pulse">
                        <span className="w-2 h-2 bg-white rounded-full"></span>
                        LIVE
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <div className="inline-block px-3 py-1 bg-red-100 text-red-700 rounded-full mb-3">
                      {liveClass.subject}
                    </div>
                    <h3 className="text-gray-900 mb-2">{liveClass.title}</h3>
                    <p className="text-gray-600 mb-4">{liveClass.topic}</p>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>{date}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>{time}</span>
                      </div>
                    </div>

                    <a
                      href={liveClass.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-xl hover:shadow-lg transition-shadow"
                    >
                      Join on {liveClass.platform}
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
