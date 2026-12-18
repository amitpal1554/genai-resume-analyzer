import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, FileText } from 'lucide-react';
import { getInterviewReportById } from '../services/interview.api.js';
import { normalizeReport } from '../report-data.js';
import { dashboardReportPath } from '../workspace-links.js';
import Interview from './interview.jsx';
import InterviewPractice from './InterviewPractice.jsx';
import '../style/interview.scss';

export function LegacyReportRedirect({ practice = false }) {
  const { interviewId } = useParams();
  return <Navigate to={dashboardReportPath(interviewId, practice ? 'practice' : 'report')} replace />;
}

export default function InterviewReportLayout({ interviewId, practice }) {
  const [source, setSource] = useState(null);
  const report = source ? normalizeReport(source) : null;
  const [error, setError] = useState('');
  const [request, setRequest] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const { interviewReport } = await getInterviewReportById(interviewId, { signal: controller.signal });
        if (controller.signal.aborted) return;
        if (!interviewReport) throw new Error('Missing report');
        setSource(interviewReport);
      } catch (failure) {
        if (controller.signal.aborted) return;
        setError(failure.response?.status === 404
          ? 'This report could not be found.'
          : 'Could not load this report. Please try again.');
      }
    }

    load();
    return () => controller.abort();
  }, [interviewId, request]);

  return (
    <div className="report-workspace">
      {report && (practice
        ? <InterviewPractice interviewId={interviewId} report={report} />
        : <Interview interviewId={interviewId} report={report} source={source} onReportChange={setSource} />
      )}
      {!report && (
        <div className="report-page">
          <Link className="report-back" to="/dashboard?view=analysis">
            <ArrowLeft size={16} aria-hidden="true" /> Back to analysis
          </Link>
          <section className="report-card report-state" aria-labelledby="report-state-heading">
            <span className="report-icon"><FileText size={21} aria-hidden="true" /></span>
            <h1 id="report-state-heading">{error ? 'Report unavailable' : 'Loading report'}</h1>
            {error ? (
              <>
                <p role="alert">{error}</p>
                <button type="button" className="report-action report-action--primary" onClick={() => {
                  setError('');
                  setRequest((current) => current + 1);
                }}>Try again</button>
              </>
            ) : <p role="status">Retrieving your saved analysis…</p>}
          </section>
        </div>
      )}
    </div>
  );
}
