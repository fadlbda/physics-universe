import fs from 'fs';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { canAccessResource, getCurrentUser } from '@/lib/auth';
import { resolveSafeStoragePath } from '@/lib/storage';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const resource = await prisma.resource.findUnique({ where: { id } });
  if (!resource) {
    return NextResponse.json({ error: 'الملف غير موجود' }, { status: 404 });
  }

  const user = await getCurrentUser();
  const allowed = await canAccessResource(user, resource);
  if (!allowed) {
    return NextResponse.json(
      { error: 'هذا الملف مخصص للطلاب المسجلين في الدورة.' },
      { status: 403 }
    );
  }

  await prisma.resource.update({
    where: { id },
    data: { downloadCount: { increment: 1 } },
  });

  if (/^https?:\/\//i.test(resource.fileUrl)) {
    return NextResponse.redirect(resource.fileUrl, 302);
  }

  const resolved = resolveSafeStoragePath(resource.fileUrl);
  if (!resolved) {
    return NextResponse.json({ error: 'ملف PDF غير موجود على الخادم' }, { status: 404 });
  }

  const fileBuffer = await fs.promises.readFile(resolved);
  const safeName = resource.fileName.replace(/[^a-zA-Z0-9._-]/g, '_') || 'physics-academy-resource.pdf';

  return new NextResponse(fileBuffer, {
    status: 200,
    headers: {
      'Content-Type': resource.mimeType || 'application/pdf',
      'Content-Disposition': `attachment; filename="${safeName}"`,
      'Content-Length': String(fileBuffer.length),
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
