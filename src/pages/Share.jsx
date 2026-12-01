import { useSearchParams } from 'react-router-dom';
import { decodeSummary } from '../lib/share.js';
import StatusPill from '../components/StatusPill.jsx';
import { formatDeadline, formatMoney } from '../lib/format.js';

export default function Share() {
  const [params] = useSearchParams();
  const data = decodeSummary(params.get('d') || '');

  if (!data) {
    return (
      <div className="page">
        <h1 className="page-title">Shared list</h1>
        <div className="empty-card"><p className="muted">This link is incomplete. Ask for a new one.</p></div>
      </div>
    );
  }

  const { p, s } = data;
  const total = (st) => s.filter((x) => x.st === st).reduce((t, x) => t + (x.a || 0), 0);
  const details = [p.school, p.major, p.gradYear && `Class of ${p.gradYear}`, p.level, p.gpa && `GPA ${p.gpa}`, p.background].filter(Boolean);

  return (
    <div className="page">
      <div className="crumb">Shared from Scholarboard · {data.at}</div>
      <h1 className="page-title">{p.name ? `${p.name}'s scholarships` : 'Scholarship list'}</h1>
      {details.length > 0 && <p className="muted lede">{details.join(' · ')}</p>}

      <section className="stats stats-3" aria-label="Summary">
        <div className="stat"><div className="stat-label">Applying to</div><div className="stat-value">{s.length}</div></div>
        <div className="stat"><div className="stat-label">Submitted</div><div className="stat-value">{formatMoney(total('Submitted'))}</div></div>
        <div className="stat"><div className="stat-label">Won</div><div className="stat-value success">{formatMoney(total('Won'))}</div></div>
      </section>

      <ul className="list">
        {s.map((x, i) => (
          <li key={i} className="list-row">
            <span className="row-name">{x.n}</span>
            <StatusPill status={x.st} />
            <span className="row-deadline">{formatDeadline({ deadline: x.d, status: x.st }).label}</span>
            <span className="small muted">{x.r[1] ? `${x.r[0]} of ${x.r[1]} requirements` : ''}</span>
            <span className="row-amount">{formatMoney(x.a)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
