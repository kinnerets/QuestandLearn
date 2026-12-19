'use client';

import { useEffect, useState } from 'react';

interface Report {
  id: string; childName: string | null; path: string | null; kind: string | null;
  note: string | null; resolved: boolean; createdAt: string;
}
const KIND_LABEL: Record<string, string> = {
  button: 'כפתור לא עובד', question: 'שאלה לא תקינה', rejected: 'תשובה נכונה נדחתה', other: 'אחר',
};
const PATH_LABEL: Record<string, string> = {
  '/': 'מסך הבית', '/exercise': 'תרגול', '/avatar': 'אווטאר', '/map': 'מפת הנושאים',
  '/status': 'המצב שלי', '/shop': 'חנות', '/capi': 'קפי', '/compass': 'מנהיגות',
};
function screen(p: string | null) {
  if (!p) return '';
  return PATH_LABEL[p] ?? (p.startsWith('/exercise') ? 'תרגול' : p);
}
function when(iso: string) {
  try { return new Date(iso).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  catch { return ''; }
}

/** Parent view of in-app problem reports the girls (or you) sent. */
export function ReportsPanel() {
  const [items, setItems] = useState<Report[]>([]);
  const [loaded, setLoaded] = useState(false);

  async function load() {
    try { const r = await fetch('/api/parent/reports'); const j = await r.json(); if (Array.isArray(j?.reports)) setItems(j.reports); }
    catch { /* ignore */ }
    setLoaded(true);
  }
  useEffect(() => { load(); }, []);

  async function act(id: string, action: 'resolve' | 'delete') {
    setItems((xs) => xs.filter((x) => x.id !== id));
    try { await fetch('/api/parent/reports', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, action }) }); }
    catch { /* ignore */ }
  }

  const openItems = items.filter((r) => !r.resolved);
  if (!loaded) return null;

  return (
    <section className="content-panel">
      <div className="parent-head" style={{ marginBottom: 8 }}>
        <h2 style={{ fontSize: '1.15rem' }}>דיווחי תקלות 🚩 {openItems.length > 0 && <span className="flag-count">{openItems.length}</span>}</h2>
      </div>
      <p className="content-hint">כשמשהו לא עובד, הבנות (או את) לוחצות על כפתור הדגל בפינה — והדיווח, עם המסך שבו היו, מופיע כאן.</p>

      {openItems.length === 0 && <div className="report-empty">אין דיווחים חדשים. 🎉</div>}

      {openItems.map((r) => (
        <div key={r.id} className="approve-card" style={{ alignItems: 'flex-start' }}>
          <div className="approve-main">
            <div className="approve-title">{KIND_LABEL[r.kind ?? 'other'] ?? r.kind}{r.note ? ` — ${r.note}` : ''}</div>
            <div className="approve-meta">
              {r.childName ? `${r.childName} · ` : ''}{screen(r.path)} · {when(r.createdAt)}
            </div>
          </div>
          <div className="approve-actions">
            <button className="flag-btn approve" onClick={() => act(r.id, 'resolve')}>טופל</button>
            <button className="flag-btn reject" onClick={() => act(r.id, 'delete')}>מחיקה</button>
          </div>
        </div>
      ))}
    </section>
  );
}
