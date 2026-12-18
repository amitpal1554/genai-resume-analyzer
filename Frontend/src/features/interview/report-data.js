function list(value) {
  return Array.isArray(value) ? value : value == null ? [] : [value];
}

function text(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function textList(value) {
  return list(value).map(text).filter(Boolean);
}

function questions(value) {
  return list(value).flatMap((item) => {
    const prompt = text(item?.question) || text(item);
    return prompt ? [{ prompt, intention: text(item?.intention), answer: text(item?.answer) }] : [];
  });
}

function estimatedScore(value) {
  const parsed = typeof value === 'string' && value.trim()
    ? Number(value.trim().replace(/%$/, ''))
    : value;
  return Number.isFinite(parsed) && parsed >= 0 && parsed <= 100 ? parsed : null;
}

export function normalizeReport(report) {
  const categories = [
    { label: 'Technical', questions: questions(report.technicalQuestions) },
    { label: 'Behavioral', questions: questions(report.behavioralQuestions) },
  ].filter((category) => category.questions.length);

  return {
    title: text(report.title) || 'Resume analysis',
    score: estimatedScore(report.matchScore),
    scoreSource: report.scoreSource,
    categories,
    skillGaps: list(report.skillGaps).flatMap((item) => {
      const skill = text(item?.skill) || text(item);
      return skill ? [{ skill, severity: text(item?.severity).toLowerCase() }] : [];
    }),
    preparationPlan: list(report.preparationPlan).flatMap((item) => {
      const focus = text(item?.focus) || text(item);
      const tasks = textList(item?.tasks);
      const resources = textList(item?.resource ?? item?.resources);
      const day = Number.isInteger(item?.day) && item.day > 0 ? item.day : null;
      return focus || tasks.length || resources.length ? [{ day, focus, tasks, resources }] : [];
    }),
    careerSuggestions: list(report.careerSuggestions).flatMap((item) => {
      const title = text(item?.title);
      const description = text(item?.description) || text(item);
      return title || description ? [{ title, description }] : [];
    }),
  };
}
