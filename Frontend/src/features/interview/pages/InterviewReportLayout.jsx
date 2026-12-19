import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { PanelPreview } from '../../dashboard/components/WorkspacePreview';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, FileText } from 'lucide-react';
import { reportQuery } from '../services/queries';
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
  const client = useQueryClient();
  const { data: source, error: failure, refetch } = useQuery(reportQuery(interviewId));
  const setSource = useCallback(updated => {
    client.setQueryData(reportQuery(interviewId).queryKey, updated);
  }, [client, interviewId]);
  const report = source ? normalizeReport(source) : null;
  const error = failure?.response?.status === 404
    ? 'This report could not be found.'
    : 'Could not load this report. Please try again.';
  if (!source && !failure) return <div className="report-page"><PanelPreview /></div>;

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
            <h1 id="report-state-heading">Report unavailable</h1>
            <p role="alert">{error}</p>
            <button type="button" className="report-action report-action--primary" onClick={() => refetch()}>Try again</button>
          </section>
        </div>
      )}
    </div>
  );
}
