import React, { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, FileText, Download, Filter } from 'lucide-react';
import { useAuth } from '../../lib/auth-context';
import { getServerUrl, getAuthHeaders } from '../../lib/supabase';
import { motion } from 'motion/react';

interface StudyMaterial {
  id: string;
  title: string;
  subject: string;
  chapter: string;
  topic: string;
  fileUrl: string;
  fileType: string;
  thumbnailUrl?: string;
}

interface StudyNotesProps {
  onBack: () => void;
}

export const StudyNotes: React.FC<StudyNotesProps> = ({ onBack }) => {
  const { accessToken } = useAuth();
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [filteredMaterials, setFilteredMaterials] = useState<StudyMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedMaterial, setSelectedMaterial] = useState<StudyMaterial | null>(null);

  useEffect(() => {
    fetchStudyMaterials();
  }, []);

  useEffect(() => {
    if (selectedSubject === 'all') {
      setFilteredMaterials(materials);
    } else {
      setFilteredMaterials(materials.filter((m) => m.subject === selectedSubject));
    }
  }, [selectedSubject, materials]);

  const fetchStudyMaterials = async () => {
    try {
      const response = await fetch(getServerUrl('/study-materials'), {
        headers: getAuthHeaders(accessToken || undefined),
      });
      const data = await response.json();
      setMaterials(data.materials || []);
      setFilteredMaterials(data.materials || []);
    } catch (error) {
      console.error('Error fetching study materials:', error);
    } finally {
      setLoading(false);
    }
  };

  const subjects = ['all', ...new Set(materials.map((m) => m.subject))];

  if (selectedMaterial) {
    return (
      <div className="min-h-screen bg-gray-900">
        <div className="bg-gray-800 text-white px-4 py-4">
          <div className="max-w-7xl mx-auto">
            <button
              onClick={() => setSelectedMaterial(null)}
              className="flex items-center gap-2 text-white hover:text-gray-300 mb-2"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Materials
            </button>
            <h2 className="text-white">{selectedMaterial.title}</h2>
          </div>
        </div>

        <div className="max-w-7xl mx-auto p-4">
          {selectedMaterial.fileType === 'pdf' ? (
            <iframe
              src={selectedMaterial.fileUrl}
              className="w-full h-screen bg-white rounded-lg"
              title={selectedMaterial.title}
            />
          ) : (
            <img
              src={selectedMaterial.fileUrl}
              alt={selectedMaterial.title}
              className="w-full max-w-4xl mx-auto bg-white rounded-lg"
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-4 py-6 md:px-8 md:py-8">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-white hover:text-blue-100 mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <div className="flex items-center gap-3">
            <BookOpen className="w-8 h-8" />
            <div>
              <h1>Study Materials</h1>
              <p className="text-blue-100">Access notes, PDFs and study resources</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 md:px-8">
          <div className="flex items-center gap-2 overflow-x-auto">
            <Filter className="w-5 h-5 text-gray-500 flex-shrink-0" />
            {subjects.map((subject) => (
              <button
                key={subject}
                onClick={() => setSelectedSubject(subject)}
                className={`px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
                  selectedSubject === subject
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {subject === 'all' ? 'All Subjects' : subject}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 md:px-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredMaterials.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No study materials found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMaterials.map((material, index) => (
              <motion.div
                key={material.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
              >
                <div className="relative h-48 bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center">
                  {material.thumbnailUrl ? (
                    <img
                      src={material.thumbnailUrl}
                      alt={material.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FileText className="w-16 h-16 text-white" />
                  )}
                  <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm text-white px-3 py-1 rounded-full uppercase">
                    {material.fileType}
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full">
                      {material.subject}
                    </span>
                  </div>
                  <h3 className="text-gray-900 mb-2 line-clamp-2">{material.title}</h3>
                  <p className="text-gray-600 mb-1">Chapter: {material.chapter}</p>
                  <p className="text-gray-500 mb-4">{material.topic}</p>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedMaterial(material)}
                      className="flex-1 py-2 px-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl hover:shadow-lg transition-shadow"
                    >
                      View
                    </button>
                    <a
                      href={material.fileUrl}
                      download
                      className="p-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
                    >
                      <Download className="w-5 h-5" />
                    </a>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
