'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';

// Not shown where it isn't useful or would crowd the screen.
const HIDE = ['/parent', '/onboarding', '/placement', '/profiles'];
const KINDS = [
  { id: 'button', label: 'כפתור לא עובד' },
  { id: 'question', label: 'שאלה לא תקינה' },
  { id: 'rejected', label: 'תשובה נכונה נדחתה' },
  { id: 'other', label: 'משהו אחר' },
];

/** A small always-available "something's broken?" button. Captures the current
 *  screen automatically (kids won't describe well) and lets anyone add a line.
 *  Reports land in the parent area. */
export function ReportFab() {
  const path = usePathname() || '/';
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState('button');
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  if (HIDE.some((p) => path === p || path.startsWith(p + '/'))) return null;

  async function send() {
    if (busy) return;
    setBusy(true);
    try {
      await fetch('/api/report', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ path, kind, note }),
      });
      setSent(true);
    } catch { setSent(true); }
    setBusy(false);
  }
  function reset() { setOpen(false); setSent(false); setNote(''); setKind('button'); }

  return (
    <>
      <button onClick={() => setOpen(true)} aria-label="דיווח על תקלה"
        style={{
          position: 'fixed', insetInlineStart: 'max(14px, env(safe-area-inset-left, 0px))',
          bottom: 'calc(14px + env(safe-area-inset-bottom, 0px))', zIndex: 40,
          width: 42, height: 42, borderRadius: 999, cursor: 'pointer',
          border: '1px solid var(--line, #e7dff6)', background: 'var(--surface, #fff)',
          color: 'var(--muted, #6c6484)', boxShadow: '0 4px 14px rgba(40,20,80,.18)',
          fontSize: 20, display: 'grid', placeItems: 'center',
        }}>🚩</button>

      {open && (
        <div onClick={reset} style={{
          position: 'fixed', inset: 0, zIndex: 60, background: 'rgba(10,6,20,.45)',
          display: 'grid', placeItems: 'center', padding: 16,
        }}>
          <div onClick={(e) => e.stopPropagation()} dir="rtl" style={{
            width: '100%', maxWidth: 360, background: 'var(--surface, #fff)', color: 'var(--fg, #241b3a)',
            borderRadius: 18, padding: 18, border: '1px solid var(--line, #e7dff6)',
            boxShadow: '0 12px 40px rgba(20,10,40,.3)', fontFamily: 'inherit',
          }}>
            {!sent ? (
              <>
                <div style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: 4 }}>משהו לא עובד?</div>
                <div style={{ color: 'var(--muted, #6c6484)', fontSize: '.9rem', marginBottom: 12 }}>
                  נשמור אוטומטית באיזה מסך היית. אפשר להוסיף מילה אם בא לך.
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 12 }}>
                  {KINDS.map((k) => (
                    <button key={k.id} onClick={() => setKind(k.id)} style={{
                      padding: '7px 12px', borderRadius: 11, cursor: 'pointer', fontWeight: 700, fontSize: '.88rem',
                      border: `1px solid ${kind === k.id ? 'var(--brand, #ff2a85)' : 'var(--line, #e7dff6)'}`,
                      background: kind === k.id ? 'rgba(255,42,133,.12)' : 'transparent',
                      color: kind === k.id ? 'var(--brand, #ff2a85)' : 'var(--muted, #6c6484)',
                    }}>{k.label}</button>
                  ))}
                </div>
                <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={600}
                  placeholder="מה קרה? (לא חובה)" style={{
                    width: '100%', minHeight: 72, padding: 11, borderRadius: 12, resize: 'vertical',
                    border: '1px solid var(--line, #e7dff6)', background: 'var(--surface-2, #f4eefd)',
                    color: 'var(--fg, #241b3a)', fontFamily: 'inherit', fontSize: '1rem',
                  }} />
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 12 }}>
                  <button onClick={reset} style={ghost}>ביטול</button>
                  <button onClick={send} disabled={busy} style={primary}>{busy ? 'שולח…' : 'שליחה'}</button>
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '8px 0' }}>
                <div style={{ fontSize: '2.2rem' }}>✅</div>
                <div style={{ fontWeight: 800, fontSize: '1.1rem', margin: '6px 0' }}>תודה, נשלח!</div>
                <div style={{ color: 'var(--muted, #6c6484)', fontSize: '.92rem', marginBottom: 14 }}>
                  ההורים יראו את זה באזור הורים.
                </div>
                <button onClick={reset} style={primary}>סגירה</button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

const primary: React.CSSProperties = {
  padding: '10px 18px', borderRadius: 12, border: 'none', cursor: 'pointer', fontWeight: 700,
  background: 'var(--brand, #ff2a85)', color: '#fff', fontFamily: 'inherit', fontSize: '1rem',
};
const ghost: React.CSSProperties = {
  padding: '10px 16px', borderRadius: 12, cursor: 'pointer', fontWeight: 700,
  border: '1px solid var(--line, #e7dff6)', background: 'transparent', color: 'var(--fg, #241b3a)',
  fontFamily: 'inherit', fontSize: '1rem',
};
