import React, { useState } from 'react';
import { ArrowLeft, User, Mail, Phone, BookOpen, CreditCard, Edit2, Save, X, Lock } from 'lucide-react';
import { useAuth } from '../../lib/auth-context';
import { getServerUrl, getAuthHeaders } from '../../lib/supabase';
import { motion } from 'motion/react';

interface ProfileProps {
  onBack: () => void;
}

export const Profile: React.FC<ProfileProps> = ({ onBack }) => {
  const { user, accessToken, refreshUser, updatePin } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    className: user?.className || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPinChange, setShowPinChange] = useState(false);
  const [pinChangeData, setPinChangeData] = useState({
    oldPin: '',
    newPin: '',
    confirmPin: '',
  });
  const [pinChanging, setPinChanging] = useState(false);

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

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const cleanedValue = value.replace(/\D/g, '').slice(0, 4);
    setPinChangeData({ ...pinChangeData, [name]: cleanedValue });
  };

  const handlePinChangeSubmit = async () => {
    setError('');
    setSuccess('');

    if (
      !pinChangeData.oldPin ||
      !pinChangeData.newPin ||
      !pinChangeData.confirmPin
    ) {
      setError('Please fill in all PIN fields');
      return;
    }

    if (pinChangeData.newPin !== pinChangeData.confirmPin) {
      setError('New PINs do not match');
      return;
    }

    if (pinChangeData.newPin.length !== 4) {
      setError('PIN must be exactly 4 digits');
      return;
    }

    setPinChanging(true);

    try {
      await updatePin(pinChangeData.oldPin, pinChangeData.newPin);
      setSuccess('PIN updated successfully!');
      setShowPinChange(false);
      setPinChangeData({
        oldPin: '',
        newPin: '',
        confirmPin: '',
      });
    } catch (err: any) {
      setError(err.message || 'Failed to update PIN');
    } finally {
      setPinChanging(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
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

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 py-8 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-lg overflow-hidden"
        >
          {/* Profile Header */}
          <div className="bg-gradient-to-br from-violet-500 to-purple-600 text-white p-8 text-center">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full mb-4">
              <User className="w-12 h-12" />
            </div>
            <h2 className="text-white mb-1">{user.name}</h2>
            <p className="text-violet-100">{user.email}</p>
          </div>

          {/* Profile Details */}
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
              <h3 className="text-gray-900">Personal Information</h3>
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

            <div className="space-y-6">
              <div>
                <label className="flex items-center gap-2 text-gray-700 mb-2">
                  <User className="w-5 h-5 text-gray-400" />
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
                <label className="flex items-center gap-2 text-gray-700 mb-2">
                  <Mail className="w-5 h-5 text-gray-400" />
                  Email
                </label>
                <p className="text-gray-900 px-4 py-3 bg-gray-50 rounded-xl">{user.email}</p>
                <p className="text-gray-500 mt-1">Email cannot be changed</p>
              </div>

              <div>
                <label className="flex items-center gap-2 text-gray-700 mb-2">
                  <Phone className="w-5 h-5 text-gray-400" />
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
                <label className="flex items-center gap-2 text-gray-700 mb-2">
                  <BookOpen className="w-5 h-5 text-gray-400" />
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

              <div>
                <label className="flex items-center gap-2 text-gray-700 mb-2">
                  <CreditCard className="w-5 h-5 text-gray-400" />
                  Subscription Status
                </label>
                <div className="flex items-center gap-2">
                    <span
                      className={`px-4 py-2 rounded-xl ${
                        user.subscriptionStatus === 'active'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {user.subscriptionStatus === 'active' ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
                </div>

                {/* PIN Change Section */}
                <div className="mt-8 pt-8 border-t border-gray-200">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-gray-900">Security</h3>
                  {!showPinChange ? (
                    <button
                      onClick={() => setShowPinChange(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-violet-100 text-violet-700 rounded-xl hover:bg-violet-200 transition-colors"
                    >
                      <Lock className="w-4 h-4" />
                      Change PIN
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setShowPinChange(false);
                        setPinChangeData({
                          oldPin: '',
                          newPin: '',
                          confirmPin: '',
                        });
                        setError('');
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                  )}
                </div>

                {showPinChange && (
                  <div className="space-y-4 bg-gray-50 p-6 rounded-xl">
                    <div>
                      <label className="block text-gray-700 mb-2 text-sm">Current PIN</label>
                      <input
                        type="password"
                        name="oldPin"
                        value={pinChangeData.oldPin}
                        onChange={handlePinChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none"
                        placeholder="••••"
                        maxLength={4}
                      />
                    </div>

                    <div>
                      <label className="block text-gray-700 mb-2 text-sm">New PIN</label>
                      <input
                        type="password"
                        name="newPin"
                        value={pinChangeData.newPin}
                        onChange={handlePinChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none"
                        placeholder="••••"
                        maxLength={4}
                      />
                    </div>

                    <div>
                      <label className="block text-gray-700 mb-2 text-sm">Confirm New PIN</label>
                      <input
                        type="password"
                        name="confirmPin"
                        value={pinChangeData.confirmPin}
                        onChange={handlePinChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none"
                        placeholder="••••"
                        maxLength={4}
                      />
                      <p className="text-gray-500 text-xs mt-1">Enter exactly 4 digits</p>
                    </div>

                    <button
                      onClick={handlePinChangeSubmit}
                      disabled={pinChanging}
                      className="w-full px-4 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-shadow disabled:opacity-50 mt-4"
                    >
                      {pinChanging ? 'Updating PIN...' : 'Update PIN'}
                    </button>
                  </div>
                )}
                </div>
                </div>
                </motion.div>
                </div>
                </div>
                );
                };
