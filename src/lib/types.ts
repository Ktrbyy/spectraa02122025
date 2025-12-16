// Spoken Tutorial Content and Learner Telemetry Types

export interface TeacherNotes {
  content: string;
  aiPrompt: string;
  updatedAt: string;
}

export interface Chapter {
  id: string;
  module: string;
  order: number;
  title: string;
  youtubeId: string;
  coverArt: string;
  estimatedDuration: number; // in minutes
  teacherNotes: TeacherNotes;
  brandedAssets: {
    logo?: string;
    colors?: {
      primary?: string;
      secondary?: string;
    };
  };
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudentNotes {
  id: string;
  userId: string;
  chapterId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChapterProgress {
  id: string;
  userId: string;
  chapterId: string;
  completionPercentage: number;
  isComplete: boolean;
  timeSpentSeconds: number;
  startedAt: string;
  completedAt?: string;
  lastAccessedAt: string;
}

export interface DoubtThread {
  id: string;
  userId: string;
  chapterId: string;
  question: string;
  createdAt: string;
  responses?: string[]; // Response IDs - produced in Ticket 4
  resolvedAt?: string;
}
