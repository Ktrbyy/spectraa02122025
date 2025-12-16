import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  MessageCircle,
  NotebookText,
  Pause,
  Play,
  Subtitles,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../../lib/auth-context';
import { getAuthHeaders, getServerUrl } from '../../lib/supabase';
import { ChatPanel, type ChatMessage } from '../shared/ChatPanel';
import { askChapterDoubt } from '../../lib/ai/doubts';

type ChapterTab = 'overview' | 'teacher-notes' | 'my-notes';

interface Chapter {
  id: string;
  title: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  duration?: string;
  overview?: string;
  teacherNotes?: string;
  summary?: string;
  category?: string;
  subcategory?: string;
}

interface ChapterProgress {
  chapterId: string;
  userId: string;
  completed: boolean;
  completedAt?: string;
}

const extractYouTubeId = (url?: string) => {
  if (!url) return null;
  const trimmed = url.trim();

  const direct = trimmed.match(/^[a-zA-Z0-9_-]{11}$/);
  if (direct) return direct[0];

  const patterns = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtu\.be\/([^?&/]+)/,
    /youtube\.com\/embed\/([^?&/]+)/,
  ];

  for (const p of patterns) {
    const match = trimmed.match(p);
    if (match?.[1]) return match[1];
  }

  return null;
};

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const loadYouTubeIFrameApi = (() => {
  let promise: Promise<void> | null = null;

  return () => {
    if (promise) return promise;

    promise = new Promise<void>((resolve) => {
      if (window.YT?.Player) {
        resolve();
        return;
      }

      const existing = document.querySelector('script[data-yt-iframe-api="true"]');
      if (existing) {
        const prev = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          prev?.();
          resolve();
        };
        return;
      }

      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.dataset.ytIframeApi = 'true';

      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        resolve();
      };

      document.head.appendChild(tag);
    });

    return promise;
  };
})();

const GravityTeacherAvatar: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div
      className={`pointer-events-none select-none drop-shadow-lg ${className ?? ''}`}
      aria-hidden
    >
      <svg viewBox="0 0 160 160" className="w-full h-full">
        <defs>
          <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7c3aed" />
            <stop offset="1" stopColor="#2563eb" />
          </linearGradient>
          <linearGradient id="shirt" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#a855f7" />
            <stop offset="1" stopColor="#4f46e5" />
          </linearGradient>
        </defs>

        <circle cx="80" cy="55" r="28" fill="#f3e8ff" />
        <path
          d="M52 54c6-14 17-22 28-22s22 8 28 22"
          fill="none"
          stroke="#1f2937"
          strokeWidth="6"
          strokeLinecap="round"
        />

        <path
          d="M36 140c6-32 24-50 44-50s38 18 44 50"
          fill="url(#shirt)"
        />
        <path
          d="M56 102l-12 10 8 28 14-12"
          fill="#4338ca"
          opacity="0.8"
        />
        <path
          d="M104 102l12 10-8 28-14-12"
          fill="#4338ca"
          opacity="0.8"
        />

        <circle cx="80" cy="120" r="18" fill="url(#g1)" opacity="0.18" />
        <path
          d="M72 128v-16h16c7 0 7 16 0 16H72z"
          fill="#ffffff"
          opacity="0.95"
        />
        <path
          d="M72 128v-24h22"
          fill="none"
          stroke="#7c3aed"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

const formatRichTextHtml = (value?: string) => {
  if (!value) return '';
  const trimmed = value.trim();
  if (trimmed.includes('<') && trimmed.includes('>')) return trimmed;
  return trimmed.replace(/\n/g, '<br />');
};

const YouTubePlayer: React.FC<{
  videoId: string;
  ccEnabled: boolean;
  onCcToggle: () => void;
}> = ({ videoId, ccEnabled, onCcToggle }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<any>(null);
  const resumeRef = useRef<{ time: number; playing: boolean } | null>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  const playerVars = useMemo(
    () => ({
      autoplay: 0,
      controls: 0,
      modestbranding: 1,
      rel: 0,
      playsinline: 1,
      iv_load_policy: 3,
      disablekb: 1,
      fs: 1,
      cc_load_policy: ccEnabled ? 1 : 0,
      enablejsapi: 1,
    }),
    [ccEnabled]
  );

  useEffect(() => {
    let cancelled = false;

    const mount = async () => {
      await loadYouTubeIFrameApi();
      if (cancelled) return;

      if (!containerRef.current) return;

      if (playerRef.current) {
        try {
          const t = Number(playerRef.current.getCurrentTime?.() ?? currentTime);
          const state = Number(playerRef.current.getPlayerState?.() ?? 0);
          resumeRef.current = {
            time: Number.isFinite(t) ? t : 0,
            playing: state === 1 || playing,
          };
          playerRef.current.destroy();
        } catch {
          // ignore
        }
      } else {
        resumeRef.current = null;
      }

      setReady(false);
      setPlaying(false);
      setDuration(0);
      setCurrentTime(0);

      playerRef.current = new window.YT.Player(containerRef.current, {
        host: 'https://www.youtube-nocookie.com',
        videoId,
        playerVars,
        events: {
          onReady: (event: any) => {
            setReady(true);
            const d = Number(event?.target?.getDuration?.() ?? 0);
            if (Number.isFinite(d)) setDuration(d);

            const resume = resumeRef.current;
            if (resume && event?.target?.seekTo) {
              event.target.seekTo(resume.time, true);
              setCurrentTime(resume.time);
              if (resume.playing) {
                event.target.playVideo?.();
              }
              resumeRef.current = null;
            }
          },
          onStateChange: (event: any) => {
            const state = event?.data;
            // https://developers.google.com/youtube/iframe_api_reference#onStateChange
            setPlaying(state === 1);
          },
        },
      });
    };

    void mount();

    return () => {
      cancelled = true;
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
      }
    };
  }, [videoId, playerVars]);

  useEffect(() => {
    if (!ready) return;

    const interval = window.setInterval(() => {
      const player = playerRef.current;
      if (!player?.getCurrentTime) return;

      const t = Number(player.getCurrentTime());
      const d = Number(player.getDuration?.() ?? 0);

      if (Number.isFinite(t)) setCurrentTime(t);
      if (Number.isFinite(d) && d > 0) setDuration(d);
    }, 250);

    return () => window.clearInterval(interval);
  }, [ready]);

  const togglePlay = () => {
    const player = playerRef.current;
    if (!player) return;

    if (playing) {
      player.pauseVideo?.();
    } else {
      player.playVideo?.();
    }
  };

  const seek = (time: number) => {
    const player = playerRef.current;
    if (!player?.seekTo) return;
    player.seekTo(time, true);
    setCurrentTime(time);
  };

  const formatTime = (s: number) => {
    const total = Math.max(0, Math.floor(s));
    const m = Math.floor(total / 60);
    const sec = total % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative aspect-video bg-black rounded-2xl overflow-hidden">
      <div className="absolute inset-0" ref={containerRef} />

      {/* Brand masking layer (helps hide any residual YouTube corner overlays) */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-black/60 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 to-transparent" />
      </div>

      {/* AI teacher avatar */}
      <div className="absolute right-3 top-3 w-14 h-14 md:w-16 md:h-16">
        <motion.div
          animate={{ y: [0, -2, 0] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className="w-full h-full"
        >
          <GravityTeacherAvatar className="w-full h-full" />
        </motion.div>
      </div>

      {/* Big play overlay */}
      {!playing ? (
        <button
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-black/10 hover:bg-black/20 transition-colors"
          aria-label="Play"
        >
          <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur flex items-center justify-center border border-white/20">
            <Play className="w-8 h-8 text-white" />
          </div>
        </button>
      ) : null}

      {/* Controls */}
      <div className="absolute inset-x-0 bottom-0 p-3 md:p-4">
        <div className="flex items-center gap-3">
          <button
            onClick={togglePlay}
            className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 backdrop-blur flex items-center justify-center hover:bg-white/15"
            aria-label={playing ? 'Pause' : 'Play'}
          >
            {playing ? <Pause className="w-5 h-5 text-white" /> : <Play className="w-5 h-5 text-white" />}
          </button>

          <div className="flex-1">
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={Math.min(currentTime, duration || 0)}
              onChange={(e) => seek(Number(e.target.value))}
              className="w-full"
              aria-label="Scrubber"
            />
            <div className="flex items-center justify-between text-xs text-white/80 mt-1">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <button
            onClick={onCcToggle}
            className={`w-10 h-10 rounded-xl border backdrop-blur flex items-center justify-center hover:bg-white/15 ${
              ccEnabled
                ? 'bg-white/15 border-white/30'
                : 'bg-white/10 border-white/15'
            }`}
            aria-label="Toggle captions"
            title="Captions"
          >
            <Subtitles className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      {!ready ? (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-10 h-10 border-4 border-white/70 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : null}
    </div>
  );
};

interface ChapterPlayerProps {
  chapterId: string;
  onBack: () => void;
}

export const ChapterPlayer: React.FC<ChapterPlayerProps> = ({ chapterId, onBack }) => {
  const { accessToken, user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [tab, setTab] = useState<ChapterTab>('overview');

  const [notes, setNotes] = useState('');
  const [notesSaving, setNotesSaving] = useState(false);
  const [notesSavedAt, setNotesSavedAt] = useState<string | null>(null);

  const [progress, setProgress] = useState<ChapterProgress | null>(null);
  const [progressSaving, setProgressSaving] = useState(false);

  const [ccEnabled, setCcEnabled] = useState(true);

  const notesRef = useRef<HTMLDivElement | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatSending, setChatSending] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  const notesCount = useMemo(() => {
    const trimmed = notes.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [notes]);

  const videoId = useMemo(() => extractYouTubeId(chapter?.videoUrl), [chapter?.videoUrl]);

  useEffect(() => {
    setLoading(true);

    const run = async () => {
      try {
        const [chapterRes, notesRes, progressRes] = await Promise.all([
          fetch(getServerUrl(`/chapters/${chapterId}`), {
            headers: getAuthHeaders(accessToken || undefined),
          }),
          fetch(getServerUrl(`/student-notes?chapterId=${encodeURIComponent(chapterId)}`), {
            headers: getAuthHeaders(accessToken || undefined),
          }),
          fetch(getServerUrl(`/chapters/${chapterId}/progress`), {
            headers: getAuthHeaders(accessToken || undefined),
          }),
        ]);

        const chapterJson = await chapterRes.json();
        const notesJson = await notesRes.json();
        const progressJson = await progressRes.json();

        setChapter(chapterJson.chapter ?? null);
        setNotes(notesJson?.notes?.text ?? '');
        setProgress(progressJson?.progress ?? null);
      } catch (e) {
        console.error('Error loading chapter:', e);
      } finally {
        setLoading(false);
      }
    };

    void run();
  }, [accessToken, chapterId]);

  useEffect(() => {
    if (!user?.id) return;

    let mounted = true;
    const intervalMs = 30_000;
    let last = Date.now();

    const tick = async () => {
      const now = Date.now();
      const seconds = Math.max(1, Math.round((now - last) / 1000));
      last = now;

      try {
        await fetch(getServerUrl(`/chapters/${chapterId}/time`), {
          method: 'POST',
          headers: getAuthHeaders(accessToken || undefined),
          body: JSON.stringify({ seconds }),
        });
      } catch (e) {
        console.error('Error posting time:', e);
      }
    };

    const interval = window.setInterval(() => {
      if (!mounted) return;
      void tick();
    }, intervalMs);

    return () => {
      mounted = false;
      window.clearInterval(interval);
      void tick();
    };
  }, [accessToken, chapterId, user?.id]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  const scheduleAutosave = (next: string) => {
    setNotes(next);

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = window.setTimeout(async () => {
      try {
        setNotesSaving(true);
        const res = await fetch(getServerUrl('/student-notes'), {
          method: 'PUT',
          headers: getAuthHeaders(accessToken || undefined),
          body: JSON.stringify({ chapterId, text: next }),
        });
        const json = await res.json();
        if (res.ok) {
          setNotesSavedAt(json?.notes?.updatedAt ?? new Date().toISOString());
        }
      } catch (e) {
        console.error('Error saving notes:', e);
      } finally {
        setNotesSaving(false);
      }
    }, 600);
  };

  const setCompleted = async (completed: boolean) => {
    try {
      setProgressSaving(true);
      const res = await fetch(getServerUrl(`/chapters/${chapterId}/progress`), {
        method: 'POST',
        headers: getAuthHeaders(accessToken || undefined),
        body: JSON.stringify({ completed }),
      });
      const json = await res.json();
      if (res.ok) setProgress(json.progress);
    } catch (e) {
      console.error('Error saving progress:', e);
    } finally {
      setProgressSaving(false);
    }
  };

  const openNotes = (target: ChapterTab = 'my-notes') => {
    setTab(target);
    window.setTimeout(() => notesRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  const sendChatMessage = async (message: string) => {
    setChatMessages((prev) => [...prev, { role: 'user', content: message }]);

    try {
      setChatSending(true);
      const history = [...chatMessages, { role: 'user', content: message }];
      const res = await askChapterDoubt({
        chapterId,
        question: message,
        history,
        accessToken: accessToken || undefined,
      });
      setChatMessages((prev) => [...prev, { role: 'assistant', content: res.answer }]);
    } catch (e) {
      console.error('AI tutor error:', e);
      setChatMessages((prev) => [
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 flex items-center justify-center">
        <div className="inline-block w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!chapter) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 p-4">
        <div className="max-w-2xl mx-auto bg-white rounded-3xl shadow-lg p-6">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <div className="mt-6 text-gray-700">Chapter not found.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-4 py-5 md:px-8 md:py-6">
        <div className="max-w-6xl mx-auto">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-white/90 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Chapters
          </button>
          <div className="mt-4 flex items-start justify-between gap-4">
            <div>
              {chapter.category ? (
                <div className="inline-block px-3 py-1 bg-white/15 rounded-full text-sm mb-2">
                  {chapter.category}
                </div>
              ) : null}
              <h1 className="text-xl md:text-2xl font-semibold">{chapter.title}</h1>
              <div className="text-sm text-white/80 mt-1">
                {chapter.duration ? `Duration: ${chapter.duration}` : null}
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={() => openNotes('my-notes')}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/15 rounded-2xl border border-white/15"
              >
                <NotebookText className="w-4 h-4" />
                Open Notes
              </button>
              <button
                onClick={() => setChatOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white text-purple-700 rounded-2xl shadow-sm hover:shadow"
              >
                <MessageCircle className="w-4 h-4" />
                Ask AI Tutor
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6 md:px-8 md:py-10">
        <div className="space-y-6">
          {videoId ? (
            <YouTubePlayer
              videoId={videoId}
              ccEnabled={ccEnabled}
              onCcToggle={() => setCcEnabled((v) => !v)}
            />
          ) : (
            <div className="aspect-video bg-gray-900 rounded-2xl flex items-center justify-center text-white/80">
              Video unavailable for this chapter.
            </div>
          )}

          {/* Mobile quick actions */}
          <div className="md:hidden grid grid-cols-2 gap-3">
            <button
              onClick={() => openNotes('my-notes')}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white shadow-sm"
            >
              <NotebookText className="w-5 h-5 text-purple-700" />
              <span className="text-gray-900">Open Notes</span>
            </button>
            <button
              onClick={() => setChatOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Ask AI Tutor</span>
            </button>
          </div>

          <div ref={notesRef} className="bg-white rounded-3xl shadow-lg overflow-hidden">
            <div className="border-b border-gray-100 bg-gradient-to-r from-purple-50 to-indigo-50 px-4 py-4 md:px-6 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setTab('overview')}
                  className={`px-4 py-2 rounded-xl text-sm transition-all ${
                    tab === 'overview'
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow'
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Overview
                </button>
                <button
                  onClick={() => setTab('teacher-notes')}
                  className={`px-4 py-2 rounded-xl text-sm transition-all ${
                    tab === 'teacher-notes'
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow'
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Teacher Notes
                </button>
                <button
                  onClick={() => setTab('my-notes')}
                  className={`px-4 py-2 rounded-xl text-sm transition-all relative ${
                    tab === 'my-notes'
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow'
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  My Notes
                  {notesCount > 0 ? (
                    <span className="absolute -top-2 -right-2 text-xs bg-purple-600 text-white rounded-full px-2 py-0.5">
                      {notesCount}
                    </span>
                  ) : null}
                </button>
              </div>

              <div className="flex items-center gap-2">
                {progress?.completed ? (
                  <div className="hidden md:inline-flex items-center gap-2 text-green-700 bg-green-50 px-3 py-1 rounded-full">
                    <CheckCircle2 className="w-4 h-4" />
                    Completed
                  </div>
                ) : (
                  <div className="hidden md:inline-flex items-center gap-2 text-gray-700 bg-gray-50 px-3 py-1 rounded-full">
                    <Circle className="w-4 h-4" />
                    Not completed
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 md:p-6">
              {tab === 'overview' ? (
                <div className="text-gray-700 leading-relaxed">
                  {chapter.overview ? chapter.overview : 'No overview available.'}
                </div>
              ) : null}

              {tab === 'teacher-notes' ? (
                <div
                  className="text-gray-700 leading-relaxed"
                  dangerouslySetInnerHTML={{
                    __html: formatRichTextHtml(chapter.teacherNotes ?? chapter.overview),
                  }}
                />
              ) : null}

              {tab === 'my-notes' ? (
                <div>
                  <textarea
                    value={notes}
                    onChange={(e) => scheduleAutosave(e.target.value)}
                    placeholder="Write your notes here… (autosaves)"
                    rows={10}
                    className="w-full resize-none rounded-2xl border border-gray-200 px-4 py-4 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <div className="mt-3 flex items-center justify-between text-sm text-gray-600">
                    <div>
                      {notesSaving ? 'Saving…' : notesSavedAt ? `Saved` : 'Not saved yet'}
                    </div>
                    <div>{notesCount} words</div>
                  </div>
                </div>
              ) : null}

              <div className="mt-6 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <button
                    disabled={progressSaving}
                    onClick={() => void setCompleted(progress?.completed ? false : true)}
                    className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl shadow-sm transition-all disabled:opacity-50 ${
                      progress?.completed
                        ? 'bg-white border border-gray-200 text-gray-800 hover:bg-gray-50'
                        : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:shadow-lg'
                    }`}
                  >
                    {progress?.completed ? (
                      <>
                        <CheckCircle2 className="w-5 h-5" />
                        Undo Completion
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-5 h-5" />
                        Mark Chapter Complete
                      </>
                    )}
                  </button>
                </div>

                <button
                  onClick={() => setChatOpen(true)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg hover:shadow-xl"
                >
                  <MessageCircle className="w-5 h-5" />
                  Ask AI Tutor about this chapter
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ChatPanel
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        title="Gravity AI Tutor"
        subtitle={chapter.title}
        messages={chatMessages}
        onSendMessage={sendChatMessage}
        sending={chatSending}
        variant="purple"
      />
    </div>
  );
};
