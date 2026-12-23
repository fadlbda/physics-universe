import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser, isStaff } from '@/lib/auth';
import { checkRateLimit, getClientIp, logAudit, UploadKind, validateUploadedFile, verifyOrigin } from '@/lib/security';
import { saveUploadedFile } from '@/lib/storage';

export async function POST(req: NextRequest) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به' }, { status: 403 });
  }

  const user = await getCurrentUser();
  if (!isStaff(user)) {
    return NextResponse.json({ error: 'هذه الصلاحية متاحة للأستاذ والإدارة فقط.' }, { status: 403 });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`upload:${user!.id}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'تم تجاوز حد الرفع مؤقتاً.' }, { status: 429 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const kindRaw = String(formData.get('kind') || 'pdf') as UploadKind;

    if (!['video', 'pdf', 'image', 'caption'].includes(kindRaw)) {
      return NextResponse.json({ error: 'نوع الملف غير مدعوم.' }, { status: 400 });
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'يرجى اختيار ملف للرفع.' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const check = validateUploadedFile(buffer, file.type, file.name, kindRaw);
    if (!check.valid) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }

    const saved = await saveUploadedFile(buffer, kindRaw, check.extension);

    await logAudit({
      actorId: user!.id,
      action: 'FILE_UPLOAD',
      entityType: 'Upload',
      entityId: saved.fileName,
      metadata: { kind: kindRaw, originalName: file.name, sizeBytes: saved.sizeBytes },
      ipAddress: ip,
    });

    const publicUrl =
      kindRaw === 'image' ? `/api/media/${saved.relativePath}` : saved.relativePath;

    return NextResponse.json(
      {
        relativePath: saved.relativePath,
        publicUrl,
        fileName: file.name,
        storedName: saved.fileName,
        sizeBytes: saved.sizeBytes,
        mimeType: file.type || (kindRaw === 'pdf' ? 'application/pdf' : kindRaw === 'video' ? 'video/mp4' : 'application/octet-stream'),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json({ error: 'فشل رفع الملف. يرجى المحاولة مجدداً.' }, { status: 500 });
  }
}
