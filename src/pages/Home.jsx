import { Link, useNavigate } from 'react-router-dom';
import { useScholarships } from '../lib/ScholarshipsContext.jsx';
import StatusPill from '../components/StatusPill.jsx';
import {
  byDeadline, daysUntil, formatDeadline, formatMoney, isDone, isOverdue,
} from '../lib/format.js';
import { downloadIcs } from '../lib/calendar.js';

function sum(list) {
  return list.reduce((total, s) => total + (Number(s.amount) || 0), 0);
}

export default function Home() {
  const { scholarships, profile, updateScholarship } = useScholarships();
  const navigate = useNavigate();

  const open = scholarships.filter((s) => !isDone(s) && !isOverdue(s));
  const overdue = scholarships.filter((s) => isOverdue(s)).sort(byDeadline);
  const dueSoon = open.filter((s) => {
    const d = daysUntil(s.deadline);
    return d !== null && d <= 7;
  });
  const urgent = open.filter((s) => {
    const d = daysUntil(s.deadline);
    return d !== null && d <= 2;
  });
  const submitted = scholarships.filter((s) => s.status === 'Submitted');
  const won = scholarships.filter((s) => s.status === 'Won');
  const upNext = [...open].sort(byDeadline).slice(0, 5);

  const stats = [
    { label: 'Due in the next 7 days', value: String(dueSoon.length), tone: dueSoon.length ? 'urgent' : '' },
    { label: 'Still open', value: formatMoney(sum(open)) },
    { label: 'Submitted', value: formatMoney(sum(submitted)) },
    { label: 'Won', value: formatMoney(sum(won)), tone: 'success' },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="crumb">Scholarboard</div>
          <h1 className="page-title">Home</h1>
        </div>
        <div className="head-actions">
          <button type="button" className="btn" onClick={() => downloadIcs(open, profile.reminderDays)}>
            Add deadlines to calendar
          </button>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/scholarships?new=1')}>
            Add scholarship
          </button>
        </div>
      </div>

      {urgent.length > 0 && (
        <div className="banner banner-warn" role="status">
          <strong>{urgent.length === 1 ? '1 deadline' : `${urgent.length} deadlines`} in the next 2 days:</strong>{' '}
          {urgent.map((s, i) => (
            <span key={s.id}>
              {i > 0 && ', '}
              <Link to={`/scholarships?open=${s.id}`}>{s.name}</Link>
            </span>
          ))}
        </div>
      )}

      <section className="stats" aria-label="Summary">
        {stats.map((s) => (
          <div key={s.label} className="stat">
            <div className="stat-label">{s.label}</div>
            <div className={'stat-value' + (s.tone ? ' ' + s.tone : '')}>{s.value}</div>
          </div>
        ))}
      </section>

      {overdue.length > 0 && (
        <section className="block">
          <h2 className="section-title">Missed deadlines</h2>
          <p className="muted section-sub">
            These passed before you marked them submitted. Mark them done, or update the date if the deadline moved.
          </p>
          <ul className="list list-warn">
            {overdue.map((s) => (
              <li key={s.id} className="list-row">
                <Link to={`/scholarships?open=${s.id}`} className="row-name">{s.name}</Link>
                <span className="row-deadline muted">{formatDeadline(s).label}</span>
                <span className="row-amount">{formatMoney(s.amount)}</span>
                <div className="row-actions">
                  <button type="button" className="btn btn-small" onClick={() => updateScholarship(s.id, { status: 'Submitted' })}>
                    I submitted it
                  </button>
                  <Link className="btn btn-small btn-ghost" to={`/scholarships?open=${s.id}`}>Change date</Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="block">
        <h2 className="section-title">Up next</h2>
        {upNext.length === 0 ? (
          <div className="empty-card">
            <p className="muted">Nothing due. Add a scholarship or browse Find to get started.</p>
          </div>
        ) : (
          <ul className="list">
            {upNext.map((s) => {
              const deadline = formatDeadline(s);
              return (
                <li key={s.id} className="list-row">
                  <Link to={`/scholarships?open=${s.id}`} className="row-name">{s.name}</Link>
                  <StatusPill status={s.status} />
                  <span className={'row-deadline ' + deadline.tone}>{deadline.label}</span>
                  <span className="row-amount">{formatMoney(s.amount)}</span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
