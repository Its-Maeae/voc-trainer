// src/app/api/words/[wordId]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PATCH(req: NextRequest, { params }: { params: { wordId: string } }) {
  const body = await req.json();
  const word = await prisma.word.update({
    where: { id: params.wordId },
    data: {
      word: body.word,
      translation: body.translation,
      example: body.example,
      category: body.category,
      difficulty: body.difficulty,
    },
  });
  return NextResponse.json(word);
}

export async function DELETE(_: NextRequest, { params }: { params: { wordId: string } }) {
  await prisma.word.delete({ where: { id: params.wordId } });
  return NextResponse.json({ ok: true });
}
