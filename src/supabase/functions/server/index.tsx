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

// ============ CHAPTER ROUTES ============

app.get('/make-server-856894cd/chapters', async (c) => {
  try {
    const chapters = await kv.getByPrefix('chapter:');
    const sortedChapters = chapters.sort((a, b) => {
      if (a.module !== b.module) {
        return a.module.localeCompare(b.module);
      }
      return a.order - b.order;
    });
    return c.json({ chapters: sortedChapters });
  } catch (error) {
    console.log('Error fetching chapters:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.post('/make-server-856894cd/chapters', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { module, order, title, youtubeId, coverArt, teacherNotes, brandedAssets, estimatedDuration } = await c.req.json();
    
    const chapterId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const chapter = {
      id: chapterId,
      module,
      order,
      title,
      youtubeId,
      coverArt,
      estimatedDuration,
      teacherNotes,
      brandedAssets,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await kv.set(`chapter:${chapterId}`, chapter);

    return c.json({ chapter, success: true });
  } catch (error) {
    console.log('Error creating chapter:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.get('/make-server-856894cd/chapters/:id', async (c) => {
  try {
    const chapterId = c.req.param('id');
    const chapter = await kv.get(`chapter:${chapterId}`);
    
    if (!chapter) {
      return c.json({ error: 'Chapter not found' }, 404);
    }

    return c.json({ chapter });
  } catch (error) {
    console.log('Error fetching chapter:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.post('/make-server-856894cd/chapters/:id/progress', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const chapterId = c.req.param('id');
    const { completionPercentage, isComplete } = await c.req.json();
    
    const progressKey = `chapter-progress:${user.id}:${chapterId}`;
    let progress = await kv.get(progressKey);
    
    if (!progress) {
      progress = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        userId: user.id,
        chapterId,
        completionPercentage: 0,
        isComplete: false,
        timeSpentSeconds: 0,
        startedAt: new Date().toISOString(),
        lastAccessedAt: new Date().toISOString(),
      };
    }

    progress.completionPercentage = completionPercentage;
    progress.isComplete = isComplete;
    progress.lastAccessedAt = new Date().toISOString();
    
    if (isComplete && !progress.completedAt) {
      progress.completedAt = new Date().toISOString();
    }

    await kv.set(progressKey, progress);

    return c.json({ progress, success: true });
  } catch (error) {
    console.log('Error updating chapter progress:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.post('/make-server-856894cd/chapters/:id/time', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const chapterId = c.req.param('id');
    const { secondsSpent } = await c.req.json();
    
    const progressKey = `chapter-progress:${user.id}:${chapterId}`;
    let progress = await kv.get(progressKey);
    
    if (!progress) {
      progress = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        userId: user.id,
        chapterId,
        completionPercentage: 0,
        isComplete: false,
        timeSpentSeconds: 0,
        startedAt: new Date().toISOString(),
        lastAccessedAt: new Date().toISOString(),
      };
    }

    progress.timeSpentSeconds += secondsSpent;
    progress.lastAccessedAt = new Date().toISOString();

    await kv.set(progressKey, progress);

    return c.json({ progress, success: true });
  } catch (error) {
    console.log('Error updating chapter time:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.get('/make-server-856894cd/chapters/:id/student-notes', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const chapterId = c.req.param('id');
    const notes = await kv.getByPrefix(`student-notes:${user.id}:${chapterId}:`);
    
    const sortedNotes = notes.sort((a, b) => 
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );

    return c.json({ notes: sortedNotes });
  } catch (error) {
    console.log('Error fetching student notes:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.post('/make-server-856894cd/chapters/:id/student-notes', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const chapterId = c.req.param('id');
    const { content } = await c.req.json();
    
    const noteId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const note = {
      id: noteId,
      userId: user.id,
      chapterId,
      content,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const notesKey = `student-notes:${user.id}:${chapterId}:${noteId}`;
    await kv.set(notesKey, note);

    return c.json({ note, success: true });
  } catch (error) {
    console.log('Error creating student note:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.post('/make-server-856894cd/chapters/:id/doubts', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const chapterId = c.req.param('id');
    const { question } = await c.req.json();
    
    const doubtId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const doubt = {
      id: doubtId,
      userId: user.id,
      chapterId,
      question,
      createdAt: new Date().toISOString(),
      responses: [],
    };

    await kv.set(`doubt:${doubtId}`, doubt);

    return c.json({ doubt, success: true });
  } catch (error) {
    console.log('Error creating doubt:', error);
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