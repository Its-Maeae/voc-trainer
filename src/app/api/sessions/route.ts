// src/app/api/sessions/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  const body = await req.json();

  const session = await prisma.session.create({
    data: {
      setId: body.setId,
      mode: body.mode,
      score: body.score ?? 0,
      totalWords: body.totalWords,
      correctWords: body.correctWords,
      duration: body.duration,
      xpEarned: body.xpEarned ?? 0,
    },
  });

  // Update user stats + streak
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const stats = await prisma.userStats.findUnique({ where: { id: 'default' } });
  const lastActivity = stats?.lastActivity ? new Date(stats.lastActivity) : null;
  const lastDay = lastActivity ? new Date(lastActivity) : null;
  lastDay?.setHours(0, 0, 0, 0);

  const isNewDay = !lastDay || lastDay.getTime() < today.getTime();
  const isConsecutive = lastDay && lastDay.getTime() === today.getTime() - 86400000;

  const newStreak = isNewDay
    ? isConsecutive
      ? (stats?.currentStreak ?? 0) + 1
      : 1
    : (stats?.currentStreak ?? 0);

  const newXP = (stats?.totalXP ?? 0) + (body.xpEarned ?? 0);
  const level = Math.floor(1 + Math.log(1 + newXP / 100) / Math.log(1.4));

  await prisma.userStats.upsert({
    where: { id: 'default' },
    create: {
      id: 'default',
      totalXP: newXP,
      currentStreak: newStreak,
      longestStreak: newStreak,
      lastActivity: new Date(),
      level,
    },
    update: {
      totalXP: newXP,
      currentStreak: newStreak,
      longestStreak: { set: Math.max(stats?.longestStreak ?? 0, newStreak) },
      lastActivity: new Date(),
      level,
    },
  });

  return NextResponse.json(session, { status: 201 });
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const limit = Number(searchParams.get('limit') ?? 30);

  const sessions = await prisma.session.findMany({
    orderBy: { createdAt: 'desc' },
    take: limit,
    include: { set: { select: { name: true, color: true } } },
  });

  return NextResponse.json(sessions);
}
