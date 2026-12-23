import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const scientists = await prisma.scientist.findMany({ orderBy: { bornYear: 'asc' } });
    return NextResponse.json({
      scientists: scientists.map((s) => ({
        ...s,
        theories: JSON.parse(s.theoriesJson || '[]') as string[],
        discoveries: JSON.parse(s.discoveriesJson || '[]') as string[],
        works: JSON.parse(s.worksJson || '[]') as string[],
      })),
    });
  } catch (err) {
    console.error('GET /api/scientists error:', err);
    return NextResponse.json({ error: 'تعذر تحميل مكتبة العلماء' }, { status: 500 });
  }
}
