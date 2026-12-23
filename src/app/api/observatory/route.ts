import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const [telescopes, sources] = await Promise.all([
      prisma.telescope.findMany({ orderBy: { launchYear: 'desc' } }),
      prisma.contentSource.findMany({ where: { category: 'OBSERVATORY' } }),
    ]);

    return NextResponse.json({
      telescopes: telescopes.map((t) => ({
        ...t,
        discoveries: JSON.parse(t.discoveriesJson || '[]') as string[],
        gallery: JSON.parse(t.galleryJson || '[]') as Array<{ title: string; source: string; url: string }>,
      })),
      sources,
    });
  } catch (err) {
    console.error('GET /api/observatory error:', err);
    return NextResponse.json({ error: 'تعذر تحميل بيانات المرصد الفضائي' }, { status: 500 });
  }
}
