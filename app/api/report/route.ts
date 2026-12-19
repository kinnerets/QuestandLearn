import { NextResponse } from 'next/server';
import { addProblemReport } from '@/lib/db';
import { selectedChildId } from '@/lib/session';

export const dynamic = 'force-dynamic';

/** Anyone using the app can file a problem report; context is captured client-side. */
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const path = typeof b?.path === 'string' ? b.path : '';
  const kind = typeof b?.kind === 'string' ? b.kind : 'אחר';
  const note = typeof b?.note === 'string' ? b.note : '';
  const ok = await addProblemReport(path, kind, note, selectedChildId() ?? undefined);
  return NextResponse.json({ ok });
}
