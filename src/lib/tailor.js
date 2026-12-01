// Placeholders and a tailoring checklist for turning a master essay into a
// version for one scholarship. No AI involved: the student does the writing.

export const PLACEHOLDERS = [
  { token: '{scholarship}', label: 'Scholarship name' },
  { token: '{provider}', label: 'Who gives it' },
  { token: '{amount}', label: 'Award amount' },
];

// Fills {scholarship}, {provider} and {amount} in the master essay.
export function fillPlaceholders(text, s) {
  return (text || '')
    .replace(/\{scholarship\}/gi, s.name || 'this scholarship')
    .replace(/\{provider\}/gi, s.provider || s.name || 'your organization')
    .replace(/\{amount\}/gi, s.amount ? '$' + Number(s.amount).toLocaleString('en-US') : 'this award');
}

// Placeholders still sitting in a tailored essay (typed by hand, say).
export function leftoverPlaceholders(text) {
  return [...new Set((text || '').match(/\{[a-z]+\}/gi) || [])];
}

function words(text) {
  const t = (text || '').trim();
  return t ? t.split(/\s+/).length : 0;
}

// What still needs doing before this version is ready.
export function tailorChecklist({ s, essay, master }) {
  const items = [];
  const n = words(essay);
  const text = (essay || '').toLowerCase();

  items.push({ id: 'start', label: 'Start from your master essay', done: n > 0 });

  if (s.wordLimit) {
    const over = n - s.wordLimit;
    items.push({
      id: 'limit',
      label: over > 0 ? `Cut ${over} ${over === 1 ? 'word' : 'words'} to fit ${s.wordLimit}` : `Within the ${s.wordLimit}-word limit`,
      done: n > 0 && over <= 0,
    });
  }

  const name = (s.provider || s.name || '').trim();
  if (name) {
    items.push({ id: 'name', label: `Mention ${name} by name`, done: text.includes(name.toLowerCase()) });
  }

  const left = leftoverPlaceholders(essay);
  if (left.length) items.push({ id: 'ph', label: `Replace ${left.join(', ')}`, done: false });

  const same = n > 0 && (essay || '').trim() === (master || '').trim();
  items.push({ id: 'edit', label: 'Make at least one change for this scholarship', done: n > 0 && !same });

  if (s.notes?.trim()) items.push({ id: 'notes', label: 'Use your notes for this scholarship', done: false, manual: true, hint: s.notes.trim() });

  return items;
}
