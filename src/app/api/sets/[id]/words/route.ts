// src/app/api/sets/[id]/words/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const words = await prisma.word.findMany({
    where: { setId: params.id },
    include: { progress: true },
    orderBy: { createdAt: 'asc' },
  });
  return NextResponse.json(words);
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();

  // Bulk import support
  if (Array.isArray(body)) {
    const created = await prisma.$transaction(
      body.map((w: any) =>
        prisma.word.create({
          data: {
            word: w.word,
            translation: w.translation,
            example: w.example,
            category: w.category,
            difficulty: w.difficulty ?? 1,
            setId: params.id,
          },
        })
      )
    );
    return NextResponse.json(created, { status: 201 });
  }

  const word = await prisma.word.create({
    data: {
      word: body.word,
      translation: body.translation,
      example: body.example,
      category: body.category,
      difficulty: body.difficulty ?? 1,
      setId: params.id,
    },
  });
  return NextResponse.json(word, { status: 201 });
}
