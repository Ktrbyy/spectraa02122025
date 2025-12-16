import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, Send } from 'lucide-react';

export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id?: string;
  role: ChatRole;
  content: string;
  createdAt?: string;
}

interface ChatPanelProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  messages: ChatMessage[];
  onSendMessage: (message: string) => Promise<void> | void;
  sending?: boolean;
  variant?: 'purple' | 'green';
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  open,
  onClose,
  title,
  subtitle,
  messages,
  onSendMessage,
  sending = false,
  variant = 'purple',
}) => {
  const [draft, setDraft] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const theme = useMemo(() => {
    if (variant === 'green') {
      return {
        header: 'from-green-500 to-emerald-600',
        bubbleUser: 'from-green-500 to-emerald-600',
        ring: 'focus:ring-green-500',
        button: 'from-green-500 to-emerald-600',
        background: 'from-green-50 via-emerald-50 to-blue-50',
      };
    }

    return {
      header: 'from-purple-600 to-indigo-600',
      bubbleUser: 'from-purple-600 to-indigo-600',
      ring: 'focus:ring-purple-500',
      button: 'from-purple-600 to-indigo-600',
      background: 'from-purple-50 via-blue-50 to-pink-50',
    };
  }, [variant]);

  useEffect(() => {
    if (!open) return;
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [open, messages.length]);

  useEffect(() => {
    if (!open) {
      setDraft('');
    }
  }, [open]);

  const send = async () => {
    const trimmed = draft.trim();
    if (!trimmed || sending) return;
    setDraft('');
    await onSendMessage(trimmed);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button
        aria-label="Close chat"
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />

      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col">
        <div className={`bg-gradient-to-r ${theme.header} text-white px-4 py-4 flex items-center justify-between`}>
          <div>
            <div className="text-lg font-semibold">{title}</div>
            {subtitle ? <div className="text-sm opacity-90">{subtitle}</div> : null}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/10"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className={`flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-br ${theme.background}`}>
          {messages.length === 0 ? (
            <div className="text-gray-600 text-sm bg-white/70 rounded-2xl p-4">
              Ask your doubt and I’ll help step-by-step.
            </div>
          ) : null}

          {messages.map((m, idx) => (
            <div
              key={m.id ?? idx}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm whitespace-pre-wrap break-words ${
                  m.role === 'user'
                    ? `bg-gradient-to-r ${theme.bubbleUser} text-white`
                    : 'bg-white text-gray-800'
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}

          {sending ? (
            <div className="flex justify-start">
              <div className="bg-white text-gray-700 rounded-2xl px-4 py-3 text-sm shadow-sm">
                Thinking…
              </div>
            </div>
          ) : null}

          <div ref={bottomRef} />
        </div>

        <div className="p-4 border-t border-gray-200 bg-white">
          <div className="flex gap-2 items-end">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
              placeholder="Type your question…"
              rows={2}
              className={`flex-1 resize-none rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 ${theme.ring}`}
            />
            <button
              onClick={() => void send()}
              disabled={sending || draft.trim().length === 0}
              className={`inline-flex items-center gap-2 px-4 py-3 rounded-2xl text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r ${theme.button}`}
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
          <div className="text-xs text-gray-500 mt-2">Press Enter to send, Shift+Enter for a new line.</div>
        </div>
      </div>
    </div>
  );
};
