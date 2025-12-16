import { useState, useEffect } from 'react';
import { getServerUrl, getAuthHeaders } from './supabase';
import { useAuth } from './auth-context';

export interface Chapter {
  id: string;
  title: string;
  module: string;
  description: string;
  videoUrl: string;
  duration: string;
  order: number;
  thumbnailUrl?: string;
  createdAt: string;
}

export interface Progress {
  userId: string;
  completedChapters: string[];
  totalChaptersCompleted: number;
  notesCount: number;
  doubtsCount: number;
  timeSpent: number;
  updatedAt?: string;
}

export interface PerformanceRank {
  userId: string;
  rank: string;
  percentile: number;
  score: number;
}

export const useChapters = () => {
  const { accessToken } = useAuth();
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchChapters = async () => {
      try {
        setLoading(true);
        const response = await fetch(getServerUrl('/chapters'), {
          headers: getAuthHeaders(accessToken || undefined),
        });
        const data = await response.json();
        if (data.error) {
          setError(data.error);
          setChapters([]);
        } else {
          setChapters(data.chapters || []);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch chapters');
        setChapters([]);
      } finally {
        setLoading(false);
      }
    };

    fetchChapters();
  }, [accessToken]);

  return { chapters, loading, error };
};

export const useProgress = (userId: string | undefined) => {
  const { accessToken } = useAuth();
  const [progress, setProgress] = useState<Progress | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const fetchProgress = async () => {
      try {
        setLoading(true);
        const response = await fetch(getServerUrl(`/progress/${userId}`), {
          headers: getAuthHeaders(accessToken || undefined),
        });
        const data = await response.json();
        if (data.error) {
          setError(data.error);
          setProgress(null);
        } else {
          setProgress(data.progress);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch progress');
        setProgress(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProgress();
  }, [userId, accessToken]);

  const updateProgress = async (updates: Partial<Progress>) => {
    if (!userId) return;
    try {
      const response = await fetch(getServerUrl(`/progress/${userId}`), {
        method: 'POST',
        headers: getAuthHeaders(accessToken || undefined),
        body: JSON.stringify(updates),
      });
      const data = await response.json();
      if (!data.error) {
        setProgress(data.progress);
      }
    } catch (err) {
      console.error('Failed to update progress:', err);
    }
  };

  const completeChapter = async (chapterId: string) => {
    if (!userId) return;
    try {
      const response = await fetch(getServerUrl(`/progress/${userId}/complete-chapter`), {
        method: 'POST',
        headers: getAuthHeaders(accessToken || undefined),
        body: JSON.stringify({ chapterId }),
      });
      const data = await response.json();
      if (!data.error) {
        setProgress(data.progress);
      }
    } catch (err) {
      console.error('Failed to complete chapter:', err);
    }
  };

  return { progress, loading, error, updateProgress, completeChapter };
};

export const usePerformanceRank = (userId: string | undefined) => {
  const { accessToken } = useAuth();
  const [performanceRank, setPerformanceRank] = useState<PerformanceRank | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const fetchPerformanceRank = async () => {
      try {
        setLoading(true);
        const response = await fetch(getServerUrl(`/performance-rank/${userId}`), {
          headers: getAuthHeaders(accessToken || undefined),
        });
        const data = await response.json();
        if (data.error) {
          setError(data.error);
          setPerformanceRank(null);
        } else {
          setPerformanceRank(data.performanceRank);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch performance rank');
        setPerformanceRank(null);
      } finally {
        setLoading(false);
      }
    };

    fetchPerformanceRank();
  }, [userId, accessToken]);

  return { performanceRank, loading, error };
};
