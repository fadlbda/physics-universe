import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, isStaff } from '@/lib/auth';
import { getClientIp, logAudit, verifyOrigin } from '@/lib/security';

const createBookSchema = z.object({
  title: z.string().trim().min(2).max(200),
  titleAr: z.string().trim().min(2).max(200),
  author: z.string().trim().min(2).max(160),
  year: z.number().int().min(1900).max(2026),
  field: z.string().trim().min(2).max(60),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']).default('INTERMEDIATE'),
  language: z.string().trim().max(80).default('English'),
  pages: z.number().int().min(10).max(5000).optional(),
  isbn: z.string().trim().max(32).optional().default(''),
  coverUrl: z.string().trim().max(500).optional().default(''),
  description: z.string().trim().min(10).max(2000),
  topics: z.array(z.string()).optional().default([]),
  prerequisites: z.string().trim().max(300).optional().default(''),
  whyRecommended: z.string().trim().max(500).optional().default(''),
  legalUrl: z.string().url(),
  copyrightStatus: z.string().trim().max(200).optional().default('محمي بحقوق النشر — رابط قانوني رسمي'),
  sourceName: z.string().trim().max(120).optional().default('Open Library'),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const era = (searchParams.get('era') || 'ALL').toUpperCase();
    const field = (searchParams.get('field') || 'ALL').toUpperCase();
    const level = (searchParams.get('level') || 'ALL').toUpperCase();
    const q = (searchParams.get('q') || '').trim().toLowerCase();

    const where: Record<string, unknown> = {};
    if (era !== 'ALL') where.era = era;
    if (field !== 'ALL') where.field = field;
    if (level !== 'ALL') where.level = level;

    const books = await prisma.book.findMany({
      where,
      orderBy: [{ year: 'desc' }, { title: 'asc' }],
      include: { ratings: { select: { rating: true } } },
    });

    const filtered = books
      .filter((b) => {
        if (!q) return true;
        return `${b.title} ${b.titleAr} ${b.author} ${b.description} ${b.field} ${b.year}`.toLowerCase().includes(q);
      })
      .map((b) => {
        const count = b.ratings.length;
        const avg = count > 0 ? Number((b.ratings.reduce((s, r) => s + r.rating, 0) / count).toFixed(1)) : 0;
        return {
          id: b.id,
          slug: b.slug,
          title: b.title,
          titleAr: b.titleAr,
          author: b.author,
          year: b.year,
          era: b.era,
          field: b.field,
          level: b.level,
          language: b.language,
          pages: b.pages,
          isbn: b.isbn,
          coverUrl: b.coverUrl,
          description: b.description,
          topics: JSON.parse(b.topicsJson || '[]') as string[],
          prerequisites: b.prerequisites,
          whyRecommended: b.whyRecommended,
          legalUrl: b.legalUrl,
          copyrightStatus: b.copyrightStatus,
          sourceName: b.sourceName,
          avgRating: avg,
          ratingCount: count,
        };
      });

    return NextResponse.json({ total: filtered.length, books: filtered });
  } catch (err) {
    console.error('GET /api/books error:', err);
    return NextResponse.json({ error: 'تعذر تحميل الكتب العلمية' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'طلب غير مصرح به' }, { status: 403 });
  const user = await getCurrentUser();
  if (!isStaff(user)) return NextResponse.json({ error: 'صلاحية للأستاذ والإدارة فقط' }, { status: 403 });

  try {
    const body = await req.json();
    const parsed = createBookSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'بيانات الكتاب غير مكتملة أو غير صالحة' }, { status: 400 });
    }
    const d = parsed.data;
    const era =
      d.year <= 1950 ? 'CLASSIC_1900_1950' : d.year <= 2000 ? 'MODERN_1951_2000' : 'CONTEMPORARY_2001_2026';
    const slug = `${d.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48)}-${d.year}-${Date.now().toString(36)}`;

    const book = await prisma.book.create({
      data: {
        slug,
        title: d.title,
        titleAr: d.titleAr,
        author: d.author,
        year: d.year,
        era,
        field: d.field.toUpperCase(),
        level: d.level,
        language: d.language,
        pages: d.pages,
        isbn: d.isbn,
        coverUrl: d.coverUrl || (d.isbn ? `https://covers.openlibrary.org/b/isbn/${d.isbn}-M.jpg` : ''),
        description: d.description,
        topicsJson: JSON.stringify(d.topics),
        prerequisites: d.prerequisites,
        whyRecommended: d.whyRecommended,
        legalUrl: d.legalUrl,
        copyrightStatus: d.copyrightStatus,
        sourceName: d.sourceName,
      },
    });

    await logAudit({
      actorId: user!.id,
      action: 'CREATE_BOOK',
      entityType: 'Book',
      entityId: book.id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ book }, { status: 201 });
  } catch (err) {
    console.error('POST /api/books error:', err);
    return NextResponse.json({ error: 'تعذر إضافة الكتاب' }, { status: 500 });
  }
}
