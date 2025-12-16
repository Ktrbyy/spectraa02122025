import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, MessageCircle, Send, Mic, BookOpen, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../lib/auth-context';
import { getServerUrl, getAuthHeaders } from '../../lib/supabase';

interface AskDoubtProps {
  onBack: () => void;
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  context?: string;
}

export const AskDoubt: React.FC<AskDoubtProps> = ({ onBack }) => {
  const { user, accessToken } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      text: "Hi! I'm your AI Tutor. I can help you with your studies. Select a chapter to ask specific questions, or just ask me anything!",
      sender: 'ai',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [selectedContext, setSelectedContext] = useState('General');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const chapters = [
    'General',
    'Physics - Chapter 1: Motion',
    'Physics - Chapter 2: Force',
    'Chemistry - Chapter 1: Matter',
    'Math - Chapter 1: Algebra',
    'Biology - Chapter 1: Cells'
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date(),
      context: selectedContext
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // Save doubt to backend
    try {
        await fetch(getServerUrl('/doubts'), {
            method: 'POST',
            headers: getAuthHeaders(accessToken || undefined),
            body: JSON.stringify({
                question: userMessage.text,
                context: selectedContext
            })
        });
    } catch (err) {
        console.error('Failed to save doubt', err);
    }

    // Simulate AI response (since we don't have a real AI backend endpoint configured yet)
    // In a real scenario, we would call POST /chat or similar
    setTimeout(() => {
        const aiResponse: Message = {
            id: (Date.now() + 1).toString(),
            text: `That's a great question about ${selectedContext === 'General' ? 'this topic' : selectedContext}! Here is a simplified explanation: [AI Tutor Placeholder Response]`,
            sender: 'ai',
            timestamp: new Date()
        };
        setMessages(prev => [...prev, aiResponse]);
        setIsTyping(false);
    }, 1500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-4 shadow-lg z-10">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-bold flex items-center gap-2">
              <Bot className="w-6 h-6" />
              AI Tutor
            </h1>
            <p className="text-xs text-green-100">Always here to help</p>
          </div>
          
          {/* Context Selector */}
          <div className="relative">
            <BookOpen className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-700" />
            <select
                value={selectedContext}
                onChange={(e) => setSelectedContext(e.target.value)}
                className="pl-9 pr-4 py-1.5 bg-white/90 text-emerald-900 rounded-full text-sm font-medium focus:outline-none focus:ring-2 focus:ring-white/50 border-none appearance-none cursor-pointer hover:bg-white transition-colors max-w-[150px] truncate"
            >
                {chapters.map(c => (
                    <option key={c} value={c}>{c}</option>
                ))}
            </select>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 max-w-4xl mx-auto w-full">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl p-4 shadow-sm ${
                msg.sender === 'user'
                  ? 'bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-tr-none'
                  : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
              }`}
            >
              {msg.sender === 'user' && msg.context !== 'General' && (
                <div className="text-xs text-green-100 mb-1 font-medium bg-white/20 inline-block px-2 py-0.5 rounded-full">
                    {msg.context}
                </div>
              )}
              <p className="whitespace-pre-wrap">{msg.text}</p>
              <div className={`text-[10px] mt-1 text-right ${
                  msg.sender === 'user' ? 'text-green-100' : 'text-gray-400'
              }`}>
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </motion.div>
        ))}
        {isTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="bg-white rounded-2xl rounded-tl-none p-4 shadow-sm border border-gray-100 flex gap-1">
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white border-t p-4 pb-6 md:pb-4 shadow-lg z-10">
        <div className="max-w-4xl mx-auto flex items-center gap-2">
          <div className="flex-1 bg-gray-100 rounded-2xl flex items-center px-4 py-2 gap-2 focus-within:ring-2 focus-within:ring-green-500 transition-all">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Ask a doubt..."
              className="flex-1 bg-transparent border-none focus:outline-none text-gray-900 placeholder-gray-500"
            />
            <button className="p-2 text-gray-500 hover:text-green-600 hover:bg-gray-200 rounded-full transition-colors">
              <Mic className="w-5 h-5" />
            </button>
          </div>
          <button
            onClick={handleSend}
            disabled={!inputText.trim()}
            className="p-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-full shadow-lg hover:shadow-xl hover:scale-105 disabled:opacity-50 disabled:scale-100 transition-all"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
