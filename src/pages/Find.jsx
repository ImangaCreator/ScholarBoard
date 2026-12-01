import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useScholarships } from '../lib/ScholarshipsContext.jsx';
import { SAMPLE_LISTINGS } from '../data/sampleScholarships.js';
import { daysUntil, formatMoney, parseDate } from '../lib/format.js';

const fmt = (iso) => parseDate(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

// How well a listing fits the profile. Listings with no restriction on a
// field count as a fit for that field.
function match(listing, p) {
  const reasons = [];
  let ok = true;
  if (p.level) {
    if (listing.level.includes(p.level)) reasons.push(p.level);
    else ok = false;
  }
  if (listing.majors.length) {
    const m = (p.major || '').toLowerCase();
    const hit = m && listing.majors.some((x) => m.includes(x.toLowerCase()) || x.toLowerCase().includes(m));
    if (hit) reasons.push(p.major);
    else ok = false;
  }
  if (listing.states.length) {
    if (p.state && listing.states.includes(p.state.toUpperCase())) reasons.push(p.state.toUpperCase());
    else ok = false;
  }
  return { ok, reasons };
}

export default function Find() {
  const { profile, scholarships, groups, reported, addScholarship, saveGroup, reportListing } = useScholarships();
  const [q, setQ] = useState('');
  const [onlyMatches, setOnlyMatches] = useState(true);
  const [noEssay, setNoEssay] = useState(false);
  const [minAmount, setMinAmount] = useState(0);
  const [added, setAdded] = useState({});
  const [manual, setManual] = useState({ name: '', url: '', amount: '', deadline: '' });
  const profileEmpty = !profile.major && !profile.state;

  const listings = useMemo(() => {
    const term = q.trim().toLowerCase();
    return SAMPLE_LISTINGS
      .filter((l) => !(reported || []).includes(l.id))
      .map((l) => ({ ...l, m: match(l, profile) }))
      .filter((l) => !onlyMatches || l.m.ok)
      .filter((l) => !noEssay || l.noEssay)
      .filter((l) => l.amount >= minAmount)
      .filter((l) => !term || [l.name, l.provider, ...l.tags, ...l.majors].join(' ').toLowerCase().includes(term))
      .sort((a, b) => parseDate(a.deadline) - parseDate(b.deadline));
  }, [q, onlyMatches, noEssay, minAmount, profile, reported]);

  const onBoard = (l) => scholarships.some((s) => s.name === l.name);

  function add(l) {
    if (l.essay && !groups.some((g) => g.name === l.essay)) saveGroup(l.essay, {});
    const id = addScholarship({
      name: l.name, provider: l.provider, amount: l.amount, deadline: l.deadline, group: l.essay,
      requirements: l.noEssay ? [] : [{ id: 'r0', label: 'Essay', done: false }],
    });
    setAdded((a) => ({ ...a, [l.id]: id }));
  }

  function addManual(e) {
    e.preventDefault();
    if (!manual.name.trim()) return;
    const id = addScholarship({ ...manual, name: manual.name.trim(), amount: Number(manual.amount) || 0 });
    setAdded((a) => ({ ...a, manual: id }));
    setManual({ name: '', url: '', amount: '', deadline: '' });
  }

  return (
    <div className="page page-wide">
      <div className="crumb">Scholarboard / Find</div>
      <h1 className="page-title">Find</h1>

      <section className="card add-link">
        <h2 className="section-title">Add one you found elsewhere</h2>
        <form className="add-link-form" onSubmit={addManual}>
          <input placeholder="Scholarship name" value={manual.name} onChange={(e) => setManual({ ...manual, name: e.target.value })} aria-label="Scholarship name" required />
          <input type="url" placeholder="Link to the application" value={manual.url} onChange={(e) => setManual({ ...manual, url: e.target.value })} aria-label="Application link" />
          <input type="number" min="0" placeholder="Amount" value={manual.amount} onChange={(e) => setManual({ ...manual, amount: e.target.value })} aria-label="Amount" />
          <input type="date" value={manual.deadline} onChange={(e) => setManual({ ...manual, deadline: e.target.value })} aria-label="Deadline" />
          <button type="submit" className="btn btn-primary">Add to my board</button>
        </form>
        {added.manual && <p className="small">Added. <Link to={`/scholarships?open=${added.manual}`}>Fill in the details</Link></p>}
      </section>

      <div className="toolbar">
        <input className="search" type="search" placeholder="Search by name, major or topic" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search listings" />
        <select value={minAmount} onChange={(e) => setMinAmount(Number(e.target.value))} aria-label="Minimum amount">
          <option value={0}>Any amount</option>
          <option value={1000}>$1,000+</option>
          <option value={2500}>$2,500+</option>
          <option value={5000}>$5,000+</option>
        </select>
        <label className="toggle"><input type="checkbox" checked={onlyMatches} onChange={(e) => setOnlyMatches(e.target.checked)} /> Only ones I qualify for</label>
        <label className="toggle"><input type="checkbox" checked={noEssay} onChange={(e) => setNoEssay(e.target.checked)} /> No essay</label>
      </div>

      {onlyMatches && profileEmpty && (
        <div className="banner">Add your level, major and state on your <Link to="/profile">Profile</Link> to get better matches.</div>
      )}

      <p className="muted small">These are sample listings that show how matching works. A real, regularly checked directory comes with the database.</p>

      {listings.length === 0 ? (
        <div className="empty-card"><p className="muted">Nothing matches these filters.</p></div>
      ) : (
        <ul className="listing-grid">
          {listings.map((l) => {
            const days = daysUntil(l.deadline);
            const stale = daysUntil(l.verified) < -60;
            const boardId = added[l.id];
            return (
              <li key={l.id} className="card listing">
                <div className="listing-top">
                  <span className="listing-amount">{formatMoney(l.amount)}</span>
                  <span className={'tag ' + (stale ? 'tag-needed' : 'tag-ready')}>
                    {stale ? 'Not checked recently' : `Checked ${fmt(l.verified)}`}
                  </span>
                </div>
                <h3 className="listing-name">{l.name}</h3>
                <div className="cell-sub">{l.provider}</div>
                <div className="listing-meta">
                  <span>Due {fmt(l.deadline)}{days >= 0 && days <= 30 ? ` · ${days}d left` : ''}</span>
                  <span>{l.noEssay ? 'No essay' : `Essay: ${l.essay}`}</span>
                </div>
                <div className="chips">
                  {l.tags.map((t) => <span key={t} className="chip">{t}</span>)}
                  {l.m.reasons.map((r) => <span key={r} className="chip chip-match">Fits: {r}</span>)}
                </div>
                <div className="listing-actions">
                  {boardId ? (
                    <Link className="btn btn-small" to={`/scholarships?open=${boardId}`}>On your board</Link>
                  ) : onBoard(l) ? (
                    <span className="small muted">Already on your board</span>
                  ) : (
                    <button type="button" className="btn btn-small btn-primary" onClick={() => add(l)}>Add to my board</button>
                  )}
                  <button type="button" className="link-btn" onClick={() => reportListing(l.id)}>Report a problem</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
