import React, { useState } from 'react';
import { ArrowLeft, MessageCircle, Send, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { ChatPanel, type ChatMessage } from '../shared/ChatPanel';
import { askGeneralDoubt } from '../../lib/ai/doubts';
import { useAuth } from '../../lib/auth-context';

interface AskDoubtProps {
  onBack: () => void;
}

export const AskDoubt: React.FC<AskDoubtProps> = ({ onBack }) => {
  const { accessToken } = useAuth();

  const whatsappNumber = '1234567890'; // Replace with actual WhatsApp number
  const defaultMessage = 'Hi! I have a doubt regarding my studies.';

  const [chatOpen, setChatOpen] = useState(false);
  const [chatSending, setChatSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const openWhatsApp = () => {
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(defaultMessage)}`;
    window.open(url, '_blank');
  };

  const sendChatMessage = async (message: string) => {
    setMessages((prev) => [...prev, { role: 'user', content: message }]);

    try {
      setChatSending(true);
      const history = [...messages, { role: 'user', content: message }];
      const res = await askGeneralDoubt({
        question: message,
        history,
        accessToken: accessToken || undefined,
      });
      setMessages((prev) => [...prev, { role: 'assistant', content: res.answer }]);
    } catch (e) {
      console.error('AI tutor error:', e);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Sorry — I could not answer that right now. Please try again in a moment.',
        },
      ]);
    } finally {
      setChatSending(false);
    }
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
              <p className="text-green-100">Get instant help from our teachers and AI tutor</p>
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
            Ask your doubt on WhatsApp or use the AI tutor for quick explanations.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={openWhatsApp}
              className="inline-flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl hover:shadow-xl transition-shadow"
            >
              <Send className="w-6 h-6" />
              <span className="text-lg">WhatsApp</span>
            </button>

            <button
              onClick={() => setChatOpen(true)}
              className="inline-flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-2xl hover:shadow-xl transition-shadow"
            >
              <Sparkles className="w-6 h-6" />
              <span className="text-lg">AI Tutor</span>
            </button>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-200">
            <h3 className="text-gray-900 mb-4">How it works</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-green-100 text-green-700 rounded-full flex items-center justify-center">
                  1
                </div>
                <div>
                  <p className="text-gray-900 mb-1">Pick a channel</p>
                  <p className="text-gray-600">WhatsApp or AI tutor</p>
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
                  <p className="text-gray-900 mb-1">Get help</p>
                  <p className="text-gray-600">Instant explanation or teacher support</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <ChatPanel
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        title="Gravity AI Tutor"
        subtitle="General doubts"
        messages={messages}
        onSendMessage={sendChatMessage}
        sending={chatSending}
        variant="green"
      />
    </div>
  );
};
