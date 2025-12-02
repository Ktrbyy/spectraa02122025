import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Video, 
  PlayCircle, 
  BookOpen, 
  ClipboardList, 
  Bell, 
  Users,
  Plus,
  Trash2
} from 'lucide-react';
import { useAuth } from '../../lib/auth-context';
import { getServerUrl, getAuthHeaders } from '../../lib/supabase';
import { motion } from 'motion/react';

interface AdminPanelProps {
  onBack: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onBack }) => {
  const { accessToken } = useAuth();
  const [activeTab, setActiveTab] = useState<'live' | 'recorded' | 'materials' | 'quiz' | 'updates' | 'users'>('live');

  const tabs = [
    { id: 'live', label: 'Live Classes', icon: Video },
    { id: 'recorded', label: 'Recorded Classes', icon: PlayCircle },
    { id: 'materials', label: 'Study Materials', icon: BookOpen },
    { id: 'quiz', label: 'Quizzes', icon: ClipboardList },
    { id: 'updates', label: 'Updates', icon: Bell },
    { id: 'users', label: 'Users', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-700 text-white px-4 py-6 md:px-8 md:py-8">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-white hover:text-gray-300 mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </button>
          <h1>Admin Panel</h1>
          <p className="text-gray-300">Manage content and users</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex gap-2 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-4 border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'border-purple-600 text-purple-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 md:px-8">
        {activeTab === 'live' && <LiveClassAdmin accessToken={accessToken} />}
        {activeTab === 'recorded' && <RecordedClassAdmin accessToken={accessToken} />}
        {activeTab === 'materials' && <MaterialsAdmin accessToken={accessToken} />}
        {activeTab === 'quiz' && <QuizAdmin accessToken={accessToken} />}
        {activeTab === 'updates' && <UpdatesAdmin accessToken={accessToken} />}
        {activeTab === 'users' && <UsersAdmin accessToken={accessToken} />}
      </div>
    </div>
  );
};

// Live Class Admin Component
const LiveClassAdmin: React.FC<{ accessToken: string | null }> = ({ accessToken }) => {
  const [classes, setClasses] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    topic: '',
    scheduledAt: '',
    meetingLink: '',
    platform: 'Zoom',
    thumbnailUrl: '',
  });

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const response = await fetch(getServerUrl('/live-classes'), {
        headers: getAuthHeaders(accessToken || undefined),
      });
      const data = await response.json();
      setClasses(data.classes || []);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch(getServerUrl('/live-classes'), {
        method: 'POST',
        headers: getAuthHeaders(accessToken || undefined),
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setShowForm(false);
        setFormData({
          title: '',
          subject: '',
          topic: '',
          scheduledAt: '',
          meetingLink: '',
          platform: 'Zoom',
          thumbnailUrl: '',
        });
        fetchClasses();
      }
    } catch (error) {
      console.error('Error creating class:', error);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-gray-900">Live Classes</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:shadow-lg transition-shadow"
        >
          <Plus className="w-5 h-5" />
          Add Live Class
        </button>
      </div>

      {showForm && (
        <motion.form
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-lg p-6 mb-6"
        >
          <h3 className="text-gray-900 mb-4">Add New Live Class</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <input
              type="text"
              placeholder="Subject"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <input
              type="text"
              placeholder="Topic"
              value={formData.topic}
              onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <input
              type="datetime-local"
              value={formData.scheduledAt}
              onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <input
              type="url"
              placeholder="Meeting Link"
              value={formData.meetingLink}
              onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <select
              value={formData.platform}
              onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option>Zoom</option>
              <option>Google Meet</option>
              <option>YouTube Live</option>
            </select>
            <input
              type="url"
              placeholder="Thumbnail URL (optional)"
              value={formData.thumbnailUrl}
              onChange={(e) => setFormData({ ...formData, thumbnailUrl: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 md:col-span-2"
            />
          </div>
          <div className="flex gap-3 mt-4">
            <button
              type="submit"
              className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:shadow-lg transition-shadow"
            >
              Create
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </motion.form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {classes.map((cls) => (
          <div key={cls.id} className="bg-white rounded-2xl shadow-lg p-4">
            <h3 className="text-gray-900 mb-2">{cls.title}</h3>
            <p className="text-gray-600">{cls.subject}</p>
            <p className="text-gray-500">{new Date(cls.scheduledAt).toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

// Recorded Class Admin Component
const RecordedClassAdmin: React.FC<{ accessToken: string | null }> = ({ accessToken }) => {
  const [classes, setClasses] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    subcategory: '',
    videoUrl: '',
    thumbnailUrl: '',
    duration: '',
    description: '',
  });

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const response = await fetch(getServerUrl('/recorded-classes'), {
        headers: getAuthHeaders(accessToken || undefined),
      });
      const data = await response.json();
      setClasses(data.classes || []);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch(getServerUrl('/recorded-classes'), {
        method: 'POST',
        headers: getAuthHeaders(accessToken || undefined),
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setShowForm(false);
        setFormData({
          title: '',
          category: '',
          subcategory: '',
          videoUrl: '',
          thumbnailUrl: '',
          duration: '',
          description: '',
        });
        fetchClasses();
      }
    } catch (error) {
      console.error('Error creating class:', error);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-gray-900">Recorded Classes</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:shadow-lg transition-shadow"
        >
          <Plus className="w-5 h-5" />
          Add Recorded Class
        </button>
      </div>

      {showForm && (
        <motion.form
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-lg p-6 mb-6"
        >
          <h3 className="text-gray-900 mb-4">Add New Recorded Class</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <input
              type="text"
              placeholder="Category (e.g., Mathematics)"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <input
              type="text"
              placeholder="Subcategory (e.g., Algebra)"
              value={formData.subcategory}
              onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <input
              type="text"
              placeholder="Duration (e.g., 45:30)"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <input
              type="url"
              placeholder="Video URL (YouTube embed or direct link)"
              value={formData.videoUrl}
              onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 md:col-span-2"
              required
            />
            <input
              type="url"
              placeholder="Thumbnail URL (optional)"
              value={formData.thumbnailUrl}
              onChange={(e) => setFormData({ ...formData, thumbnailUrl: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 md:col-span-2"
            />
            <textarea
              placeholder="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 md:col-span-2 h-24"
              required
            />
          </div>
          <div className="flex gap-3 mt-4">
            <button
              type="submit"
              className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:shadow-lg transition-shadow"
            >
              Create
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </motion.form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {classes.map((cls) => (
          <div key={cls.id} className="bg-white rounded-2xl shadow-lg p-4">
            <h3 className="text-gray-900 mb-2">{cls.title}</h3>
            <p className="text-gray-600">{cls.category}</p>
            <p className="text-gray-500">{cls.duration}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

// Materials Admin Component
const MaterialsAdmin: React.FC<{ accessToken: string | null }> = ({ accessToken }) => {
  const [materials, setMaterials] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    chapter: '',
    topic: '',
    fileUrl: '',
    fileType: 'pdf',
    thumbnailUrl: '',
  });

  useEffect(() => {
    fetchMaterials();
  }, []);

  const fetchMaterials = async () => {
    try {
      const response = await fetch(getServerUrl('/study-materials'), {
        headers: getAuthHeaders(accessToken || undefined),
      });
      const data = await response.json();
      setMaterials(data.materials || []);
    } catch (error) {
      console.error('Error fetching materials:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch(getServerUrl('/study-materials'), {
        method: 'POST',
        headers: getAuthHeaders(accessToken || undefined),
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setShowForm(false);
        setFormData({
          title: '',
          subject: '',
          chapter: '',
          topic: '',
          fileUrl: '',
          fileType: 'pdf',
          thumbnailUrl: '',
        });
        fetchMaterials();
      }
    } catch (error) {
      console.error('Error creating material:', error);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-gray-900">Study Materials</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:shadow-lg transition-shadow"
        >
          <Plus className="w-5 h-5" />
          Add Material
        </button>
      </div>

      {showForm && (
        <motion.form
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-lg p-6 mb-6"
        >
          <h3 className="text-gray-900 mb-4">Add New Study Material</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <input
              type="text"
              placeholder="Subject"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <input
              type="text"
              placeholder="Chapter"
              value={formData.chapter}
              onChange={(e) => setFormData({ ...formData, chapter: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <input
              type="text"
              placeholder="Topic"
              value={formData.topic}
              onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <select
              value={formData.fileType}
              onChange={(e) => setFormData({ ...formData, fileType: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="pdf">PDF</option>
              <option value="image">Image</option>
              <option value="doc">Document</option>
            </select>
            <input
              type="url"
              placeholder="File URL"
              value={formData.fileUrl}
              onChange={(e) => setFormData({ ...formData, fileUrl: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <input
              type="url"
              placeholder="Thumbnail URL (optional)"
              value={formData.thumbnailUrl}
              onChange={(e) => setFormData({ ...formData, thumbnailUrl: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 md:col-span-2"
            />
          </div>
          <div className="flex gap-3 mt-4">
            <button
              type="submit"
              className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:shadow-lg transition-shadow"
            >
              Create
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </motion.form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {materials.map((material) => (
          <div key={material.id} className="bg-white rounded-2xl shadow-lg p-4">
            <h3 className="text-gray-900 mb-2">{material.title}</h3>
            <p className="text-gray-600">{material.subject}</p>
            <p className="text-gray-500">{material.chapter}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

// Quiz Admin Component
const QuizAdmin: React.FC<{ accessToken: string | null }> = ({ accessToken }) => {
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    duration: 30,
    totalMarks: 100,
  });
  const [questions, setQuestions] = useState<any[]>([{
    question: '',
    options: ['', '', '', ''],
    correctAnswer: 0,
  }]);

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const response = await fetch(getServerUrl('/quizzes'), {
        headers: getAuthHeaders(accessToken || undefined),
      });
      const data = await response.json();
      setQuizzes(data.quizzes || []);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch(getServerUrl('/quizzes'), {
        method: 'POST',
        headers: getAuthHeaders(accessToken || undefined),
        body: JSON.stringify({ ...formData, questions }),
      });

      if (response.ok) {
        setShowForm(false);
        setFormData({
          title: '',
          subject: '',
          duration: 30,
          totalMarks: 100,
        });
        setQuestions([{
          question: '',
          options: ['', '', '', ''],
          correctAnswer: 0,
        }]);
        fetchQuizzes();
      }
    } catch (error) {
      console.error('Error creating quiz:', error);
    }
  };

  const addQuestion = () => {
    setQuestions([...questions, {
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
    }]);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-gray-900">Quizzes</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:shadow-lg transition-shadow"
        >
          <Plus className="w-5 h-5" />
          Add Quiz
        </button>
      </div>

      {showForm && (
        <motion.form
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-lg p-6 mb-6"
        >
          <h3 className="text-gray-900 mb-4">Add New Quiz</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <input
              type="text"
              placeholder="Quiz Title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <input
              type="text"
              placeholder="Subject"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <input
              type="number"
              placeholder="Duration (minutes)"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <input
              type="number"
              placeholder="Total Marks"
              value={formData.totalMarks}
              onChange={(e) => setFormData({ ...formData, totalMarks: parseInt(e.target.value) })}
              className="px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
          </div>

          <h4 className="text-gray-900 mb-3">Questions</h4>
          {questions.map((q, qIndex) => (
            <div key={qIndex} className="bg-gray-50 rounded-xl p-4 mb-4">
              <input
                type="text"
                placeholder={`Question ${qIndex + 1}`}
                value={q.question}
                onChange={(e) => {
                  const newQuestions = [...questions];
                  newQuestions[qIndex].question = e.target.value;
                  setQuestions(newQuestions);
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 mb-3"
                required
              />
              {q.options.map((opt: string, oIndex: number) => (
                <input
                  key={oIndex}
                  type="text"
                  placeholder={`Option ${oIndex + 1}`}
                  value={opt}
                  onChange={(e) => {
                    const newQuestions = [...questions];
                    newQuestions[qIndex].options[oIndex] = e.target.value;
                    setQuestions(newQuestions);
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 mb-2"
                  required
                />
              ))}
              <select
                value={q.correctAnswer}
                onChange={(e) => {
                  const newQuestions = [...questions];
                  newQuestions[qIndex].correctAnswer = parseInt(e.target.value);
                  setQuestions(newQuestions);
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value={0}>Option 1 is correct</option>
                <option value={1}>Option 2 is correct</option>
                <option value={2}>Option 3 is correct</option>
                <option value={3}>Option 4 is correct</option>
              </select>
            </div>
          ))}
          
          <button
            type="button"
            onClick={addQuestion}
            className="w-full py-2 mb-4 border-2 border-dashed border-gray-300 text-gray-600 rounded-xl hover:border-purple-500 hover:text-purple-600 transition-colors"
          >
            + Add Another Question
          </button>

          <div className="flex gap-3">
            <button
              type="submit"
              className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:shadow-lg transition-shadow"
            >
              Create Quiz
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </motion.form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {quizzes.map((quiz) => (
          <div key={quiz.id} className="bg-white rounded-2xl shadow-lg p-4">
            <h3 className="text-gray-900 mb-2">{quiz.title}</h3>
            <p className="text-gray-600">{quiz.subject}</p>
            <p className="text-gray-500">{quiz.questions.length} questions</p>
          </div>
        ))}
      </div>
    </div>
  );
};

// Updates Admin Component
const UpdatesAdmin: React.FC<{ accessToken: string | null }> = ({ accessToken }) => {
  const [updates, setUpdates] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    imageUrl: '',
    type: 'announcement',
  });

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
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch(getServerUrl('/updates'), {
        method: 'POST',
        headers: getAuthHeaders(accessToken || undefined),
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setShowForm(false);
        setFormData({
          title: '',
          content: '',
          imageUrl: '',
          type: 'announcement',
        });
        fetchUpdates();
      }
    } catch (error) {
      console.error('Error creating update:', error);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-gray-900">Updates & News</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:shadow-lg transition-shadow"
        >
          <Plus className="w-5 h-5" />
          Add Update
        </button>
      </div>

      {showForm && (
        <motion.form
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-lg p-6 mb-6"
        >
          <h3 className="text-gray-900 mb-4">Add New Update</h3>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="announcement">Announcement</option>
              <option value="event">Event</option>
              <option value="news">News</option>
            </select>
            <textarea
              placeholder="Content"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 h-32"
              required
            />
            <input
              type="url"
              placeholder="Image URL (optional)"
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div className="flex gap-3 mt-4">
            <button
              type="submit"
              className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:shadow-lg transition-shadow"
            >
              Create
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </motion.form>
      )}

      <div className="space-y-4">
        {updates.map((update) => (
          <div key={update.id} className="bg-white rounded-2xl shadow-lg p-4">
            <h3 className="text-gray-900 mb-2">{update.title}</h3>
            <p className="text-gray-600 mb-2">{update.content}</p>
            <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full capitalize">
              {update.type}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Users Admin Component
const UsersAdmin: React.FC<{ accessToken: string | null }> = ({ accessToken }) => {
  const [users, setUsers] = useState<any[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('all');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch(getServerUrl('/users'), {
        headers: getAuthHeaders(accessToken || undefined),
      });
      const data = await response.json();
      setUsers(data.users || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleApprove = async (userId: string, approved: boolean) => {
    try {
      const response = await fetch(getServerUrl(`/users/${userId}/approve`), {
        method: 'PUT',
        headers: getAuthHeaders(accessToken || undefined),
        body: JSON.stringify({ approved }),
      });

      if (response.ok) {
        fetchUsers();
      }
    } catch (error) {
      console.error('Error approving user:', error);
    }
  };

  const filteredUsers = users.filter(user => {
    if (filter === 'pending') return user.approved === false;
    if (filter === 'approved') return user.approved === true;
    return true;
  });

  const pendingCount = users.filter(u => u.approved === false).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-gray-900">
          Users ({filteredUsers.length})
          {pendingCount > 0 && (
            <span className="ml-2 px-3 py-1 bg-orange-100 text-orange-700 rounded-full">
              {pendingCount} pending approval
            </span>
          )}
        </h2>
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-xl transition-colors ${
              filter === 'all'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-xl transition-colors ${
              filter === 'pending'
                ? 'bg-orange-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Pending ({pendingCount})
          </button>
          <button
            onClick={() => setFilter('approved')}
            className={`px-4 py-2 rounded-xl transition-colors ${
              filter === 'approved'
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Approved
          </button>
        </div>
      </div>
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-gray-700">Name</th>
              <th className="px-6 py-3 text-left text-gray-700">Email</th>
              <th className="px-6 py-3 text-left text-gray-700">Class</th>
              <th className="px-6 py-3 text-left text-gray-700">Status</th>
              <th className="px-6 py-3 text-left text-gray-700">Joined</th>
              <th className="px-6 py-3 text-left text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredUsers.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-gray-900">{user.name}</td>
                <td className="px-6 py-4 text-gray-600">{user.email}</td>
                <td className="px-6 py-4 text-gray-600">{user.className}</td>
                <td className="px-6 py-4">
                  {user.approved ? (
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full">
                      Approved
                    </span>
                  ) : (
                    <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full">
                      Pending
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-gray-500">
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4">
                  {!user.approved ? (
                    <button
                      onClick={() => handleApprove(user.id, true)}
                      className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors"
                    >
                      Approve
                    </button>
                  ) : (
                    <button
                      onClick={() => handleApprove(user.id, false)}
                      className="px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
                    >
                      Revoke
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};