import { NextRequest, NextResponse } from 'next/server';
import { destroySession, getCurrentUser } from '@/lib/auth';
import { getClientIp, logAudit, verifyOrigin } from '@/lib/security';

export async function POST(req: NextRequest) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به' }, { status: 403 });
  }
  const user = await getCurrentUser();
  await destroySession();
  if (user) {
    await logAudit({
      actorId: user.id,
      action: 'USER_LOGOUT',
      entityType: 'User',
      entityId: user.id,
      ipAddress: getClientIp(req),
    });
  }
  return NextResponse.json({ ok: true });
}
