import React, { useEffect, useState } from 'react';
import { ArrowLeft, PlayCircle, Clock, Filter } from 'lucide-react';
import { useAuth } from '../../lib/auth-context';
import { getServerUrl, getAuthHeaders } from '../../lib/supabase';
import { motion } from 'motion/react';

interface RecordedClassType {
  id: string;
  title: string;
  category: string;
  subcategory: string;
  videoUrl: string;
  thumbnailUrl?: string;
  duration: string;
  description: string;
}

interface RecordedClassProps {
  onBack: () => void;
}

export const RecordedClass: React.FC<RecordedClassProps> = ({ onBack }) => {
  const { accessToken, user } = useAuth();
  const [classes, setClasses] = useState<RecordedClassType[]>([]);
  const [filteredClasses, setFilteredClasses] = useState<RecordedClassType[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedVideo, setSelectedVideo] = useState<RecordedClassType | null>(null);

  useEffect(() => {
    fetchRecordedClasses();
  }, []);

  useEffect(() => {
    if (selectedCategory === 'all') {
      setFilteredClasses(classes);
    } else {
      setFilteredClasses(classes.filter((c) => c.category === selectedCategory));
    }
  }, [selectedCategory, classes]);

  const fetchRecordedClasses = async () => {
    try {
      const response = await fetch(getServerUrl('/recorded-classes'), {
        headers: getAuthHeaders(accessToken || undefined),
      });
      const data = await response.json();
      setClasses(data.classes || []);
      setFilteredClasses(data.classes || []);
    } catch (error) {
      console.error('Error fetching recorded classes:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['all', ...new Set(classes.map((c) => c.category))];

  const handlePlayVideo = async (video: RecordedClassType) => {
    setSelectedVideo(video);
    
    // Save to watch history
    if (user) {
      try {
        await fetch(getServerUrl('/watch-history'), {
          method: 'POST',
          headers: getAuthHeaders(accessToken || undefined),
          body: JSON.stringify({
            videoId: video.id,
            videoTitle: video.title,
            progress: 0,
            duration: video.duration,
            thumbnailUrl: video.thumbnailUrl,
          }),
        });
      } catch (error) {
        console.error('Error saving watch history:', error);
      }
    }
  };

  if (selectedVideo) {
    return (
      <div className="min-h-screen bg-black">
        <div className="max-w-7xl mx-auto">
          <div className="bg-black text-white px-4 py-4">
            <button
              onClick={() => setSelectedVideo(null)}
              className="flex items-center gap-2 text-white hover:text-gray-300"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Classes
            </button>
          </div>

          <div className="aspect-video bg-gray-900">
            <iframe
              src={selectedVideo.videoUrl}
              className="w-full h-full"
              allowFullScreen
              title={selectedVideo.title}
            />
          </div>

          <div className="bg-white px-4 py-6 md:px-8">
            <div className="inline-block px-3 py-1 bg-purple-100 text-purple-700 rounded-full mb-3">
              {selectedVideo.category}
            </div>
            <h1 className="text-gray-900 mb-2">{selectedVideo.title}</h1>
            <p className="text-gray-600 mb-4">{selectedVideo.description}</p>
            <div className="flex items-center gap-2 text-gray-500">
              <Clock className="w-4 h-4" />
              <span>{selectedVideo.duration}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white px-4 py-6 md:px-8 md:py-8">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-white hover:text-purple-100 mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <div className="flex items-center gap-3">
            <PlayCircle className="w-8 h-8" />
            <div>
              <h1>Recorded Classes</h1>
              <p className="text-purple-100">Watch video lessons anytime</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 md:px-8">
          <div className="flex items-center gap-2 overflow-x-auto">
            <Filter className="w-5 h-5 text-gray-500 flex-shrink-0" />
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {category === 'all' ? 'All' : category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 md:px-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredClasses.length === 0 ? (
          <div className="text-center py-12">
            <PlayCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No recorded classes found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredClasses.map((video, index) => (
              <motion.div
                key={video.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow cursor-pointer"
                onClick={() => handlePlayVideo(video)}
              >
                <div className="relative h-48 bg-gradient-to-br from-purple-500 to-indigo-600 group">
                  {video.thumbnailUrl && (
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <PlayCircle className="w-16 h-16 text-white" />
                  </div>
                  <div className="absolute bottom-2 right-2 bg-black/80 text-white px-2 py-1 rounded text-sm">
                    {video.duration}
                  </div>
                </div>

                <div className="p-6">
                  <div className="inline-block px-3 py-1 bg-purple-100 text-purple-700 rounded-full mb-3">
                    {video.category}
                  </div>
                  <h3 className="text-gray-900 mb-2 line-clamp-2">{video.title}</h3>
                  <p className="text-gray-600 line-clamp-2">{video.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
