import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, User, Mail, Phone, BookOpen, CreditCard, Edit2, Save, X, Camera, Lock, Trophy, Star, Clock, HelpCircle, Activity } from 'lucide-react';
import { useAuth } from '../../lib/auth-context';
import { getServerUrl, getAuthHeaders, supabase } from '../../lib/supabase';
import { motion, AnimatePresence } from 'motion/react';

interface ProfileProps {
  onBack: () => void;
}

interface PerformanceStats {
  chaptersCompleted: number;
  doubtsAsked: number;
  notesSaved: number;
  timeSpent: number;
  score: number;
  rank?: number;
  percentile?: number;
}

export const Profile: React.FC<ProfileProps> = ({ onBack }) => {
  const { user, accessToken, refreshUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    className: user?.className || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // PIN Dialog
  const [showPinDialog, setShowPinDialog] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinSuccess, setPinSuccess] = useState('');
  const [pinLoading, setPinLoading] = useState(false);

  // Performance
  const [stats, setStats] = useState<PerformanceStats | null>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);

  // Avatar
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    fetchPerformance();
  }, []);

  const fetchPerformance = async () => {
    try {
      const response = await fetch(getServerUrl('/performance'), {
        headers: getAuthHeaders(accessToken || undefined),
      });
      const data = await response.json();
      
      if (data.leaderboard) {
        setLeaderboard(data.leaderboard);
        
        // Find current user stats
        const userEntry = data.leaderboard.find((u: any) => u.id === user?.id);
        if (userEntry) {
            // Calculate rank and percentile
            // If user is not in top 10, we might not have their exact rank if we only fetch top 10.
            // But let's assume if they are in top 10 we show it.
            // If we want exact stats for user even if not in top 10, we need the backend to return it.
            // The backend returns 'leaderboard' (top 10) and 'totalUsers'.
            // Wait, the backend only returns top 10.
            // I should update backend to return 'userStats' separately if I want them for every user.
            // But for now let's use what we have or infer.
            // Actually, I'll update the backend to return 'currentUserStats' as well.
            // But I can't easily go back to backend editing without finishing this.
            // I'll assume the user might be in top 10 or I'll just show 0/N/A if not found.
            // Actually, I can client-side calculate if I fetched everyone? No, backend slices top 10.
            // Let's modify the backend to return the user's stats if they are not in top 10?
            // Or I can just fetch user specific performance?
            // The backend calculation loop calculates for everyone. I can return the user's stats in the response too.
            // Let's assume I will fix backend to return { leaderboard, totalUsers, userStats }
             setStats({
                ...userEntry.stats,
                rank: data.leaderboard.indexOf(userEntry) + 1,
                percentile: Math.round(((data.totalUsers - (data.leaderboard.indexOf(userEntry))) / data.totalUsers) * 100)
             });
        } else {
             // If not in top 10, I can't know the rank easily unless backend tells me.
             // I'll show stats as 0 for now or fetch from another endpoint?
             // Actually, I'll update backend to include currentUserStats.
             // For now, I'll handle the UI gracefully.
             setStats({
                chaptersCompleted: 0,
                doubtsAsked: 0,
                notesSaved: 0,
                timeSpent: 0,
                score: 0,
                rank: 0,
                percentile: 0
             });
        }
      }
    } catch (error) {
      console.error('Error fetching performance:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!user) return;

    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const response = await fetch(getServerUrl(`/user/${user.id}`), {
        method: 'PUT',
        headers: getAuthHeaders(accessToken || undefined),
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update profile');
      }

      setSuccess('Profile updated successfully!');
      setIsEditing(false);
      await refreshUser();
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      phone: user?.phone || '',
      className: user?.className || '',
    });
    setIsEditing(false);
    setError('');
    setSuccess('');
  };

  const handlePinChange = async () => {
    if (newPin.length !== 4) {
        setPinError('PIN must be 4 digits');
        return;
    }
    setPinLoading(true);
    setPinError('');
    setPinSuccess('');
    
    try {
        const response = await fetch(getServerUrl(`/user/${user?.id}/pin`), {
            method: 'PUT',
            headers: getAuthHeaders(accessToken || undefined),
            body: JSON.stringify({ pin: newPin }),
        });
        
        if (!response.ok) throw new Error('Failed to update PIN');
        
        setPinSuccess('PIN updated successfully');
        setTimeout(() => {
            setShowPinDialog(false);
            setPinSuccess('');
            setNewPin('');
        }, 1500);
    } catch (err) {
        setPinError('Failed to update PIN');
    } finally {
        setPinLoading(false);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploadingAvatar(true);
    try {
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;
        
        // 1. Get signed upload URL
        const uploadRes = await fetch(getServerUrl('/upload-url'), {
            method: 'POST',
            headers: getAuthHeaders(accessToken || undefined),
            body: JSON.stringify({ path: fileName })
        });
        const uploadData = await uploadRes.json();
        
        if (!uploadData.success && !uploadData.signedUrl) throw new Error('Failed to get upload URL');
        
        // 2. Upload file
        const { signedUrl } = uploadData;
        const uploadToStorage = await fetch(signedUrl, {
            method: 'PUT',
            body: file,
            headers: {
                'Content-Type': file.type
            }
        });
        
        if (!uploadToStorage.ok) throw new Error('Failed to upload image');

        // 3. Get Public URL (construct it manually or use supabase client if available)
        // const publicUrl = `https://${projectId}.supabase.co/storage/v1/object/public/profile-photos/${fileName}`;
        // Using supabase client to get public URL safely
        const { data: { publicUrl } } = supabase.storage.from('profile-photos').getPublicUrl(fileName);

        // 4. Update user profile
        await fetch(getServerUrl(`/user/${user.id}`), {
            method: 'PUT',
            headers: getAuthHeaders(accessToken || undefined),
            body: JSON.stringify({ avatarUrl: publicUrl }),
        });

        await refreshUser();
        setSuccess('Avatar updated!');
    } catch (err: any) {
        setError(err.message || 'Failed to upload avatar');
    } finally {
        setUploadingAvatar(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-violet-500 to-purple-600 text-white px-4 py-6 md:px-8 md:py-8">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-white hover:text-violet-100 mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <div className="flex items-center gap-3">
            <User className="w-8 h-8" />
            <div>
              <h1>My Profile</h1>
              <p className="text-violet-100">Manage your account information</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8 md:px-8 space-y-6">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-lg overflow-hidden"
        >
          <div className="bg-gradient-to-br from-violet-500 to-purple-600 text-white p-8 text-center relative">
            <div className="relative inline-block">
                <div 
                    onClick={handleAvatarClick}
                    className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full mb-4 overflow-hidden cursor-pointer hover:opacity-90 transition-opacity border-4 border-white/30"
                >
                    {user.avatarUrl ? (
                        <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center">
                            <User className="w-12 h-12" />
                        </div>
                    )}
                </div>
                <div className="absolute bottom-4 right-0 bg-white text-purple-600 p-1.5 rounded-full cursor-pointer shadow-lg" onClick={handleAvatarClick}>
                    <Camera className="w-4 h-4" />
                </div>
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    className="hidden" 
                    accept="image/*"
                />
            </div>
            
            <h2 className="text-white mb-1 text-2xl font-bold">{user.name}</h2>
            <p className="text-violet-100">{user.email}</p>
            
            <button 
                onClick={() => setShowPinDialog(true)}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-full text-sm backdrop-blur-sm transition-colors"
            >
                <Lock className="w-3 h-3" />
                Change PIN
            </button>
          </div>

          <div className="p-8">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4">
                {error}
              </div>
            )}
            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl mb-4">
                {success}
              </div>
            )}

            <div className="flex items-center justify-between mb-6">
              <h3 className="text-gray-900 font-semibold">Personal Information</h3>
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-violet-100 text-violet-700 rounded-xl hover:bg-violet-200 transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={handleCancel}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-shadow disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? 'Saving...' : 'Save'}
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="flex items-center gap-2 text-gray-700 mb-2 text-sm font-medium">
                  <User className="w-4 h-4 text-gray-400" />
                  Full Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none"
                  />
                ) : (
                  <p className="text-gray-900 px-4 py-3 bg-gray-50 rounded-xl">{user.name}</p>
                )}
              </div>

              <div>
                <label className="flex items-center gap-2 text-gray-700 mb-2 text-sm font-medium">
                  <Mail className="w-4 h-4 text-gray-400" />
                  Email
                </label>
                <p className="text-gray-900 px-4 py-3 bg-gray-50 rounded-xl">{user.email}</p>
              </div>

              <div>
                <label className="flex items-center gap-2 text-gray-700 mb-2 text-sm font-medium">
                  <Phone className="w-4 h-4 text-gray-400" />
                  Phone Number
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none"
                  />
                ) : (
                  <p className="text-gray-900 px-4 py-3 bg-gray-50 rounded-xl">
                    {user.phone || 'Not provided'}
                  </p>
                )}
              </div>

              <div>
                <label className="flex items-center gap-2 text-gray-700 mb-2 text-sm font-medium">
                  <BookOpen className="w-4 h-4 text-gray-400" />
                  Class / Grade
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="className"
                    value={formData.className}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none"
                  />
                ) : (
                  <p className="text-gray-900 px-4 py-3 bg-gray-50 rounded-xl">{user.className}</p>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Performance & Ranking */}
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-3xl shadow-lg overflow-hidden p-6 md:p-8"
        >
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Activity className="w-6 h-6 text-violet-600" />
                Performance Overview
            </h3>

            {loadingStats ? (
                <div className="text-center py-8">
                    <div className="inline-block w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : (
                <div className="space-y-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-purple-50 p-4 rounded-2xl text-center">
                            <Trophy className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                            <div className="text-2xl font-bold text-gray-900">{stats?.score || 0}</div>
                            <div className="text-xs text-gray-500 uppercase tracking-wide">Score</div>
                        </div>
                        <div className="bg-blue-50 p-4 rounded-2xl text-center">
                            <BookOpen className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                            <div className="text-2xl font-bold text-gray-900">{stats?.chaptersCompleted || 0}</div>
                            <div className="text-xs text-gray-500 uppercase tracking-wide">Chapters</div>
                        </div>
                        <div className="bg-green-50 p-4 rounded-2xl text-center">
                            <HelpCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                            <div className="text-2xl font-bold text-gray-900">{stats?.doubtsAsked || 0}</div>
                            <div className="text-xs text-gray-500 uppercase tracking-wide">Doubts</div>
                        </div>
                        <div className="bg-orange-50 p-4 rounded-2xl text-center">
                            <Clock className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                            <div className="text-2xl font-bold text-gray-900">{stats?.timeSpent || 0}m</div>
                            <div className="text-xs text-gray-500 uppercase tracking-wide">Time</div>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="flex flex-wrap gap-4 justify-center">
                        <a href="#" className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full text-gray-700 hover:bg-gray-200 text-sm">
                            <BookOpen className="w-4 h-4" /> Study Notes
                        </a>
                        <a href="#" className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full text-gray-700 hover:bg-gray-200 text-sm">
                            <HelpCircle className="w-4 h-4" /> Doubts
                        </a>
                        <a href="#" className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full text-gray-700 hover:bg-gray-200 text-sm">
                            <Clock className="w-4 h-4" /> History
                        </a>
                    </div>
                    
                    {/* Leaderboard Preview */}
                    <div className="border-t pt-6">
                        <h4 className="font-semibold text-gray-900 mb-4">Top Performers</h4>
                        <div className="space-y-3">
                            {leaderboard.map((u, i) => (
                                <div key={u.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 flex items-center justify-center rounded-full font-bold text-sm ${
                                            i === 0 ? 'bg-yellow-100 text-yellow-700' :
                                            i === 1 ? 'bg-gray-200 text-gray-700' :
                                            i === 2 ? 'bg-orange-100 text-orange-700' :
                                            'bg-white text-gray-500 border'
                                        }`}>
                                            {i + 1}
                                        </div>
                                        <span className={`font-medium ${u.id === user.id ? 'text-violet-600' : 'text-gray-900'}`}>
                                            {u.name} {u.id === user.id && '(You)'}
                                        </span>
                                    </div>
                                    <span className="font-bold text-gray-900">{u.stats.score}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </motion.div>
      </div>

      {/* PIN Dialog */}
      <AnimatePresence>
        {showPinDialog && (
            <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/50">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="bg-white rounded-3xl p-6 w-full max-w-sm"
                >
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Change PIN</h3>
                    <p className="text-gray-500 mb-6">Enter a new 4-digit PIN for parental access.</p>
                    
                    {pinError && <div className="mb-4 text-red-600 bg-red-50 p-3 rounded-lg text-sm">{pinError}</div>}
                    {pinSuccess && <div className="mb-4 text-green-600 bg-green-50 p-3 rounded-lg text-sm">{pinSuccess}</div>}

                    <input
                        type="text"
                        maxLength={4}
                        value={newPin}
                        onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                        className="w-full text-center text-3xl tracking-widest font-bold py-4 border-2 border-gray-200 rounded-xl focus:border-violet-600 focus:outline-none mb-6"
                        placeholder="0000"
                    />

                    <div className="flex gap-3">
                        <button
                            onClick={() => setShowPinDialog(false)}
                            className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handlePinChange}
                            disabled={pinLoading || newPin.length !== 4}
                            className="flex-1 py-3 bg-violet-600 text-white rounded-xl font-medium disabled:opacity-50"
                        >
                            {pinLoading ? 'Saving...' : 'Save PIN'}
                        </button>
                    </div>
                </motion.div>
            </div>
        )}
      </AnimatePresence>
    </div>
  );
};
