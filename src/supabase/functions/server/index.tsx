import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as bcrypt from 'npm:bcryptjs';
import * as kv from './kv_store.tsx';

const app = new Hono();

app.use('*', cors());
app.use('*', logger(console.log));

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

const PIN_PEPPER = Deno.env.get('PIN_PEPPER') ?? 'default-pepper-change-in-production';
const PIN_LENGTH = 4;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes
const PIN_SUFFIX = '@pin';

// Helper functions for PIN hashing
const hashPin = async (pin: string): Promise<string> => {
  const pepperedPin = pin + PIN_PEPPER;
  return await bcrypt.hash(pepperedPin, 10);
};

const verifyPin = async (pin: string, hash: string): Promise<boolean> => {
  const pepperedPin = pin + PIN_PEPPER;
  return await bcrypt.compare(pepperedPin, hash);
};

// ============ AUTH ROUTES ============

app.post('/make-server-856894cd/signup', async (c) => {
  try {
    const { pin, phone, name, className, parentEmail, photo } = await c.req.json();
    
    // Validate PIN format
    if (!pin || pin.length !== PIN_LENGTH || !/^\d+$/.test(pin)) {
      return c.json({ error: `PIN must be exactly ${PIN_LENGTH} digits` }, 400);
    }

    if (!phone || !name || !className) {
      return c.json({ error: 'Phone, name, and className are required' }, 400);
    }

    // Check if user with this phone already exists
    const existingUsers = await kv.getByPrefix('user:phone:');
    const phoneExists = existingUsers.some(u => u.phone === phone);
    if (phoneExists) {
      return c.json({ error: 'Phone number already registered' }, 400);
    }

    // Hash the PIN
    const pinHash = await hashPin(pin);

    // Generate a unique email for this phone number
    const uniqueEmail = `student-${phone.replace(/[^0-9]/g, '')}-${Date.now()}@gravity.local`;
    
    // Create auth user with PIN-derived password
    const pinPassword = `${pin}${PIN_SUFFIX}`;
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: uniqueEmail,
      password: pinPassword,
      phone,
      user_metadata: { name },
      email_confirm: true,
    });

    if (authError) {
      console.log('Auth error during signup:', authError);
      return c.json({ error: authError.message }, 400);
    }

    // Store user profile with PIN info
    const userProfile = {
      id: authData.user.id,
      email: uniqueEmail,
      phone,
      name,
      className,
      parentEmail: parentEmail || null,
      photo: photo || null,
      subscriptionStatus: 'active',
      approved: false,
      pinHash,
      pinUpdatedAt: new Date().toISOString(),
      failedAttempts: 0,
      lockedOutUntil: null,
      createdAt: new Date().toISOString(),
    };

    await kv.set(`user:${authData.user.id}`, userProfile);
    await kv.set(`user:phone:${phone}`, { userId: authData.user.id });

    return c.json({ user: userProfile, success: true });
  } catch (error) {
    console.log('Error in signup route:', error);
    return c.json({ error: String(error) }, 500);
  }
});

app.post('/make-server-856894cd/pin-login', async (c) => {
  try {
    const { phone, pin } = await c.req.json();

    if (!phone || !pin) {
      return c.json({ error: 'Phone and PIN are required' }, 400);
    }

    // Look up user by phone
    const phoneRecord = await kv.get(`user:phone:${phone}`);
    if (!phoneRecord) {
      return c.json({ error: 'User not found' }, 404);
    }

    const userId = phoneRecord.userId;
    const user = await kv.get(`user:${userId}`);

    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    // Check if user is locked out
    if (user.lockedOutUntil && new Date(user.lockedOutUntil).getTime() > Date.now()) {
      return c.json({ error: 'Account is locked due to too many failed attempts. Try again later.' }, 429);
    }

    // Verify PIN
    const pinValid = await verifyPin(pin, user.pinHash);

    if (!pinValid) {
      // Increment failed attempts
      const updatedUser = {
        ...user,
        failedAttempts: (user.failedAttempts || 0) + 1,
      };

      // Lock account if max attempts reached
      if (updatedUser.failedAttempts >= MAX_FAILED_ATTEMPTS) {
        updatedUser.lockedOutUntil = new Date(Date.now() + LOCKOUT_DURATION_MS).toISOString();
      }

      await kv.set(`user:${userId}`, updatedUser);
      return c.json({ error: 'Invalid PIN' }, 401);
    }

    // Reset failed attempts on successful login
    const resetUser = {
      ...user,
      failedAttempts: 0,
      lockedOutUntil: null,
    };
    await kv.set(`user:${userId}`, resetUser);

    // Return the canonical email for this user
    return c.json({ 
      email: user.email,
      userId: user.id,
      success: true 
    });
  } catch (error) {
    console.log('Error in pin-login route:', error);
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

    const { oldPin, newPin } = await c.req.json();

    if (!oldPin || !newPin) {
      return c.json({ error: 'Old PIN and new PIN are required' }, 400);
    }

    if (newPin.length !== PIN_LENGTH || !/^\d+$/.test(newPin)) {
      return c.json({ error: `PIN must be exactly ${PIN_LENGTH} digits` }, 400);
    }

    const existingUser = await kv.get(`user:${userId}`);
    
    if (!existingUser) {
      return c.json({ error: 'User not found' }, 404);
    }

    // Verify old PIN
    const oldPinValid = await verifyPin(oldPin, existingUser.pinHash);
    if (!oldPinValid) {
      return c.json({ error: 'Old PIN is incorrect' }, 401);
    }

    // Hash new PIN
    const newPinHash = await hashPin(newPin);

    // Update user with new PIN hash
    const updatedUser = {
      ...existingUser,
      pinHash: newPinHash,
      pinUpdatedAt: new Date().toISOString(),
      failedAttempts: 0,
      lockedOutUntil: null,
    };

    await kv.set(`user:${userId}`, updatedUser);

    // Update Supabase auth user with new PIN-derived password
    const newPinPassword = `${newPin}${PIN_SUFFIX}`;
    await supabase.auth.admin.updateUserById(userId, {
      password: newPinPassword,
    });

    return c.json({ success: true, message: 'PIN updated successfully' });
  } catch (error) {
    console.log('Error updating PIN:', error);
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

Deno.serve(app.fetch);