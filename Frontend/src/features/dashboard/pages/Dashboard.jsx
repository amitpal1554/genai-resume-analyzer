import { useEffect, useState } from 'react';
import { ArrowRight, FileText } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../auth/hooks/useAuth';
import { normalizeReport } from '../../interview/report-data';
import { getAllInterviewReports } from '../../interview/services/interview.api';
import DashboardLayout from '../components/DashboardLayout';
import MockInterview from '../../interview/pages/MockInterview.jsx';
import InterviewHome from '../../interview/pages/Home.jsx';
import InterviewReportLayout from '../../interview/pages/InterviewReportLayout.jsx';
import { dashboardReportPath } from '../../interview/workspace-links.js';
import DashboardHeader, { DashboardIntro } from '../components/DashboardHeader';
import DashboardReport from '../components/DashboardReport';
import DashboardInsights from '../components/DashboardInsights';
import '../styles/dashboard.scss';

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });

function ReportDate({ value }) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return <time dateTime={date.toISOString()}>{dateFormat.format(date)}</time>;
}

function RecentReports({ reports }) {
  const [showAll, setShowAll] = useState(false);
  const visibleReports = showAll ? reports : reports.slice(0, 5);

  return (
    <section className="dash-panel dash-reports" id="dashboard-reports" aria-labelledby="reports-heading">
      <header className="dash-panel-heading">
        <h2 id="reports-heading">Recent reports</h2>
        {reports.length > 5 && (
          <button
            className="dash-link"
            type="button"
            aria-expanded={showAll}
            aria-controls="dashboard-report-list"
            onClick={() => setShowAll((expanded) => !expanded)}
          >
            {showAll ? 'Show recent' : `Show all (${reports.length})`}
          </button>
        )}
      </header>
      {reports.length ? (
        <ul className="dash-report-list" id="dashboard-report-list">
          {visibleReports.map(({ _id, title, score, createdAt }) => (
            <li key={_id}>
              <Link className="dash-report-row" to={dashboardReportPath(_id)}>
                <span className="dash-icon"><FileText size={19} aria-hidden="true" /></span>
                <div className="dash-report-name">
                  <strong>{title}</strong>
                  <ReportDate value={createdAt} />
                </div>
                {score !== null && <span className="dash-match">{score}% match</span>}
                <ArrowRight size={16} className="dash-row-arrow" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="dash-empty">
          <span className="dash-icon"><FileText size={20} aria-hidden="true" /></span>
          <div><strong>No reports yet</strong><p>Your saved analyses will appear here.</p></div>
        </div>
      )}
    </section>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const requestedView = searchParams.get('view');
  const reportId = searchParams.get('report');
  const view = ['analysis', 'mock'].includes(requestedView) || (reportId && ['report', 'practice'].includes(requestedView))
    ? requestedView
    : 'overview';
  const name = user?.username?.trim() || user?.name?.trim();
  const [result, setResult] = useState(null);
  const [request, setRequest] = useState(0);

  useEffect(() => {
    if (view !== 'overview') return;

    let active = true;

    async function loadReports() {
      try {
        const { interviewReports } = await getAllInterviewReports();
        if (!Array.isArray(interviewReports)) throw new Error('Missing reports');
        const reports = interviewReports.filter((report) => report?._id).map((report) => {
          const { title, score } = normalizeReport(report);
          return { _id: report._id, createdAt: report.createdAt, title, score };
        });
        if (active) setResult({ reports });
      } catch {
        if (active) setResult({ error: true });
      }
    }

    loadReports();
    return () => { active = false; };
  }, [request, view]);

  const latest = result?.reports?.[0];

  return (
    <DashboardLayout
      header={<DashboardHeader name={name} view={view} />}
      view={view}
      reportsReady={Boolean(result)}
    >
      {view === 'analysis' && <InterviewHome embedded />}
      {view === 'mock' && <MockInterview key={reportId || 'new'} reportId={reportId} />}
      {(view === 'report' || view === 'practice') && (
        <InterviewReportLayout key={reportId} interviewId={reportId} practice={view === 'practice'} />
      )}
      {view === 'overview' && (
        <>
          <DashboardIntro name={name} showNewAnalysis={Boolean(latest || result?.error)} />
          <div className="dashboard-content">
            {!result && <p className="dash-panel dash-state" id="dashboard-reports" role="status">Loading your dashboard…</p>}
            {result?.error && (
              <section className="dash-panel dash-state" id="dashboard-reports" aria-labelledby="reports-error">
                <h2 id="reports-error">Reports unavailable</h2>
                <p role="alert">We couldn’t load your saved reports.</p>
                <button className="dash-button dash-button--secondary" type="button" onClick={() => {
                  setResult(null);
                  setRequest((attempt) => attempt + 1);
                }}>Try again</button>
              </section>
            )}
            {result?.reports && (
              <>
                <DashboardReport report={latest} />
                <div className="dash-grid">
                  <RecentReports reports={result.reports} />
                  <DashboardInsights reportId={latest?._id} />
                </div>
              </>
            )}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
