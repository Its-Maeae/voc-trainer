// src/lib/spaced-repetition.ts
import { WordProgress } from '@/types';

/**
 * SM-2 Spaced Repetition Algorithm
 * Quality: 0-5 (0-2 = incorrect, 3-5 = correct with varying confidence)
 */
export function calculateNextReview(
  progress: Partial<WordProgress>,
  quality: number // 0-5
): Partial<WordProgress> {
  const easeFactor = progress.easeFactor ?? 2.5;
  const interval = progress.interval ?? 1;
  const correctCount = (progress.correctCount ?? 0) + (quality >= 3 ? 1 : 0);
  const incorrectCount = (progress.incorrectCount ?? 0) + (quality < 3 ? 1 : 0);

  let newEaseFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  newEaseFactor = Math.max(1.3, newEaseFactor);

  let newInterval: number;
  if (quality < 3) {
    newInterval = 1; // reset
  } else if (interval === 1) {
    newInterval = 6;
  } else if (interval === 6) {
    newInterval = Math.round(interval * newEaseFactor);
  } else {
    newInterval = Math.round(interval * newEaseFactor);
  }

  const totalAttempts = correctCount + incorrectCount;
  const masteryLevel = totalAttempts === 0
    ? 0
    : Math.min(5, Math.floor((correctCount / totalAttempts) * 5));

  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + newInterval);

  return {
    easeFactor: newEaseFactor,
    interval: newInterval,
    correctCount,
    incorrectCount,
    masteryLevel,
    nextReview: nextReview.toISOString(),
    lastReviewed: new Date().toISOString(),
  };
}

export function getQualityFromResult(correct: boolean, timeSpent: number, timeLimit?: number): number {
  if (!correct) return timeSpent < 3000 ? 0 : 1;

  if (timeLimit) {
    const ratio = timeSpent / (timeLimit * 1000);
    if (ratio < 0.3) return 5;
    if (ratio < 0.6) return 4;
    return 3;
  }

  if (timeSpent < 2000) return 5;
  if (timeSpent < 5000) return 4;
  return 3;
}

export function calculateXP(correct: boolean, mode: string, streak: number, timeSpent: number): number {
  if (!correct) return 0;

  const baseXP: Record<string, number> = {
    classic: 10,
    reverse: 12,
    multipleChoice: 8,
    fillBlank: 15,
    typing: 18,
    flashcard: 5,
    wordOrder: 20,
    blitz: 25,
    matching: 12,
    spelling: 22,
  };

  const base = baseXP[mode] ?? 10;
  const streakBonus = Math.min(2.0, 1 + streak * 0.1);
  const speedBonus = timeSpent < 2000 ? 1.5 : timeSpent < 5000 ? 1.2 : 1.0;

  return Math.round(base * streakBonus * speedBonus);
}

export function getLevelFromXP(xp: number): { level: number; progress: number; xpForNext: number } {
  // Level thresholds: each level requires more XP
  const xpForLevel = (level: number) => Math.floor(100 * Math.pow(1.4, level - 1));

  let level = 1;
  let totalRequired = 0;

  while (true) {
    const needed = xpForLevel(level);
    if (totalRequired + needed > xp) {
      const progress = ((xp - totalRequired) / needed) * 100;
      return { level, progress, xpForNext: needed - (xp - totalRequired) };
    }
    totalRequired += needed;
    level++;
  }
}
