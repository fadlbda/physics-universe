import fs from 'fs';
import { NextRequest, NextResponse } from 'next/server';
import { resolveSafeStoragePath } from '@/lib/storage';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await context.params;
  if (!segments || segments.length === 0 || segments[0] !== 'thumbnails') {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const relative = segments.join('/');
  const resolved = resolveSafeStoragePath(relative);
  if (!resolved) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const buf = await fs.promises.readFile(resolved);
  const contentType = resolved.endsWith('.png')
    ? 'image/png'
    : resolved.endsWith('.webp')
      ? 'image/webp'
      : 'image/jpeg';

  return new NextResponse(buf, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
