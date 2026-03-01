// Import types from Prisma
import type {
  UserRole as UserRoleType,
  ExperienceLevel as ExperienceLevelType,
  InterviewType as InterviewTypeType,
  InterviewRole as InterviewRoleType,
  SessionStatus as SessionStatusType,
  QuestionCategory as QuestionCategoryType,
} from '@prisma/client';

// Re-export enums from Prisma for use as values
export {
  UserRole,
  ExperienceLevel,
  InterviewType,
  InterviewRole,
  SessionStatus,
  QuestionCategory,
} from '@prisma/client';

// User types
export interface UserWithProgress {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  role: UserRoleType;
  experienceLevel: ExperienceLevelType;
  progress?: {
    totalSessions: number;
    totalQuestions: number;
    averageScore: number;
    streak: number;
    longestStreak: number;
    lastPracticeDate: Date | null;
  } | null;
}

// Interview types
export interface InterviewSetup {
  type: InterviewTypeType;
  role: InterviewRoleType;
  level: ExperienceLevelType;
  questionCount: number;
}

export interface InterviewSessionData {
  id: string;
  type: InterviewTypeType;
  role: InterviewRoleType;
  level: ExperienceLevelType;
  status: SessionStatusType;
  totalScore: number | null;
  startedAt: Date;
  completedAt: Date | null;
  questions: QuestionData[];
  responses: ResponseData[];
}

export interface QuestionData {
  id: string;
  content: string;
  category: QuestionCategoryType;
  role: InterviewRoleType;
  level: ExperienceLevelType;
  type: InterviewTypeType;
  difficulty: number;
  hints: string[] | null;
  sampleAnswer: string | null;
}

export interface ResponseData {
  id: string;
  questionId: string;
  transcript: string | null;
  audioUrl: string | null;
  score: number | null;
  strengths: string[];
  weaknesses: string[];
  tips: string[];
  detailedFeedback: string | null;
  duration: number | null;
}

// AI Feedback types
export interface AIFeedback {
  score: number;
  strengths: string[];
  weaknesses: string[];
  tips: string[];
  detailedFeedback: string;
}

// Badge types
export interface BadgeData {
  id: string;
  name: string;
  description: string;
  icon: string;
  earnedAt: Date;
}

// Stats types
export interface DashboardStats {
  totalSessions: number;
  averageScore: number;
  currentStreak: number;
  longestStreak: number;
  recentSessions: SessionSummary[];
  scoreHistory: ScoreDataPoint[];
}

export interface SessionSummary {
  id: string;
  type: InterviewTypeType;
  role: InterviewRoleType;
  totalScore: number | null;
  startedAt: Date;
  completedAt: Date | null;
}

export interface ScoreDataPoint {
  date: string;
  score: number;
  sessionType: string;
}

// Form schemas
export interface LoginFormData {
  email: string;
  password: string;
}

export interface SignupFormData {
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
  experienceLevel: ExperienceLevelType;
}

export interface ProfileFormData {
  name: string;
  email: string;
  experienceLevel: ExperienceLevelType;
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// Question Bank types
export interface QuestionFormData {
  content: string;
  category: QuestionCategoryType;
  role: InterviewRoleType;
  level: ExperienceLevelType;
  type: InterviewTypeType;
  difficulty: number;
  hints: string[];
  sampleAnswer: string;
  isActive: boolean;
}
