export const stats = [
  { value: '5', label: 'Questions per interview' },
  { value: '3', label: 'Practice modes' },
  { value: '2', label: 'Interview languages' },
];

export const samples = [
  { role: 'Frontend Engineer', found: ['React', 'JavaScript', 'HTML', 'CSS', 'Git'], missing: ['TypeScript'] },
  { role: 'Data Analyst', found: ['SQL', 'Excel', 'Python'], missing: ['Power BI', 'Tableau'] },
  { role: 'Backend Engineer', found: ['Node.js', 'Express', 'MongoDB', 'REST APIs'], missing: ['Docker'] },
].map(sample => ({
  ...sample,
  score: Math.round(100 * sample.found.length / (sample.found.length + sample.missing.length)),
}));

export const steps = [
  { icon: 'FileUp', title: 'Upload your resume', description: 'Add your PDF resume and the job description for a role you want.' },
  { icon: 'ScanLine', title: 'Review your match', description: 'See which job keywords appear in your resume and which ones are missing.' },
  { icon: 'ClipboardCheck', title: 'Practice your answers', description: 'Work through tailored interview questions and review the feedback.' },
];

export const practicePrompts = [
  'Which project best shows what you could bring to this role?',
  'What did you choose to leave out of that project, and why?',
  'How did you check that your solution worked for users?',
  'Tell me about a time feedback changed your approach.',
  'What result are you proudest of, and how did you measure it?',
];
