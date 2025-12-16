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

// Helper for hashing PIN
async function hashPin(pin: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(pin);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}

app.put('/make-server-856894cd/user/:id/pin', async (c) => {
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

    const { pin } = await c.req.json();
    if (!pin || pin.length !== 4) {
       return c.json({ error: 'Invalid PIN' }, 400);
    }

    const hashedPin = await hashPin(pin);
    const existingUser = await kv.get(`user:${userId}`);
    
    if (!existingUser) {
      return c.json({ error: 'User not found' }, 404);
    }

    const updatedUser = { ...existingUser, pin: hashedPin };
    await kv.set(`user:${userId}`, updatedUser);

    return c.json({ success: true });
  } catch (error) {
    console.log('Error updating PIN:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.post('/make-server-856894cd/upload-url', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { path } = await c.req.json();
    // Create signed upload URL
    const { data, error } = await supabase.storage.from('profile-photos').createSignedUploadUrl(path);

    if (error) {
      return c.json({ error: error.message }, 400);
    }

    return c.json({ ...data, success: true });
  } catch (error) {
    console.log('Error creating upload URL:', error);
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

// ============ DOUBT ROUTES ============

app.post('/make-server-856894cd/doubts', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { question, context } = await c.req.json();
    
    const doubtId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const doubt = {
      id: doubtId,
      userId: user.id,
      question,
      context, // e.g., which chapter
      createdAt: new Date().toISOString(),
    };

    await kv.set(`doubt:${doubtId}`, doubt);

    return c.json({ doubt, success: true });
  } catch (error) {
    console.log('Error creating doubt:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// ============ SAVED NOTES ROUTES ============

app.post('/make-server-856894cd/notes/save', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { noteId } = await c.req.json();
    
    // Check if already saved?
    const key = `saved-note:${user.id}:${noteId}`;
    const savedNote = {
      userId: user.id,
      noteId,
      savedAt: new Date().toISOString(),
    };

    await kv.set(key, savedNote);

    return c.json({ success: true });
  } catch (error) {
    console.log('Error saving note:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.get('/make-server-856894cd/notes/saved/:userId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userId = c.req.param('userId');
    const savedNotes = await kv.getByPrefix(`saved-note:${userId}:`);
    
    return c.json({ savedNotes });
  } catch (error) {
    console.log('Error fetching saved notes:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// ============ PERFORMANCE ROUTE ============

app.get('/make-server-856894cd/performance', async (c) => {
  try {
    const allUsers = await kv.getByPrefix('user:');
    const allHistory = await kv.getByPrefix('watch-history:');
    const allAttempts = await kv.getByPrefix('quiz-attempt:');
    const allDoubts = await kv.getByPrefix('doubt:');
    const allSavedNotes = await kv.getByPrefix('saved-note:');

    const leaderboard = allUsers.map(user => {
        // Calculate metrics
        const userHistory = allHistory.filter(h => h.userId === user.id);
        const userAttempts = allAttempts.filter(a => a.userId === user.id);
        const userDoubts = allDoubts.filter(d => d.userId === user.id);
        const userNotes = allSavedNotes.filter(n => n.userId === user.id);

        const chaptersCompleted = userHistory.filter(h => h.progress >= 0.9).length;
        const timeSpent = userHistory.reduce((acc, h) => acc + ((h.duration || 0) * (h.progress || 0)), 0) / 60; // minutes
        const quizScore = userAttempts.reduce((acc, a) => acc + ((a.score || 0) / (a.totalQuestions || 1) * 10), 0); // Normalized score
        
        // Weighted score formula
        const score = (chaptersCompleted * 10) + (userDoubts.length * 5) + (userNotes.length * 2) + (timeSpent * 0.1) + quizScore;

        return {
            id: user.id,
            name: user.name,
            avatarUrl: user.avatarUrl,
            stats: {
                chaptersCompleted,
                doubtsAsked: userDoubts.length,
                notesSaved: userNotes.length,
                timeSpent: Math.round(timeSpent),
                score: Math.round(score)
            }
        };
    }).sort((a, b) => b.stats.score - a.stats.score);

    const top10 = leaderboard.slice(0, 10);
    
    return c.json({ leaderboard: top10, totalUsers: leaderboard.length });
  } catch (error) {
    console.log('Error fetching performance:', error);
    return c.json({ error: String(error) }, 500);
  }
});

Deno.serve(app.fetch);