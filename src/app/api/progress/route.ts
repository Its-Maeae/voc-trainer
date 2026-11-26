// src/app/api/progress/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calculateNextReview } from '@/lib/spaced-repetition';

export async function POST(req: NextRequest) {
  const { wordId, correct, quality } = await req.json();

  const existing = await prisma.wordProgress.findUnique({ where: { wordId } });
  const updates = calculateNextReview(existing ?? {}, quality ?? (correct ? 4 : 1));

  const progress = await prisma.wordProgress.upsert({
    where: { wordId },
    create: { wordId, ...updates } as any,
    update: updates as any,
  });

  return NextResponse.json(progress);
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const setId = searchParams.get('setId');

  const where = setId
    ? { word: { setId } }
    : {};

  const progress = await prisma.wordProgress.findMany({
    where,
    include: { word: true },
    orderBy: { nextReview: 'asc' },
  });

  return NextResponse.json(progress);
}
