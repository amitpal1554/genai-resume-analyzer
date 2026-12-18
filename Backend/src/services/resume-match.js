const skills = [
  ['JavaScript', /\b(javascript|ecmascript)\b/i], ['TypeScript', /\btypescript\b/i],
  ['React', /\breact(?:\.js|js)?\b/i], ['Next.js', /\bnext\.?js\b/i],
  ['Node.js', /\bnode\.?js\b/i], ['Express', /\bexpress(?:\.js|js)?\b/i],
  ['HTML', /\bhtml5?\b/i], ['CSS', /\b(css3?|scss|sass)\b/i],
  ['Vue', /\bvue(?:\.js|js)?\b/i], ['Angular', /\bangular\b/i], ['Redux', /\bredux\b/i],
  ['Python', /\bpython\b/i], ['Java', /\bjava\b/i], ['Spring Boot', /\bspring boot\b/i],
  ['C++', /\bc\+\+(?!\w)/i], ['C#', /\bc#(?!\w)/i], ['.NET', /(^|\W)\.net\b/i],
  ['Go', /\b(golang|go programming)\b/i], ['Rust', /\brust\b/i],
  ['SQL', /\bsql\b/i], ['PostgreSQL', /\b(postgresql|postgres)\b/i], ['MySQL', /\bmysql\b/i],
  ['MongoDB', /\bmongo\s?db\b/i], ['Redis', /\bredis\b/i], ['GraphQL', /\bgraphql\b/i],
  ['REST APIs', /\b(restful|rest(?:\s+apis?)?)\b/i],
  ['Git', /\b(git|github|gitlab)\b/i], ['Docker', /\bdocker\b/i], ['Kubernetes', /\b(kubernetes|k8s)\b/i],
  ['CI/CD', /\bci\s*\/\s*cd\b|\bcontinuous integration\b/i],
  ['AWS', /\b(aws|amazon web services)\b/i], ['Azure', /\bazure\b/i],
  ['Google Cloud', /\b(gcp|google cloud)\b/i], ['Terraform', /\bterraform\b/i],
  ['Testing', /\b(testing|jest|vitest|playwright|cypress|pytest)\b/i],
  ['Accessibility', /\b(accessibility|a11y|wcag)\b/i],
  ['Excel', /\bexcel\b/i], ['Power BI', /\bpower\s?bi\b/i], ['Tableau', /\btableau\b/i],
  ['Data analysis', /\bdata analys(?:is|t)\b/i], ['Machine learning', /\bmachine learning\b/i],
  ['Project management', /\bproject management\b/i], ['Communication', /\bcommunication\b/i],
  ['Agile', /\b(agile|scrum)\b/i], ['Figma', /\bfigma\b/i],
];

function quickResumeMatch(resume, jobDescription) {
  const required = skills.filter(([, pattern]) => pattern.test(jobDescription));
  const missing = required.filter(([, pattern]) => !pattern.test(resume));
  const firstLine = jobDescription.split('\n').find((line) => line.trim())?.trim();
  const title = firstLine && firstLine.length <= 85 ? firstLine : 'Resume analysis';
  return {
    title,
    scoreSource: 'keyword',
    matchScore: required.length ? Math.round(100 * (required.length - missing.length) / required.length) : null,
    skillGaps: missing.slice(0, 10).map(([skill]) => ({ skill, severity: 'med' })),
  };
}

module.exports = { quickResumeMatch };
