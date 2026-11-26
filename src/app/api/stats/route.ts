// src/app/api/stats/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const stats = await prisma.userStats.upsert({
    where: { id: 'default' },
    create: { id: 'default' },
    update: {},
  });
  return NextResponse.json(stats);
}
