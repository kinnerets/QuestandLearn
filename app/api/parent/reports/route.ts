import { NextResponse } from 'next/server';
import { getProblemReports, resolveProblemReport } from '@/lib/db';
import { parentUnlocked } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!parentUnlocked()) return NextResponse.json({ ok: false, reports: [] }, { status: 403 });
  return NextResponse.json({ ok: true, reports: await getProblemReports() });
}

export async function POST(req: Request) {
  if (!parentUnlocked()) return NextResponse.json({ ok: false }, { status: 403 });
  const b = await req.json().catch(() => null);
  const id = typeof b?.id === 'string' ? b.id : '';
  if (!id) return NextResponse.json({ ok: false }, { status: 400 });
  const ok = await resolveProblemReport(id, b?.action === 'delete');
  return NextResponse.json({ ok });
}
