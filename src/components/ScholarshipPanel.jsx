import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useScholarships, newId } from '../lib/ScholarshipsContext.jsx';
import { STATUSES, essayWords } from '../lib/format.js';
import { downloadIcs } from '../lib/calendar.js';

export default function ScholarshipPanel({ id, onClose }) {
  const { scholarships, groups, materials, profile, updateScholarship, deleteScholarship } = useScholarships();
  const s = scholarships.find((x) => x.id === id);
  const [newReq, setNewReq] = useState('');
  const [confirming, setConfirming] = useState(false);
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [id, onClose]);

  if (!s) return null;
  const set = (patch) => updateScholarship(s.id, patch);
  const reqs = s.requirements || [];
  const groupNames = groups.map((g) => g.name);
  const words = essayWords(s);

  function addReq(e) {
    e.preventDefault();
    if (!newReq.trim()) return;
    set({ requirements: [...reqs, { id: newId('r'), label: newReq.trim(), done: false }] });
    setNewReq('');
  }

  function toggleMaterial(mid) {
    const ids = s.materialIds || [];
    set({ materialIds: ids.includes(mid) ? ids.filter((x) => x !== mid) : [...ids, mid] });
  }

  return (
    <>
      <div className="scrim" onClick={onClose} aria-hidden="true" />
      <aside className="panel" role="dialog" aria-modal="true" aria-label={s.name}>
        <div className="panel-head">
          <input
            className="panel-title"
            value={s.name}
            onChange={(e) => set({ name: e.target.value })}
            aria-label="Scholarship name"
          />
          <button ref={closeRef} type="button" className="btn btn-ghost btn-small" onClick={onClose}>Close</button>
        </div>

        <div className="field-grid">
          <label className="field">
            <span>Status</span>
            <select value={s.status} onChange={(e) => set({ status: e.target.value })}>
              {STATUSES.map((x) => <option key={x}>{x}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Deadline</span>
            <input type="date" value={s.deadline || ''} onChange={(e) => set({ deadline: e.target.value })} />
          </label>
          <label className="field">
            <span>Amount ($)</span>
            <input type="number" min="0" value={s.amount || ''} onChange={(e) => set({ amount: Number(e.target.value) })} />
          </label>
          <label className="field">
            <span>Provider</span>
            <input value={s.provider || ''} onChange={(e) => set({ provider: e.target.value })} />
          </label>
          <label className="field">
            <span>Essay group</span>
            <select value={s.group || ''} onChange={(e) => set({ group: e.target.value })}>
              <option value="">No group</option>
              {groupNames.map((g) => <option key={g}>{g}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Word limit</span>
            <input type="number" min="0" value={s.wordLimit || ''} onChange={(e) => set({ wordLimit: Number(e.target.value) })} />
          </label>
          <label className="field field-wide">
            <span>Application link</span>
            <input type="url" placeholder="https://" value={s.url || ''} onChange={(e) => set({ url: e.target.value })} />
          </label>
          <label className="field-check field-wide">
            <input type="checkbox" checked={!!s.renewable} onChange={(e) => set({ renewable: e.target.checked })} />
            <span>Renewable (reapply each year)</span>
          </label>
        </div>

        <div className="panel-actions">
          {s.url && <a className="btn" href={s.url} target="_blank" rel="noreferrer">Open application</a>}
          {s.deadline && (
            <button type="button" className="btn" onClick={() => downloadIcs([s], profile.reminderDays, 'deadline.ics')}>
              Add to calendar
            </button>
          )}
          {s.group && <Link className="btn" to={`/essays?group=${encodeURIComponent(s.group)}&s=${s.id}`}>Write essay ({words}{s.wordLimit ? ` / ${s.wordLimit}` : ''} words)</Link>}
        </div>

        <h3 className="panel-section">Requirements</h3>
        <ul className="checklist">
          {reqs.map((r) => (
            <li key={r.id}>
              <label className="field-check">
                <input
                  type="checkbox"
                  checked={r.done}
                  onChange={() => set({ requirements: reqs.map((x) => (x.id === r.id ? { ...x, done: !x.done } : x)) })}
                />
                <span className={r.done ? 'done' : ''}>{r.label}</span>
              </label>
              <button
                type="button"
                className="link-btn"
                onClick={() => set({ requirements: reqs.filter((x) => x.id !== r.id) })}
                aria-label={`Remove ${r.label}`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        <form className="inline-form" onSubmit={addReq}>
          <input placeholder="Add a requirement, like “Transcript”" value={newReq} onChange={(e) => setNewReq(e.target.value)} />
          <button type="submit" className="btn btn-small">Add</button>
        </form>

        <h3 className="panel-section">Documents from Materials</h3>
        {materials.length === 0 ? (
          <p className="muted small">No documents yet. <Link to="/materials">Add them in Materials.</Link></p>
        ) : (
          <ul className="checklist">
            {materials.map((m) => (
              <li key={m.id}>
                <label className="field-check">
                  <input type="checkbox" checked={(s.materialIds || []).includes(m.id)} onChange={() => toggleMaterial(m.id)} />
                  <span>{m.name}</span>
                </label>
                <span className={'tag tag-' + m.status.toLowerCase()}>{m.status}</span>
              </li>
            ))}
          </ul>
        )}

        <h3 className="panel-section">Notes</h3>
        <textarea rows={4} value={s.notes || ''} onChange={(e) => set({ notes: e.target.value })} placeholder="Eligibility, contacts, anything to remember" />

        <div className="panel-foot">
          {confirming ? (
            <>
              <span className="small">Delete this scholarship?</span>
              <button type="button" className="btn btn-small btn-danger" onClick={() => { deleteScholarship(s.id); onClose(); }}>Delete</button>
              <button type="button" className="btn btn-small btn-ghost" onClick={() => setConfirming(false)}>Keep</button>
            </>
          ) : (
            <button type="button" className="link-btn danger" onClick={() => setConfirming(true)}>Delete scholarship</button>
          )}
        </div>
      </aside>
    </>
  );
}
