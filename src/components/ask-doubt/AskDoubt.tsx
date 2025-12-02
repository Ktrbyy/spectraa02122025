import React from 'react';
import { ArrowLeft, MessageCircle, Send } from 'lucide-react';
import { motion } from 'motion/react';

interface AskDoubtProps {
  onBack: () => void;
}

export const AskDoubt: React.FC<AskDoubtProps> = ({ onBack }) => {
  const whatsappNumber = '1234567890'; // Replace with actual WhatsApp number
  const defaultMessage = 'Hi! I have a doubt regarding my studies.';

  const openWhatsApp = () => {
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(defaultMessage)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-6 md:px-8 md:py-8">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-white hover:text-green-100 mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <div className="flex items-center gap-3">
            <MessageCircle className="w-8 h-8" />
            <div>
              <h1>Ask Doubt</h1>
              <p className="text-green-100">Get instant help from our teachers</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 py-8 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-lg p-8 text-center"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full mb-6">
            <MessageCircle className="w-10 h-10 text-white" />
          </div>

          <h2 className="text-gray-900 mb-4">Need Help?</h2>
          <p className="text-gray-600 mb-8">
            Connect with our teachers on WhatsApp for instant doubt resolution. 
            We're here to help you succeed!
          </p>

          <button
            onClick={openWhatsApp}
            className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl hover:shadow-xl transition-shadow"
          >
            <Send className="w-6 h-6" />
            <span className="text-lg">Open WhatsApp Chat</span>
          </button>

          <div className="mt-8 pt-8 border-t border-gray-200">
            <h3 className="text-gray-900 mb-4">How it works</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-green-100 text-green-700 rounded-full flex items-center justify-center">
                  1
                </div>
                <div>
                  <p className="text-gray-900 mb-1">Click the button</p>
                  <p className="text-gray-600">Open WhatsApp chat</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-green-100 text-green-700 rounded-full flex items-center justify-center">
                  2
                </div>
                <div>
                  <p className="text-gray-900 mb-1">Ask your question</p>
                  <p className="text-gray-600">Type your doubt clearly</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-green-100 text-green-700 rounded-full flex items-center justify-center">
                  3
                </div>
                <div>
                  <p className="text-gray-900 mb-1">Get instant help</p>
                  <p className="text-gray-600">Teacher will respond quickly</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
