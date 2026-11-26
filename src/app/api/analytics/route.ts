// src/app/api/analytics/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { subDays, format, startOfDay } from 'date-fns';

export async function GET() {
  const thirtyDaysAgo = subDays(new Date(), 30);

  const [sessions, progress, stats] = await Promise.all([
    prisma.session.findMany({
      where: { createdAt: { gte: thirtyDaysAgo } },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.wordProgress.findMany({
      include: { word: true },
    }),
    prisma.userStats.findUnique({ where: { id: 'default' } }),
  ]);

  // Daily sessions grouped
  const dailyMap: Record<string, { sessions: number; xp: number; correct: number; total: number }> = {};
  for (let i = 29; i >= 0; i--) {
    const d = format(subDays(new Date(), i), 'yyyy-MM-dd');
    dailyMap[d] = { sessions: 0, xp: 0, correct: 0, total: 0 };
  }
  for (const s of sessions) {
    const d = format(new Date(s.createdAt), 'yyyy-MM-dd');
    if (dailyMap[d]) {
      dailyMap[d].sessions++;
      dailyMap[d].xp += s.xpEarned;
      dailyMap[d].correct += s.correctWords;
      dailyMap[d].total += s.totalWords;
    }
  }
  const dailySessions = Object.entries(dailyMap).map(([date, v]) => ({
    date,
    sessions: v.sessions,
    xp: v.xp,
    accuracy: v.total > 0 ? Math.round((v.correct / v.total) * 100) : 0,
  }));

  // Hardest words (lowest accuracy with at least 3 attempts)
  const hardestWords = progress
    .map((p) => {
      const total = p.correctCount + p.incorrectCount;
      return { word: p.word, accuracy: total > 0 ? Math.round((p.correctCount / total) * 100) : 0, total };
    })
    .filter((w) => w.total >= 2)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 5);

  // Mode accuracy from sessions
  const modeMap: Record<string, { correct: number; total: number }> = {};
  for (const s of sessions) {
    if (!modeMap[s.mode]) modeMap[s.mode] = { correct: 0, total: 0 };
    modeMap[s.mode].correct += s.correctWords;
    modeMap[s.mode].total += s.totalWords;
  }
  const modeAccuracy = Object.entries(modeMap).map(([mode, v]) => ({
    mode,
    accuracy: v.total > 0 ? Math.round((v.correct / v.total) * 100) : 0,
    count: v.total,
  }));

  // Mastery distribution
  const masteryMap: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const p of progress) {
    masteryMap[p.masteryLevel] = (masteryMap[p.masteryLevel] ?? 0) + 1;
  }
  const masteryDistribution = Object.entries(masteryMap).map(([level, count]) => ({
    level: Number(level),
    count,
  }));

  const totalWordsLearned = progress.filter((p) => p.masteryLevel >= 3).length;

  return NextResponse.json({
    dailySessions,
    hardestWords,
    modeAccuracy,
    masteryDistribution,
    totalWordsLearned,
    userStats: stats,
  });
}
