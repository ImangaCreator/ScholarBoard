import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useScholarships } from '../lib/ScholarshipsContext.jsx';
import StatusPill from '../components/StatusPill.jsx';
import ScholarshipPanel from '../components/ScholarshipPanel.jsx';
import {
  STATUSES, byDeadline, essayWords, formatDeadline, formatMoney, reqProgress,
} from '../lib/format.js';
import { downloadIcs } from '../lib/calendar.js';

const SORTS = {
  deadline: { label: 'Deadline', fn: byDeadline },
  amount: { label: 'Amount', fn: (a, b) => (b.amount || 0) - (a.amount || 0) },
  name: { label: 'Name', fn: (a, b) => a.name.localeCompare(b.name) },
};

export default function Scholarships() {
  const { scholarships, groups, profile, addScholarship } = useScholarships();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('All');
  const [group, setGroup] = useState('All');
  const [sort, setSort] = useState('deadline');
  const [view, setView] = useState('table');
  const openId = params.get('open');

  const created = useRef(false);
  useEffect(() => {
    if (params.get('new') && !created.current) {
      created.current = true;
      const id = addScholarship({ name: 'New scholarship' });
      setParams({ open: id }, { replace: true });
    }
  }, [params, addScholarship, setParams]);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return scholarships
      .filter((s) => status === 'All' || s.status === status)
      .filter((s) => group === 'All' || s.group === group)
      .filter((s) => !term || [s.name, s.provider, s.group, s.notes].join(' ').toLowerCase().includes(term))
      .sort(SORTS[sort].fn);
  }, [scholarships, q, status, group, sort]);

  const open = (id) => setParams({ open: id });
  const close = () => setParams({});

  return (
    <div className="page page-wide">
      <div className="page-head">
        <div>
          <div className="crumb">Scholarboard / Scholarships</div>
          <h1 className="page-title">Scholarships</h1>
        </div>
        <div className="head-actions">
          <button type="button" className="btn" onClick={() => downloadIcs(rows, profile.reminderDays)}>Export to calendar</button>
          <button type="button" className="btn btn-primary" onClick={() => open(addScholarship({ name: 'New scholarship' }))}>
            Add scholarship
          </button>
        </div>
      </div>

      <div className="toolbar">
        <input className="search" type="search" placeholder="Search name, provider, notes" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search scholarships" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="All">All statuses</option>
          {STATUSES.map((x) => <option key={x}>{x}</option>)}
        </select>
        <select value={group} onChange={(e) => setGroup(e.target.value)} aria-label="Filter by essay group">
          <option value="All">All groups</option>
          {groups.map((g) => <option key={g.name}>{g.name}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by">
          {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>Sort: {v.label}</option>)}
        </select>
        <div className="segmented" role="group" aria-label="View">
          <button type="button" className={view === 'table' ? 'on' : ''} onClick={() => setView('table')}>Table</button>
          <button type="button" className={view === 'board' ? 'on' : ''} onClick={() => setView('board')}>Board</button>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="empty-card"><p className="muted">No scholarships match. Try clearing the filters.</p></div>
      ) : view === 'table' ? (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th><th>Status</th><th>Deadline</th><th className="num">Amount</th>
                <th>Essay group</th><th>Essay</th><th>Requirements</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => {
                const d = formatDeadline(s);
                const r = reqProgress(s);
                const w = essayWords(s);
                const over = s.wordLimit && w > s.wordLimit;
                return (
                  <tr key={s.id} onClick={() => open(s.id)} className={openId === s.id ? 'selected' : ''}>
                    <td className="c-name">
                      <button type="button" className="cell-link" onClick={(e) => { e.stopPropagation(); open(s.id); }}>{s.name}</button>
                      {s.provider && <div className="cell-sub">{s.provider}</div>}
                    </td>
                    <td className="c-status"><StatusPill status={s.status} /></td>
                    <td className={'c-deadline cell-deadline ' + d.tone}>{d.label}</td>
                    <td className="c-amount num strong">{formatMoney(s.amount)}</td>
                    <td className="c-group" data-label="Group">{s.group || <span className="muted">—</span>}</td>
                    <td className={'c-essay nowrap' + (over ? ' warn-text' : '')} data-label="Essay">{s.wordLimit ? `${w} / ${s.wordLimit}` : w || '—'}</td>
                    <td className="c-req" data-label="Requirements">{r.total ? `${r.done} of ${r.total}` : <span className="muted">—</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="board">
          {STATUSES.map((st) => {
            const col = rows.filter((s) => s.status === st);
            return (
              <section key={st} className="board-col">
                <h2 className="board-title">{st} <span className="count">{col.length}</span></h2>
                {col.map((s) => (
                  <button type="button" key={s.id} className="board-card" onClick={() => open(s.id)}>
                    <span className="board-name">{s.name}</span>
                    <span className="board-meta">
                      <span className={formatDeadline(s).tone}>{formatDeadline(s).label}</span>
                      <strong>{formatMoney(s.amount)}</strong>
                    </span>
                  </button>
                ))}
              </section>
            );
          })}
        </div>
      )}

      {openId && <ScholarshipPanel id={openId} onClose={close} />}
    </div>
  );
}
