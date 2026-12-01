export default function ComingSoon({ title }) {
  return (
    <div className="page">
      <div className="crumb">Scholarboard / {title}</div>
      <h1 className="page-title">{title}</h1>
      <div className="empty-card">
        <p className="muted">This page is coming soon.</p>
      </div>
    </div>
  );
}
