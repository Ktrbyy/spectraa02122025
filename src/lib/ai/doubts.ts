import { getAuthHeaders, getServerUrl } from '../supabase';
import type { ChatMessage } from '../../components/shared/ChatPanel';

export const askChapterDoubt = async (params: {
  chapterId: string;
  question: string;
  history: ChatMessage[];
  accessToken?: string;
}): Promise<{ answer: string }> => {
  const res = await fetch(getServerUrl(`/chapters/${params.chapterId}/doubts`), {
    method: 'POST',
    headers: getAuthHeaders(params.accessToken),
    body: JSON.stringify({
      question: params.question,
      history: params.history.map((m) => ({ role: m.role, content: m.content })),
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || 'Failed to get AI response');
  }

  return res.json();
};

export const askGeneralDoubt = async (params: {
  question: string;
  history: ChatMessage[];
  accessToken?: string;
}): Promise<{ answer: string }> => {
  const res = await fetch(getServerUrl('/doubts'), {
    method: 'POST',
    headers: getAuthHeaders(params.accessToken),
    body: JSON.stringify({
      question: params.question,
      history: params.history.map((m) => ({ role: m.role, content: m.content })),
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || 'Failed to get AI response');
  }

  return res.json();
};
