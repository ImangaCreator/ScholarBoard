import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useScholarships } from '../lib/ScholarshipsContext.jsx';
import { countWords, essayWords, formatDeadline } from '../lib/format.js';
import { PLACEHOLDERS, fillPlaceholders, tailorChecklist } from '../lib/tailor.js';

function Count({ words, limit }) {
  const over = limit && words > limit;
  return (
    <span className={'word-count' + (over ? ' over' : '')}>
      {words}{limit ? ` / ${limit}` : ''} words{over ? ` · ${words - limit} over` : ''}
    </span>
  );
}

function Checklist({ items }) {
  const left = items.filter((i) => !i.done && !i.manual).length;
  return (
    <div className="tailor">
      <div className="tailor-head">{left === 0 ? 'Ready to review' : `${left} left to tailor`}</div>
      <ul>
        {items.map((i) => (
          <li key={i.id} className={i.done ? 'done' : ''}>
            <span className="tick" aria-hidden="true">{i.done ? '✓' : ''}</span>
            <span>
              {i.label}
              {i.hint && <span className="tailor-hint"> — {i.hint}</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function GroupName({ name, onRename }) {
  const [value, setValue] = useState(name);
  const commit = () => {
    if (!onRename(value.trim())) setValue(name);
  };
  return (
    <input
      className="group-name"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      aria-label="Group name"
    />
  );
}

export default function Essays() {
  const { groups, scholarships, saveGroup, deleteGroup, updateScholarship } = useScholarships();
  const [params, setParams] = useSearchParams();
  const [newName, setNewName] = useState('');
  const [confirming, setConfirming] = useState(false);
  const active = params.get('group') || groups[0]?.name || '';
  const focusId = params.get('s');
  const g = groups.find((x) => x.name === active);
  const members = scholarships.filter((s) => s.group === active);
  const masterRef = useRef(null);

  // Puts a placeholder where the cursor is in the master essay.
  function insertToken(token) {
    const el = masterRef.current;
    if (!g || !el) return;
    const start = el.selectionStart ?? g.master.length;
    const end = el.selectionEnd ?? start;
    saveGroup(g.name, { master: g.master.slice(0, start) + token + g.master.slice(end) });
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    });
  }

  useEffect(() => {
    if (focusId) document.getElementById('essay-' + focusId)?.scrollIntoView({ block: 'center' });
  }, [focusId]);

  useEffect(() => setConfirming(false), [active]);

  function addGroup(e) {
    e.preventDefault();
    const name = newName.trim();
    if (!name || groups.some((x) => x.name === name)) return;
    saveGroup(name, {});
    setNewName('');
    setParams({ group: name });
  }

  return (
    <div className="page page-wide">
      <div className="crumb">Scholarboard / Essays</div>
      <h1 className="page-title">Essays</h1>
      <p className="muted lede">
        Group scholarships that ask similar questions. Write one master essay per group, then tailor a copy for each scholarship.
      </p>

      <div className="tabs" role="tablist" aria-label="Essay groups">
        {groups.map((x) => {
          const n = scholarships.filter((s) => s.group === x.name).length;
          return (
            <button
              key={x.name}
              type="button"
              role="tab"
              aria-selected={x.name === active}
              className={'tab' + (x.name === active ? ' on' : '')}
              onClick={() => setParams({ group: x.name })}
            >
              {x.name} <span className="count">{n}</span>
            </button>
          );
        })}
        <form className="tab-form" onSubmit={addGroup}>
          <input placeholder="New group" value={newName} onChange={(e) => setNewName(e.target.value)} aria-label="New group name" />
          <button type="submit" className="btn btn-small">Add</button>
        </form>
      </div>

      {!g ? (
        <div className="empty-card"><p className="muted">Create a group to start writing.</p></div>
      ) : (
        <div className="essay-layout">
          <section className="card essay-master">
            <div className="card-head">
              <GroupName
                key={g.name}
                name={g.name}
                onRename={(name) => {
                  if (!name || name === g.name || groups.some((x) => x.name === name)) return false;
                  saveGroup(g.name, { name });
                  setParams({ group: name });
                  return true;
                }}
              />
              {confirming ? (
                <span className="confirm">
                  <button type="button" className="btn btn-small btn-danger" onClick={() => { deleteGroup(g.name); setParams({}); }}>Delete group</button>
                  <button type="button" className="btn btn-small btn-ghost" onClick={() => setConfirming(false)}>Keep</button>
                </span>
              ) : (
                <button type="button" className="link-btn danger" onClick={() => setConfirming(true)}>Delete</button>
              )}
            </div>
            <label className="field">
              <span>Shared prompt</span>
              <textarea rows={2} value={g.prompt} onChange={(e) => saveGroup(g.name, { prompt: e.target.value })} placeholder="The question these scholarships have in common" />
            </label>
            <label className="field">
              <span>Master essay</span>
              <textarea
                ref={masterRef}
                className="essay-box"
                rows={14}
                value={g.master}
                onChange={(e) => saveGroup(g.name, { master: e.target.value })}
                placeholder="Write the version you'll adapt for every scholarship in this group. Use {scholarship} or {provider} where the name should go."
              />
            </label>
            <div className="placeholder-bar">
              <span className="small muted">Insert:</span>
              {PLACEHOLDERS.map((p) => (
                <button key={p.token} type="button" className="chip chip-btn" onClick={() => insertToken(p.token)} title={p.label}>
                  {p.token}
                </button>
              ))}
            </div>
            <Count words={countWords(g.master)} />
          </section>

          <section className="essay-versions">
            <h2 className="section-title">Tailored versions</h2>
            {members.length === 0 && (
              <div className="empty-card"><p className="muted">No scholarships in this group yet. Pick this group in a scholarship's details on the <Link to="/scholarships">Scholarships</Link> page.</p></div>
            )}
            {members.map((s) => (
              <article key={s.id} id={'essay-' + s.id} className={'card version' + (focusId === s.id ? ' focus' : '')}>
                <div className="card-head">
                  <div>
                    <Link to={`/scholarships?open=${s.id}`} className="version-name">{s.name}</Link>
                    <div className="cell-sub">{formatDeadline(s).label}</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-small"
                    disabled={!g.master.trim()}
                    onClick={() => updateScholarship(s.id, { essay: fillPlaceholders(g.master, s) })}
                    title={g.master.trim() ? '' : 'Write the master essay first'}
                  >
                    {s.essay ? 'Reset to master' : 'Start from master'}
                  </button>
                </div>
                <textarea
                  rows={6}
                  value={s.essay || ''}
                  onChange={(e) => updateScholarship(s.id, { essay: e.target.value })}
                  placeholder={`Tailor your essay for ${s.provider || 'this scholarship'}.`}
                  aria-label={`Essay for ${s.name}`}
                />
                <Count words={essayWords(s)} limit={s.wordLimit} />
                <Checklist items={tailorChecklist({ s, essay: s.essay, master: fillPlaceholders(g.master, s) })} />
              </article>
            ))}
          </section>
        </div>
      )}
    </div>
  );
}
