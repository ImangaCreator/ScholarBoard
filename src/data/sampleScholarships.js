// Sample data so the app has something to show on a first visit.
// These scholarships, groups and documents are made up.

const req = (...labels) => labels.map((label, i) => ({ id: 'r' + i, label, done: false }));
const doneReq = (...labels) => req(...labels).map((r) => ({ ...r, done: true }));

export const SAMPLE_SCHOLARSHIPS = [
  {
    id: 's1', name: 'Hudson Valley Community Leaders Award', provider: 'Hudson Valley Foundation',
    amount: 5000, deadline: '2026-12-01', status: 'Drafting', group: 'Leadership', wordLimit: 500,
    url: '', requirements: req('Essay', 'Transcript', 'One recommendation letter'), materialIds: ['m1', 'm2'],
    notes: '', renewable: false,
  },
  {
    id: 's2', name: 'Brightpath STEM Futures Scholarship', provider: 'Brightpath Fund',
    amount: 10000, deadline: '2026-11-20', status: 'Drafting', group: 'Career goals', wordLimit: 650,
    url: '', requirements: req('Essay', 'Resume', 'Transcript'), materialIds: ['m1', 'm3'], notes: '', renewable: true,
  },
  {
    id: 's3', name: 'Rivera Family First-Gen Grant', provider: 'Rivera Family Trust',
    amount: 2500, deadline: '2026-11-30', status: 'Not started', group: 'Adversity', wordLimit: 400,
    url: '', requirements: req('Essay', 'FAFSA confirmation'), materialIds: [], notes: '', renewable: false,
  },
  {
    id: 's4', name: 'Northside Arts and Tech Fellowship', provider: 'Northside Arts Council',
    amount: 3000, deadline: '2026-12-15', status: 'Not started', group: 'Career goals', wordLimit: 300,
    url: '', requirements: req('Essay', 'Portfolio link'), materialIds: [], notes: '', renewable: false,
  },
  {
    id: 's5', name: 'Lantern Foundation Service Scholarship', provider: 'Lantern Foundation',
    amount: 1500, deadline: '2026-11-18', status: 'Submitted', group: 'Community impact', wordLimit: 250,
    url: '', requirements: doneReq('Essay', 'Service hours log'), materialIds: [], notes: '', renewable: false,
  },
  {
    id: 's6', name: 'Metro Computing Scholars Award', provider: 'Metro Computing Society',
    amount: 7500, deadline: '2027-01-10', status: 'Not started', group: 'Leadership', wordLimit: 650,
    url: '', requirements: req('Essay', 'Resume', 'Two recommendation letters'), materialIds: ['m2', 'm3'],
    notes: '', renewable: true,
  },
  {
    id: 's7', name: 'Greenway Civic Impact Award', provider: 'Greenway Civic League',
    amount: 2000, deadline: '2026-12-08', status: 'Drafting', group: 'Community impact', wordLimit: 350,
    url: '', requirements: req('Essay', 'Transcript'), materialIds: ['m1'], notes: '', renewable: false,
  },
  {
    id: 's8', name: 'Oakridge Resilience Scholarship', provider: 'Oakridge Community Fund',
    amount: 4000, deadline: '2026-10-30', status: 'Won', group: 'Adversity', wordLimit: 500,
    url: '', requirements: doneReq('Essay'), materialIds: [], notes: '', renewable: true,
  },
];

export const SAMPLE_GROUPS = [
  { name: 'Leadership', prompt: 'Describe a time you led others through a challenge.', master: '' },
  { name: 'Career goals', prompt: 'What do you want to do after graduation, and how will this award help?', master: '' },
  { name: 'Adversity', prompt: 'Tell us about an obstacle you have overcome.', master: '' },
  { name: 'Community impact', prompt: 'How have you made a difference in your community?', master: '' },
];

export const SAMPLE_MATERIALS = [
  { id: 'm1', name: 'Official transcript', kind: 'Transcript', status: 'Ready', from: 'Registrar', due: '', notes: '' },
  { id: 'm2', name: 'Recommendation letter', kind: 'Recommendation', status: 'Requested', from: 'Prof. Example', due: '2026-12-05', notes: '' },
  { id: 'm3', name: 'Resume', kind: 'Resume', status: 'Needed', from: '', due: '', notes: '' },
];

export const SAMPLE_PROFILE = {
  name: '', email: '', level: 'College', school: '', major: '', gradYear: '', state: '',
  gpa: '', income: '', background: '',
  hide: { gpa: true, income: true, background: true },
  reminderDays: [7, 2],
  answers: [
    { id: 'a1', label: 'Short bio', text: '' },
    { id: 'a2', label: 'Intended career', text: '' },
  ],
};

// Sample listings for the Find page. These are invented examples that show how
// matching works until the real scholarship database is connected.
export const SAMPLE_LISTINGS = [
  { id: 'l1', name: 'Riverbend First-Generation Scholars', provider: 'Riverbend Community Foundation', amount: 2500, deadline: '2027-02-01', level: ['College'], majors: [], states: [], tags: ['First-gen'], essay: 'Adversity', verified: '2026-11-20', noEssay: false },
  { id: 'l2', name: 'Women in Computing Award', provider: 'Tri-State Tech Alliance', amount: 5000, deadline: '2027-01-15', level: ['College'], majors: ['Computer Science', 'Engineering'], states: ['NY', 'NJ', 'CT'], tags: ['Women in STEM'], essay: 'Career goals', verified: '2026-11-28', noEssay: false },
  { id: 'l3', name: 'Empire State Service Grant', provider: 'Empire Service Network', amount: 1000, deadline: '2026-12-20', level: ['High school', 'College'], majors: [], states: ['NY'], tags: ['Community service'], essay: 'Community impact', verified: '2026-11-10', noEssay: false },
  { id: 'l4', name: 'Quick Start No-Essay Award', provider: 'Quick Start Education', amount: 500, deadline: '2026-12-31', level: ['High school', 'College', 'Graduate'], majors: [], states: [], tags: ['No essay'], essay: '', verified: '2026-11-25', noEssay: true },
  { id: 'l5', name: 'Future Filmmakers Fellowship', provider: 'Lightbox Arts Fund', amount: 3000, deadline: '2027-03-01', level: ['College'], majors: ['Film', 'Theatre', 'Media Studies'], states: [], tags: ['Arts'], essay: 'Career goals', verified: '2026-10-30', noEssay: false },
  { id: 'l6', name: 'Next Gen Leaders Scholarship', provider: 'Civic Leaders Institute', amount: 7500, deadline: '2027-01-31', level: ['College'], majors: [], states: [], tags: ['Leadership'], essay: 'Leadership', verified: '2026-11-15', noEssay: false },
  { id: 'l7', name: 'Graduate STEM Research Grant', provider: 'Open Science Trust', amount: 10000, deadline: '2027-02-15', level: ['Graduate'], majors: ['Computer Science', 'Biology', 'Engineering'], states: [], tags: ['Research'], essay: 'Career goals', verified: '2026-11-02', noEssay: false },
  { id: 'l8', name: 'Pacific Coast Achievement Award', provider: 'Pacific Coast Fund', amount: 2000, deadline: '2027-01-05', level: ['High school'], majors: [], states: ['CA', 'OR', 'WA'], tags: ['Merit'], essay: 'Leadership', verified: '2026-09-12', noEssay: false },
];
