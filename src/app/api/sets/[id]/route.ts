// src/app/api/sets/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const set = await prisma.vocabSet.findUnique({
    where: { id: params.id },
    include: {
      _count: { select: { words: true } },
      words: {
        include: { progress: true },
        orderBy: { createdAt: 'asc' },
      },
    },
  });
  if (!set) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(set);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const set = await prisma.vocabSet.update({
    where: { id: params.id },
    data: {
      name: body.name,
      description: body.description,
      sourceLanguage: body.sourceLanguage,
      targetLanguage: body.targetLanguage,
      color: body.color,
    },
  });
  return NextResponse.json(set);
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  await prisma.vocabSet.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
