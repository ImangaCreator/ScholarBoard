// Read-only summaries for a counselor or mentor. The summary is packed into
// the link itself, so nothing is uploaded anywhere.

export function buildSummary({ profile, scholarships }) {
  const p = {
    name: profile.name, level: profile.level, school: profile.school, major: profile.major, gradYear: profile.gradYear,
  };
  if (!profile.hide?.gpa) p.gpa = profile.gpa;
  if (!profile.hide?.background) p.background = profile.background;
  return {
    p,
    s: scholarships.map((s) => ({
      n: s.name, a: s.amount, d: s.deadline, st: s.status,
      r: [(s.requirements || []).filter((x) => x.done).length, (s.requirements || []).length],
    })),
    at: new Date().toISOString().slice(0, 10),
  };
}

export function encodeSummary(summary) {
  const bytes = new TextEncoder().encode(JSON.stringify(summary));
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeSummary(code) {
  try {
    const bin = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

export function shareUrl(summary) {
  const base = window.location.href.split('#')[0];
  return `${base}#/share?d=${encodeSummary(summary)}`;
}
