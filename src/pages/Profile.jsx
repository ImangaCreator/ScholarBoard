import { useRef, useState } from 'react';
import { useScholarships, newId, freshData } from '../lib/ScholarshipsContext.jsx';
import ThemePicker from '../components/ThemePicker.jsx';
import { buildSummary, shareUrl } from '../lib/share.js';
import { download } from '../lib/calendar.js';

const LEVELS = ['High school', 'College', 'Graduate'];
const REMINDER_OPTIONS = [14, 7, 3, 2, 1];

function CopyButton({ text, label = 'Copy' }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-small"
      disabled={!text}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        } catch {
          /* clipboard blocked */
        }
      }}
    >
      {done ? 'Copied' : label}
    </button>
  );
}

export default function Profile() {
  const data = useScholarships();
  const { profile, updateProfile, replaceAll } = data;
  const [link, setLink] = useState('');
  const [resetting, setResetting] = useState(false);
  const [importMsg, setImportMsg] = useState('');
  const fileRef = useRef(null);
  const p = profile;
  const set = (k) => (e) => updateProfile({ [k]: e.target.value });
  const setHide = (k) => (e) => updateProfile({ hide: { ...p.hide, [k]: !e.target.checked } });

  const answers = p.answers || [];
  const setAnswer = (id, patch) => updateProfile({ answers: answers.map((a) => (a.id === id ? { ...a, ...patch } : a)) });

  const toggleReminder = (n) => {
    const days = p.reminderDays || [];
    updateProfile({ reminderDays: days.includes(n) ? days.filter((x) => x !== n) : [...days, n].sort((a, b) => b - a) });
  };

  function onImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((text) => {
      try {
        const d = JSON.parse(text);
        if (!Array.isArray(d.scholarships)) throw new Error('bad file');
        replaceAll(d);
        setImportMsg('Backup restored.');
      } catch {
        setImportMsg('That file is not a Scholarboard backup.');
      }
    });
    e.target.value = '';
  }

  const fields = [
    ['Name', 'name'], ['Email', 'email'], ['School', 'school'], ['Major', 'major'],
    ['Graduation year', 'gradYear'], ['State (2 letters)', 'state'],
  ];

  return (
    <div className="page page-wide">
      <div className="crumb">Scholarboard / Profile</div>
      <h1 className="page-title">Profile</h1>

      <div className="profile-grid">
        <section className="card">
          <h2 className="section-title">About you</h2>
          <p className="muted small">Used to match you on Find and to fill in applications faster.</p>
          <div className="field-grid">
            {fields.map(([label, k]) => (
              <label key={k} className="field"><span>{label}</span><input value={p[k] || ''} onChange={set(k)} /></label>
            ))}
            <label className="field"><span>Level</span>
              <select value={p.level} onChange={set('level')}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select>
            </label>
          </div>
        </section>

        <section className="card">
          <h2 className="section-title">Private details</h2>
          <p className="muted small">Some scholarships ask for these. Anything marked private stays out of links you share.</p>
          {[['GPA', 'gpa'], ['Household income range', 'income'], ['Background (first-gen, heritage, etc.)', 'background']].map(([label, k]) => (
            <div key={k} className="private-field">
              <label className="field"><span>{label}</span><input value={p[k] || ''} onChange={set(k)} /></label>
              <label className="field-check">
                <input type="checkbox" checked={!p.hide?.[k]} onChange={setHide(k)} />
                <span>Show when shared</span>
              </label>
            </div>
          ))}
        </section>

        <section className="card card-wide">
          <div className="card-head">
            <div>
              <h2 className="section-title">Quick answers</h2>
              <p className="muted small">Answers you paste into application forms again and again. Copy one in a click.</p>
            </div>
            <button type="button" className="btn btn-small" onClick={() => updateProfile({ answers: [...answers, { id: newId('a'), label: 'New answer', text: '' }] })}>
              Add answer
            </button>
          </div>
          <div className="answers">
            {answers.map((a) => (
              <div key={a.id} className="answer">
                <div className="answer-head">
                  <input className="inline-input strong" value={a.label} onChange={(e) => setAnswer(a.id, { label: e.target.value })} aria-label="Answer label" />
                  <CopyButton text={a.text} />
                  <button type="button" className="link-btn danger" onClick={() => updateProfile({ answers: answers.filter((x) => x.id !== a.id) })}>Remove</button>
                </div>
                <textarea rows={3} value={a.text} onChange={(e) => setAnswer(a.id, { text: e.target.value })} aria-label={a.label} />
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <h2 className="section-title">Reminders</h2>
          <p className="muted small">When you add deadlines to your calendar, it will remind you this many days before.</p>
          <div className="chips">
            {REMINDER_OPTIONS.map((n) => (
              <button key={n} type="button" className={'chip chip-btn' + ((p.reminderDays || []).includes(n) ? ' on' : '')} onClick={() => toggleReminder(n)} aria-pressed={(p.reminderDays || []).includes(n)}>
                {n === 1 ? '1 day' : `${n} days`}
              </button>
            ))}
          </div>
        </section>

        <section className="card">
          <h2 className="section-title">Appearance</h2>
          <ThemePicker />
        </section>

        <section className="card">
          <h2 className="section-title">Share with a counselor</h2>
          <p className="muted small">Creates a read-only link to your list and progress. Private details stay hidden. The link is a snapshot, so make a new one after big changes.</p>
          <div className="row-gap">
            <button type="button" className="btn btn-primary" onClick={() => setLink(shareUrl(buildSummary(data)))}>Create link</button>
            {link && <CopyButton text={link} label="Copy link" />}
          </div>
          {link && <input className="share-link" readOnly value={link} onFocus={(e) => e.target.select()} aria-label="Share link" />}
        </section>

        <section className="card">
          <h2 className="section-title">Your data</h2>
          <p className="muted small">Everything saves in this browser. Download a backup to move it to another device.</p>
          <div className="row-gap">
            <button type="button" className="btn" onClick={() => {
              const { scholarships, groups, materials, reported } = data;
              download(JSON.stringify({ scholarships, groups, materials, profile, reported }, null, 2), 'scholarboard-backup.json');
            }}>Download backup</button>
            <button type="button" className="btn" onClick={() => fileRef.current?.click()}>Restore backup</button>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={onImport} />
          </div>
          {importMsg && <p className="small">{importMsg}</p>}
          <div className="row-gap" style={{ marginTop: 12 }}>
            {resetting ? (
              <>
                <span className="small">Erase everything and start with the sample data?</span>
                <button type="button" className="btn btn-small btn-danger" onClick={() => { replaceAll(freshData()); setResetting(false); }}>Erase</button>
                <button type="button" className="btn btn-small btn-ghost" onClick={() => setResetting(false)}>Cancel</button>
              </>
            ) : (
              <button type="button" className="link-btn danger" onClick={() => setResetting(true)}>Start over</button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
