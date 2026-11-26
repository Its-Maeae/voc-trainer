// src/app/api/sets/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const sets = await prisma.vocabSet.findMany({
    orderBy: { updatedAt: 'desc' },
    include: { _count: { select: { words: true } } },
  });
  return NextResponse.json(sets);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const set = await prisma.vocabSet.create({
    data: {
      name: body.name,
      description: body.description,
      sourceLanguage: body.sourceLanguage ?? 'Englisch',
      targetLanguage: body.targetLanguage ?? 'Deutsch',
      color: body.color ?? '#6366f1',
    },
  });
  return NextResponse.json(set, { status: 201 });
}
