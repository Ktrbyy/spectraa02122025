import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

app.use('*', cors());
app.use('*', logger(console.log));

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

// ============ AUTH ROUTES ============

app.post('/make-server-856894cd/signup', async (c) => {
  try {
    const { email, password, phone, name, className } = await c.req.json();
    
    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      phone,
      user_metadata: { name },
      email_confirm: true, // Auto-confirm since email server not configured
    });

    if (authError) {
      console.log('Auth error during signup:', authError);
      return c.json({ error: authError.message }, 400);
    }

    // Store user profile with approved: false (waiting for admin approval)
    const userProfile = {
      id: authData.user.id,
      email,
      phone,
      name,
      className,
      subscriptionStatus: 'active',
      approved: false, // New field: student needs admin approval
      createdAt: new Date().toISOString(),
    };

    await kv.set(`user:${authData.user.id}`, userProfile);

    return c.json({ user: userProfile, success: true });
  } catch (error) {
    console.log('Error in signup route:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// ============ USER ROUTES ============

app.get('/make-server-856894cd/user/:id', async (c) => {
  try {
    const userId = c.req.param('id');
    const user = await kv.get(`user:${userId}`);
    
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    return c.json({ user });
  } catch (error) {
    console.log('Error fetching user:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.put('/make-server-856894cd/user/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userId = c.req.param('id');
    if (user.id !== userId) {
      return c.json({ error: 'Forbidden' }, 403);
    }

    const updates = await c.req.json();
    const existingUser = await kv.get(`user:${userId}`);
    
    if (!existingUser) {
      return c.json({ error: 'User not found' }, 404);
    }

    const updatedUser = { ...existingUser, ...updates };
    await kv.set(`user:${userId}`, updatedUser);

    return c.json({ user: updatedUser, success: true });
  } catch (error) {
    console.log('Error updating user:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// ============ LIVE CLASS ROUTES ============

app.get('/make-server-856894cd/live-classes', async (c) => {
  try {
    const classes = await kv.getByPrefix('live-class:');
    const sortedClasses = classes.sort((a, b) => 
      new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
    );
    return c.json({ classes: sortedClasses });
  } catch (error) {
    console.log('Error fetching live classes:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.post('/make-server-856894cd/live-classes', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { title, subject, topic, scheduledAt, meetingLink, platform, thumbnailUrl } = await c.req.json();
    
    const classId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const liveClass = {
      id: classId,
      title,
      subject,
      topic,
      scheduledAt,
      meetingLink,
      platform,
      thumbnailUrl,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
    };

    await kv.set(`live-class:${classId}`, liveClass);

    return c.json({ class: liveClass, success: true });
  } catch (error) {
    console.log('Error creating live class:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// ============ RECORDED CLASS ROUTES ============

app.get('/make-server-856894cd/recorded-classes', async (c) => {
  try {
    const category = c.req.query('category');
    const subcategory = c.req.query('subcategory');
    
    let classes = await kv.getByPrefix('recorded-class:');
    
    if (category) {
      classes = classes.filter((cls) => cls.category === category);
    }
    if (subcategory) {
      classes = classes.filter((cls) => cls.subcategory === subcategory);
    }

    const sortedClasses = classes.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return c.json({ classes: sortedClasses });
  } catch (error) {
    console.log('Error fetching recorded classes:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.post('/make-server-856894cd/recorded-classes', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { title, category, subcategory, videoUrl, thumbnailUrl, duration, description } = await c.req.json();
    
    const classId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const recordedClass = {
      id: classId,
      title,
      category,
      subcategory,
      videoUrl,
      thumbnailUrl,
      duration,
      description,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
    };

    await kv.set(`recorded-class:${classId}`, recordedClass);

    return c.json({ class: recordedClass, success: true });
  } catch (error) {
    console.log('Error creating recorded class:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// ============ CHAPTER ROUTES ============

type ChatMsg = { role: 'system' | 'user' | 'assistant'; content: string };

const mapRecordedClassToChapter = (cls: any) => {
  return {
    id: cls.id,
    title: cls.title,
    category: cls.category,
    subcategory: cls.subcategory,
    videoUrl: cls.videoUrl,
    thumbnailUrl: cls.thumbnailUrl,
    duration: cls.duration,
    overview: cls.overview ?? cls.description,
    teacherNotes: cls.teacherNotes ?? cls.description,
    summary: cls.summary ?? cls.description,
    createdAt: cls.createdAt,
  };
};

const getChapterById = async (chapterId: string) => {
  const chapter = await kv.get(`chapter:${chapterId}`);
  if (chapter) return chapter;

  const recorded = await kv.get(`recorded-class:${chapterId}`);
  if (recorded) return mapRecordedClassToChapter(recorded);

  return null;
};

const callChatCompletion = async (messages: ChatMsg[]) => {
  const groqKey = Deno.env.get('GROQ_API_KEY');
  const openaiKey = Deno.env.get('OPENAI_API_KEY');

  const body = {
    model: Deno.env.get('AI_MODEL') || (groqKey ? 'llama3-8b-8192' : 'gpt-4o-mini'),
    messages,
    temperature: 0.2,
  };

  if (groqKey) {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${groqKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || 'Groq request failed');
    }

    const json = await res.json();
    return json?.choices?.[0]?.message?.content as string | undefined;
  }

  if (openaiKey) {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${openaiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || 'OpenAI request failed');
    }

    const json = await res.json();
    return json?.choices?.[0]?.message?.content as string | undefined;
  }

  return undefined;
};

app.get('/make-server-856894cd/chapters', async (c) => {
  try {
    const recorded = await kv.getByPrefix('recorded-class:');
    const chapters = recorded.map(mapRecordedClassToChapter);
    return c.json({ chapters });
  } catch (error) {
    console.log('Error fetching chapters:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.get('/make-server-856894cd/chapters/:id', async (c) => {
  try {
    const chapterId = c.req.param('id');
    const chapter = await getChapterById(chapterId);

    if (!chapter) return c.json({ error: 'Chapter not found' }, 404);

    return c.json({ chapter });
  } catch (error) {
    console.log('Error fetching chapter:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.get('/make-server-856894cd/student-notes', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user } } = await supabase.auth.getUser(accessToken);

    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const chapterId = c.req.query('chapterId');
    if (!chapterId) return c.json({ error: 'chapterId is required' }, 400);

    const notes = await kv.get(`student-notes:${user.id}:${chapterId}`);
    return c.json({ notes: notes ?? { userId: user.id, chapterId, text: '' } });
  } catch (error) {
    console.log('Error fetching student notes:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.put('/make-server-856894cd/student-notes', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user } } = await supabase.auth.getUser(accessToken);

    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { chapterId, text } = await c.req.json();
    if (!chapterId) return c.json({ error: 'chapterId is required' }, 400);

    const notes = {
      userId: user.id,
      chapterId,
      text: text ?? '',
      updatedAt: new Date().toISOString(),
    };

    await kv.set(`student-notes:${user.id}:${chapterId}`, notes);

    return c.json({ notes, success: true });
  } catch (error) {
    console.log('Error saving student notes:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.get('/make-server-856894cd/chapters/:id/progress', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user } } = await supabase.auth.getUser(accessToken);

    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const chapterId = c.req.param('id');
    const existing = await kv.get(`chapter-progress:${user.id}:${chapterId}`);

    const progress = existing ?? {
      userId: user.id,
      chapterId,
      completed: false,
    };

    return c.json({ progress });
  } catch (error) {
    console.log('Error fetching progress:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.post('/make-server-856894cd/chapters/:id/progress', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user } } = await supabase.auth.getUser(accessToken);

    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const chapterId = c.req.param('id');
    const { completed } = await c.req.json();

    const progress = {
      userId: user.id,
      chapterId,
      completed: Boolean(completed),
      completedAt: completed ? new Date().toISOString() : undefined,
    };

    await kv.set(`chapter-progress:${user.id}:${chapterId}`, progress);
    return c.json({ progress, success: true });
  } catch (error) {
    console.log('Error saving progress:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.post('/make-server-856894cd/chapters/:id/time', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user } } = await supabase.auth.getUser(accessToken);

    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const chapterId = c.req.param('id');
    const { seconds } = await c.req.json();

    const key = `chapter-time:${user.id}:${chapterId}`;
    const existing = await kv.get(key);
    const prev = Number(existing?.seconds ?? 0);

    const next = {
      userId: user.id,
      chapterId,
      seconds: prev + Math.max(0, Number(seconds ?? 0)),
      updatedAt: new Date().toISOString(),
    };

    await kv.set(key, next);

    return c.json({ time: next, success: true });
  } catch (error) {
    console.log('Error saving time:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.post('/make-server-856894cd/doubts', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user } } = await supabase.auth.getUser(accessToken);

    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { question, history } = await c.req.json();

    const limitedHistory = (Array.isArray(history) ? history : []).slice(-10);

    const system =
      'You are the Gravity AI Tutor. Help the student understand concepts step-by-step. Keep answers focused, clear, and aligned to school-level learning.';

    const messages: ChatMsg[] = [
      { role: 'system', content: system },
      ...limitedHistory
        .filter((m: any) => m?.role === 'user' || m?.role === 'assistant')
        .map((m: any) => ({ role: m.role, content: String(m.content ?? '') })),
      { role: 'user', content: String(question ?? '') },
    ];

    const answer = await callChatCompletion(messages);

    const safeAnswer =
      answer ||
      'AI tutor is not configured yet for this environment. Please contact support or try again later.';

    await kv.set(`doubt-log:${user.id}:general:${Date.now()}`, {
      userId: user.id,
      chapterId: null,
      question: String(question ?? ''),
      answer: safeAnswer,
      createdAt: new Date().toISOString(),
    });

    return c.json({ answer: safeAnswer, success: true });
  } catch (error) {
    console.log('Error answering doubt:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.post('/make-server-856894cd/chapters/:id/doubts', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user } } = await supabase.auth.getUser(accessToken);

    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const chapterId = c.req.param('id');
    const chapter = await getChapterById(chapterId);

    if (!chapter) return c.json({ error: 'Chapter not found' }, 404);

    const { question, history } = await c.req.json();

    const context = String(
      chapter.summary ?? chapter.teacherNotes ?? chapter.overview ?? ''
    ).slice(0, 6000);

    const limitedHistory = (Array.isArray(history) ? history : []).slice(-10);

    const system = `You are the Gravity AI Tutor (a friendly teacher). Use the provided chapter context to answer the student's question.

Chapter title: ${chapter.title}

Chapter context:
${context}

Rules:
- Explain step-by-step.
- Keep it concise.
- If the question is outside the context, answer generally but say it is outside the current chapter.`;

    const messages: ChatMsg[] = [
      { role: 'system', content: system },
      ...limitedHistory
        .filter((m: any) => m?.role === 'user' || m?.role === 'assistant')
        .map((m: any) => ({ role: m.role, content: String(m.content ?? '') })),
      { role: 'user', content: String(question ?? '') },
    ];

    const answer = await callChatCompletion(messages);

    const safeAnswer =
      answer ||
      'AI tutor is not configured yet for this environment. Please contact support or try again later.';

    await kv.set(`doubt-log:${user.id}:${chapterId}:${Date.now()}`, {
      userId: user.id,
      chapterId,
      question: String(question ?? ''),
      answer: safeAnswer,
      createdAt: new Date().toISOString(),
    });

    return c.json({ answer: safeAnswer, success: true });
  } catch (error) {
    console.log('Error answering chapter doubt:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// ============ STUDY MATERIALS ROUTES ============

app.get('/make-server-856894cd/study-materials', async (c) => {
  try {
    const subject = c.req.query('subject');
    const chapter = c.req.query('chapter');
    
    let materials = await kv.getByPrefix('study-material:');
    
    if (subject) {
      materials = materials.filter((m) => m.subject === subject);
    }
    if (chapter) {
      materials = materials.filter((m) => m.chapter === chapter);
    }

    const sortedMaterials = materials.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return c.json({ materials: sortedMaterials });
  } catch (error) {
    console.log('Error fetching study materials:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.post('/make-server-856894cd/study-materials', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { title, subject, chapter, topic, fileUrl, fileType, thumbnailUrl } = await c.req.json();
    
    const materialId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const material = {
      id: materialId,
      title,
      subject,
      chapter,
      topic,
      fileUrl,
      fileType,
      thumbnailUrl,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
    };

    await kv.set(`study-material:${materialId}`, material);

    return c.json({ material, success: true });
  } catch (error) {
    console.log('Error creating study material:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// ============ QUIZ ROUTES ============

app.get('/make-server-856894cd/quizzes', async (c) => {
  try {
    const quizzes = await kv.getByPrefix('quiz:');
    const sortedQuizzes = quizzes.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return c.json({ quizzes: sortedQuizzes });
  } catch (error) {
    console.log('Error fetching quizzes:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.post('/make-server-856894cd/quizzes', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { title, subject, questions, duration, totalMarks } = await c.req.json();
    
    const quizId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const quiz = {
      id: quizId,
      title,
      subject,
      questions,
      duration,
      totalMarks,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
    };

    await kv.set(`quiz:${quizId}`, quiz);

    return c.json({ quiz, success: true });
  } catch (error) {
    console.log('Error creating quiz:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.post('/make-server-856894cd/quiz-attempts', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { quizId, answers, score, totalQuestions, timeTaken } = await c.req.json();
    
    const attemptId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const attempt = {
      id: attemptId,
      userId: user.id,
      quizId,
      answers,
      score,
      totalQuestions,
      timeTaken,
      attemptedAt: new Date().toISOString(),
    };

    await kv.set(`quiz-attempt:${attemptId}`, attempt);

    return c.json({ attempt, success: true });
  } catch (error) {
    console.log('Error saving quiz attempt:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.get('/make-server-856894cd/quiz-attempts/:userId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userId = c.req.param('userId');
    const allAttempts = await kv.getByPrefix('quiz-attempt:');
    const userAttempts = allAttempts.filter((a) => a.userId === userId);
    
    const sortedAttempts = userAttempts.sort((a, b) => 
      new Date(b.attemptedAt).getTime() - new Date(a.attemptedAt).getTime()
    );

    return c.json({ attempts: sortedAttempts });
  } catch (error) {
    console.log('Error fetching quiz attempts:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// ============ WATCH HISTORY ROUTES ============

app.post('/make-server-856894cd/watch-history', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { videoId, videoTitle, progress, duration, thumbnailUrl } = await c.req.json();
    
    const historyKey = `watch-history:${user.id}:${videoId}`;
    const history = {
      userId: user.id,
      videoId,
      videoTitle,
      progress,
      duration,
      thumbnailUrl,
      lastWatchedAt: new Date().toISOString(),
    };

    await kv.set(historyKey, history);

    return c.json({ history, success: true });
  } catch (error) {
    console.log('Error saving watch history:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.get('/make-server-856894cd/watch-history/:userId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userId = c.req.param('userId');
    const history = await kv.getByPrefix(`watch-history:${userId}:`);
    
    const sortedHistory = history.sort((a, b) => 
      new Date(b.lastWatchedAt).getTime() - new Date(a.lastWatchedAt).getTime()
    );

    return c.json({ history: sortedHistory });
  } catch (error) {
    console.log('Error fetching watch history:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// ============ UPDATES/NEWS ROUTES ============

app.get('/make-server-856894cd/updates', async (c) => {
  try {
    const updates = await kv.getByPrefix('update:');
    const sortedUpdates = updates.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return c.json({ updates: sortedUpdates });
  } catch (error) {
    console.log('Error fetching updates:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.post('/make-server-856894cd/updates', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { title, content, imageUrl, type } = await c.req.json();
    
    const updateId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const update = {
      id: updateId,
      title,
      content,
      imageUrl,
      type,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
    };

    await kv.set(`update:${updateId}`, update);

    return c.json({ update, success: true });
  } catch (error) {
    console.log('Error creating update:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// ============ ADMIN ROUTES ============

app.get('/make-server-856894cd/users', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const users = await kv.getByPrefix('user:');
    const sortedUsers = users.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return c.json({ users: sortedUsers });
  } catch (error) {
    console.log('Error fetching users:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Approve or reject student
app.put('/make-server-856894cd/users/:id/approve', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userId = c.req.param('id');
    const { approved } = await c.req.json();
    
    const existingUser = await kv.get(`user:${userId}`);
    
    if (!existingUser) {
      return c.json({ error: 'User not found' }, 404);
    }

    const updatedUser = { ...existingUser, approved };
    await kv.set(`user:${userId}`, updatedUser);

    return c.json({ user: updatedUser, success: true });
  } catch (error) {
    console.log('Error approving user:', error);
    return c.json({ error: String(error) }, 500);
  }
});

Deno.serve(app.fetch);