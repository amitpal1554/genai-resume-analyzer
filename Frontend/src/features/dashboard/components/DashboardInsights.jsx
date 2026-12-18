import { useEffect, useState } from 'react';
import { ArrowRight, Mic, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { normalizeReport } from '../../interview/report-data';
import { dashboardReportPath } from '../../interview/workspace-links.js';
import { getInterviewReportById } from '../../interview/services/interview.api';

const priorities = {
  high: { label: 'High', order: 0 },
  med: { label: 'Medium', order: 1 },
  medium: { label: 'Medium', order: 1 },
  low: { label: 'Low', order: 2 },
};

function SavedInsights({ reportId }) {
  const [details, setDetails] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadReport() {
      try {
        const { interviewReport } = await getInterviewReportById(reportId, { signal: controller.signal });
        if (!interviewReport) throw new Error('Missing report');
        const { categories, scoreSource, skillGaps } = normalizeReport(interviewReport);
        const gaps = skillGaps.sort((a, b) => (
          (priorities[a.severity]?.order ?? 3) - (priorities[b.severity]?.order ?? 3)
        ));
        if (!controller.signal.aborted) setDetails({ gaps, keywordOnly: scoreSource === 'keyword', canPractice: categories.length > 0 });
      } catch {
        if (!controller.signal.aborted) setDetails({ error: true });
      }
    }

    loadReport();
    return () => controller.abort();
  }, [reportId]);

  const reportPath = dashboardReportPath(reportId);

  return (
    <section className="dash-panel dash-insights" aria-labelledby="insights-heading">
      <header className="dash-panel-heading">
        <h2 id="insights-heading"><Target size={20} aria-hidden="true" /> Skill gaps</h2>
        {details?.gaps?.length > 0 && <Link className="dash-link" to={reportPath}>Full report <ArrowRight size={15} aria-hidden="true" /></Link>}
      </header>
      {!details && <p className="dash-insights-message" role="status">Loading skill gaps…</p>}
      {details?.error && (
        <p className="dash-insights-message">Skill gaps could not be loaded. <Link className="dash-link" to={reportPath}>Open report</Link></p>
      )}
      {details?.gaps?.length === 0 && <p className="dash-insights-message">No skill gaps were listed in this report.</p>}
      {details?.gaps?.length > 0 && (
        <ul className="dash-skill-list">
          {details.gaps.slice(0, 3).map(({ skill, severity }, index) => (
            <li key={`${skill}-${index}`}>
              <strong>{skill}</strong>
              {details.keywordOnly && <span className="dash-priority">Keyword missing</span>}
              {!details.keywordOnly && priorities[severity] && <span className={`dash-priority dash-priority--${priorities[severity].order}`}>{priorities[severity].label}</span>}
            </li>
          ))}
        </ul>
      )}
      {details?.canPractice && (
        <Link className="dash-practice-link" to={dashboardReportPath(reportId, 'practice')}>
          <Mic size={18} aria-hidden="true" /> Practice interview <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
    </section>
  );
}

export default function DashboardInsights({ reportId }) {
  if (reportId) return <SavedInsights key={reportId} reportId={reportId} />;

  return (
    <section className="dash-panel dash-workflow" aria-labelledby="workflow-heading">
      <header className="dash-panel-heading"><h2 id="workflow-heading">From report to interview</h2></header>
      <div className="dash-workflow-item">
        <span className="dash-icon"><Target size={19} aria-hidden="true" /></span>
        <div><h3>Review your skill gaps</h3><p>See which role requirements to focus on.</p></div>
      </div>
      <div className="dash-workflow-item">
        <span className="dash-icon"><Mic size={19} aria-hidden="true" /></span>
        <div><h3>Practice for the role</h3><p>Use the technical and behavioral questions in your report.</p></div>
      </div>
    </section>
  );
}
