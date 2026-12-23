import fs from 'fs';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { canAccessLesson, getCurrentUser } from '@/lib/auth';
import { resolveSafeStoragePath } from '@/lib/storage';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ videoId: string }> }
) {
  const { videoId } = await context.params;
  const quality = req.nextUrl.searchParams.get('quality') || '';
  const type = req.nextUrl.searchParams.get('type') || 'video';

  const video = await prisma.video.findUnique({
    where: { id: videoId },
    include: {
      lesson: {
        select: {
          id: true,
          courseId: true,
          isFree: true,
          isPublished: true,
        },
      },
    },
  });

  if (!video || !video.lesson) {
    return NextResponse.json({ error: 'الفيديو غير موجود' }, { status: 404 });
  }

  const user = await getCurrentUser();
  const allowed = await canAccessLesson(user, video.lesson);
  if (!allowed) {
    return NextResponse.json(
      { error: 'هذا الدرس مدفوع ومخصص للطلاب المسجلين في الدورة.' },
      { status: 403 }
    );
  }

  // Serve WebVTT Captions if requested
  if (type === 'caption') {
    if (!video.captionsUrl) {
      return NextResponse.json({ error: 'الترجمة غير متوفرة لهذا الدرس' }, { status: 404 });
    }
    const captionPath = resolveSafeStoragePath(video.captionsUrl);
    if (!captionPath) {
      return NextResponse.json({ error: 'ملف الترجمة غير موجود' }, { status: 404 });
    }
    const content = await fs.promises.readFile(captionPath);
    return new NextResponse(content, {
      status: 200,
      headers: {
        'Content-Type': 'text/vtt; charset=utf-8',
        'Cache-Control': 'private, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  // Pick requested quality source or default sourceUrl
  let targetSource = video.sourceUrl;
  try {
    const sources = JSON.parse(video.sourcesJson || '{}') as Record<string, string>;
    if (quality && sources[quality]) {
      targetSource = sources[quality];
    }
  } catch {
    // Ignore invalid JSON and use default sourceUrl
  }

  // If external URL (CDN / Cloudflare Stream / S3 signed URL), redirect authorized user
  if (/^https?:\/\//i.test(targetSource)) {
    return NextResponse.redirect(targetSource, 302);
  }

  const filePath = resolveSafeStoragePath(targetSource);
  if (!filePath) {
    return NextResponse.json({ error: 'ملف الفيديو غير موجود على الخادم' }, { status: 404 });
  }

  const stat = await fs.promises.stat(filePath);
  const fileSize = stat.size;
  const contentType = filePath.endsWith('.webm')
    ? 'video/webm'
    : filePath.endsWith('.ogv')
      ? 'video/ogg'
      : 'video/mp4';

  const rangeHeader = req.headers.get('range');

  if (rangeHeader) {
    const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader);
    if (!match) {
      return new NextResponse(null, {
        status: 416,
        headers: { 'Content-Range': `bytes */${fileSize}` },
      });
    }

    const start = parseInt(match[1], 10);
    const chunkLimit = 1024 * 1024 * 2; // 2MB streaming chunks for fast mobile start
    const end = match[2]
      ? Math.min(parseInt(match[2], 10), fileSize - 1)
      : Math.min(start + chunkLimit - 1, fileSize - 1);

    if (start >= fileSize || start > end) {
      return new NextResponse(null, {
        status: 416,
        headers: { 'Content-Range': `bytes */${fileSize}` },
      });
    }

    const chunkSize = end - start + 1;
    const nodeStream = fs.createReadStream(filePath, { start, end });
    const webStream = new ReadableStream({
      start(controller) {
        nodeStream.on('data', (chunk) => controller.enqueue(chunk));
        nodeStream.on('end', () => controller.close());
        nodeStream.on('error', (err) => controller.error(err));
      },
      cancel() {
        nodeStream.destroy();
      },
    });

    return new NextResponse(webStream, {
      status: 206,
      headers: {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': String(chunkSize),
        'Content-Type': contentType,
        'Cache-Control': 'private, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  const fullStream = fs.createReadStream(filePath);
  const webStream = new ReadableStream({
    start(controller) {
      fullStream.on('data', (chunk) => controller.enqueue(chunk));
      fullStream.on('end', () => controller.close());
      fullStream.on('error', (err) => controller.error(err));
    },
    cancel() {
      fullStream.destroy();
    },
  });

  return new NextResponse(webStream, {
    status: 200,
    headers: {
      'Accept-Ranges': 'bytes',
      'Content-Length': String(fileSize),
      'Content-Type': contentType,
      'Cache-Control': 'private, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
