// Builds an .ics calendar file so deadlines land in Google Calendar,
// Apple Calendar or Outlook with reminders attached.

function esc(text) {
  return String(text || '').replace(/[\\,;]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
}

function ymd(iso) {
  return iso.replace(/-/g, '');
}

function nextDay(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + 1));
  return t.toISOString().slice(0, 10).replace(/-/g, '');
}

export function buildIcs(scholarships, reminderDays = [7, 2]) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Scholarboard//EN', 'CALSCALE:GREGORIAN'];
  scholarships
    .filter((s) => s.deadline)
    .forEach((s) => {
      lines.push(
        'BEGIN:VEVENT',
        `UID:${s.id}@scholarboard`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${ymd(s.deadline)}`,
        `DTEND;VALUE=DATE:${nextDay(s.deadline)}`,
        `SUMMARY:${esc('Due: ' + s.name)}`,
        `DESCRIPTION:${esc([s.provider, s.url].filter(Boolean).join('\n'))}`,
      );
      if (s.url) lines.push(`URL:${s.url}`);
      reminderDays.forEach((days) => {
        lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(s.name + ' is due soon')}`, `TRIGGER:-P${days}D`, 'END:VALARM');
      });
      lines.push('END:VEVENT');
    });
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadIcs(scholarships, reminderDays, filename = 'scholarboard-deadlines.ics') {
  download(buildIcs(scholarships, reminderDays), filename, 'text/calendar');
}

export function download(text, filename, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
