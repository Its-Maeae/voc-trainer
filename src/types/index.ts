// src/types/index.ts

export interface VocabSet {
  id: string;
  name: string;
  description?: string;
  sourceLanguage: string;
  targetLanguage: string;
  color: string;
  createdAt: string;
  updatedAt: string;
  words?: Word[];
  _count?: { words: number };
}

export interface Word {
  id: string;
  word: string;
  translation: string;
  example?: string;
  category?: string;
  difficulty: number;
  setId: string;
  progress?: WordProgress;
  createdAt: string;
  updatedAt: string;
}

export interface WordProgress {
  id: string;
  wordId: string;
  correctCount: number;
  incorrectCount: number;
  easeFactor: number;
  interval: number;
  nextReview: string;
  lastReviewed?: string;
  masteryLevel: number;
}

export interface Session {
  id: string;
  setId: string;
  mode: TrainingMode;
  score: number;
  totalWords: number;
  correctWords: number;
  duration: number;
  xpEarned: number;
  createdAt: string;
}

export interface UserStats {
  id: string;
  totalXP: number;
  currentStreak: number;
  longestStreak: number;
  lastActivity?: string;
  level: number;
}

export type TrainingMode =
  | 'classic'
  | 'reverse'
  | 'multipleChoice'
  | 'fillBlank'
  | 'typing'
  | 'flashcard'
  | 'wordOrder'
  | 'blitz'
  | 'matching'
  | 'spelling';

export interface TrainingQuestion {
  id: string;
  type: TrainingMode;
  word: Word;
  prompt: string;
  answer: string;
  options?: string[];
  blankedSentence?: string;
  shuffledWords?: string[];
  timeLimit?: number;
}

export interface TrainingResult {
  questionId: string;
  wordId: string;
  correct: boolean;
  timeSpent: number;
  mode: TrainingMode;
}

export interface AnalyticsData {
  dailySessions: { date: string; sessions: number; xp: number; accuracy: number }[];
  hardestWords: { word: Word; accuracy: number }[];
  modeAccuracy: { mode: string; accuracy: number; count: number }[];
  weeklyXP: number[];
  totalWordsLearned: number;
  masteryDistribution: { level: number; count: number }[];
}
