import React, { useEffect, useState } from 'react';
import { ArrowLeft, Bell, Calendar } from 'lucide-react';
import { useAuth } from '../../lib/auth-context';
import { getServerUrl, getAuthHeaders } from '../../lib/supabase';
import { motion } from 'motion/react';

interface Update {
  id: string;
  title: string;
  content: string;
  imageUrl?: string;
  type: string;
  createdAt: string;
}

interface UpdatesProps {
  onBack: () => void;
}

export const Updates: React.FC<UpdatesProps> = ({ onBack }) => {
  const { accessToken } = useAuth();
  const [updates, setUpdates] = useState<Update[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUpdates();
  }, []);

  const fetchUpdates = async () => {
    try {
      const response = await fetch(getServerUrl('/updates'), {
        headers: getAuthHeaders(accessToken || undefined),
      });
      const data = await response.json();
      setUpdates(data.updates || []);
    } catch (error) {
      console.error('Error fetching updates:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'announcement':
        return 'bg-blue-100 text-blue-700';
      case 'event':
        return 'bg-purple-100 text-purple-700';
      case 'news':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-500 to-rose-600 text-white px-4 py-6 md:px-8 md:py-8">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-white hover:text-pink-100 mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <div className="flex items-center gap-3">
            <Bell className="w-8 h-8" />
            <div>
              <h1>Updates & News</h1>
              <p className="text-pink-100">Stay updated with latest announcements</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8 md:px-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-pink-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : updates.length === 0 ? (
          <div className="text-center py-12">
            <Bell className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No updates yet</p>
            <p className="text-gray-500">Check back later for announcements and news</p>
          </div>
        ) : (
          <div className="space-y-6">
            {updates.map((update, index) => (
              <motion.div
                key={update.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
              >
                {update.imageUrl && (
                  <img
                    src={update.imageUrl}
                    alt={update.title}
                    className="w-full h-64 object-cover"
                  />
                )}
                
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <span className={`px-3 py-1 rounded-full capitalize ${getTypeColor(update.type)}`}>
                      {update.type}
                    </span>
                    <div className="flex items-center gap-2 text-gray-500">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDate(update.createdAt)}</span>
                    </div>
                  </div>

                  <h2 className="text-gray-900 mb-3">{update.title}</h2>
                  <p className="text-gray-700 whitespace-pre-line">{update.content}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
