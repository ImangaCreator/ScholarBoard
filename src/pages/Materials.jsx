import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useScholarships } from '../lib/ScholarshipsContext.jsx';
import { daysUntil, parseDate } from '../lib/format.js';

const KINDS = ['Transcript', 'Recommendation', 'Resume', 'Financial', 'Portfolio', 'Other'];
const STATES = ['Needed', 'Requested', 'Ready'];
const blank = { name: '', kind: 'Recommendation', status: 'Needed', from: '', due: '', notes: '' };

export default function Materials() {
  const { materials, scholarships, saveMaterial, deleteMaterial } = useScholarships();
  const [draft, setDraft] = useState(blank);
  const [confirm, setConfirm] = useState(null);

  function add(e) {
    e.preventDefault();
    if (!draft.name.trim()) return;
    saveMaterial({ ...draft, name: draft.name.trim() });
    setDraft(blank);
  }

  const usedBy = (id) => scholarships.filter((s) => (s.materialIds || []).includes(id));
  const counts = STATES.map((st) => [st, materials.filter((m) => m.status === st).length]);

  return (
    <div className="page page-wide">
      <div className="crumb">Scholarboard / Materials</div>
      <h1 className="page-title">Materials</h1>
      <p className="muted lede">Transcripts, letters and other documents you reuse across applications. Track who you asked and when it's due.</p>

      <section className="stats stats-3" aria-label="Document status">
        {counts.map(([st, n]) => (
          <div key={st} className="stat">
            <div className="stat-label">{st}</div>
            <div className={'stat-value' + (st === 'Needed' && n ? ' urgent' : st === 'Ready' ? ' success' : '')}>{n}</div>
          </div>
        ))}
      </section>

      <form className="card material-form" onSubmit={add}>
        <h2 className="section-title">Add a document</h2>
        <div className="field-grid">
          <label className="field"><span>Name</span><input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Letter from Ms. Lee" required /></label>
          <label className="field"><span>Type</span>
            <select value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value })}>{KINDS.map((k) => <option key={k}>{k}</option>)}</select>
          </label>
          <label className="field"><span>From</span><input value={draft.from} onChange={(e) => setDraft({ ...draft, from: e.target.value })} placeholder="Who writes or sends it" /></label>
          <label className="field"><span>Needed by</span><input type="date" value={draft.due} onChange={(e) => setDraft({ ...draft, due: e.target.value })} /></label>
        </div>
        <button type="submit" className="btn btn-primary">Add document</button>
      </form>

      <ul className="list material-list">
        {materials.map((m) => {
          const used = usedBy(m.id);
          const d = m.due ? daysUntil(m.due) : null;
          return (
            <li key={m.id} className="list-row material-row">
              <div className="material-main">
                <input className="inline-input strong" value={m.name} onChange={(e) => saveMaterial({ id: m.id, name: e.target.value })} aria-label="Document name" />
                <div className="cell-sub">
                  {m.kind}{m.from ? ` · from ${m.from}` : ''}
                  {m.due && <span className={m.status !== 'Ready' && d !== null && d <= 7 ? ' warn-text' : ''}> · needed by {parseDate(m.due).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>}
                </div>
                {used.length > 0 && (
                  <div className="cell-sub">
                    Used by {used.map((s, i) => <span key={s.id}>{i > 0 && ', '}<Link to={`/scholarships?open=${s.id}`}>{s.name}</Link></span>)}
                  </div>
                )}
              </div>
              <div className="segmented" role="group" aria-label={`Status of ${m.name}`}>
                {STATES.map((st) => (
                  <button key={st} type="button" className={m.status === st ? 'on' : ''} onClick={() => saveMaterial({ id: m.id, status: st })}>{st}</button>
                ))}
              </div>
              {confirm === m.id ? (
                <span className="confirm">
                  <button type="button" className="btn btn-small btn-danger" onClick={() => deleteMaterial(m.id)}>Delete</button>
                  <button type="button" className="btn btn-small btn-ghost" onClick={() => setConfirm(null)}>Keep</button>
                </span>
              ) : (
                <button type="button" className="link-btn danger" onClick={() => setConfirm(m.id)}>Delete</button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
