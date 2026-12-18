import { ArrowRight, FileText, ScanLine } from 'lucide-react';
import { Link } from 'react-router-dom';
import { dashboardReportPath } from '../../interview/workspace-links.js';

export default function DashboardReport({ report }) {
  return (
    <section className="dash-hero" aria-labelledby="dash-hero-heading">
      <div className="dash-hero-copy">
        <p className="dash-hero-label"><ScanLine size={16} aria-hidden="true" /> {report ? 'Latest analysis' : 'Resume analysis'}</p>
        <h2 id="dash-hero-heading">{report ? report.title : 'See how your resume fits the role.'}</h2>
        {report ? (
          <>
            <p>Review the skill gaps and tailored interview questions for this role.</p>
            <Link className="dash-button" to={dashboardReportPath(report._id)}>Open report <ArrowRight size={17} aria-hidden="true" /></Link>
          </>
        ) : (
          <>
            <p>Compare your resume with a job description to see your match score, identify skill gaps, and get tailored interview questions.</p>
            <Link className="dash-button" to="/dashboard?view=analysis">Analyze a resume <ArrowRight size={17} aria-hidden="true" /></Link>
          </>
        )}
      </div>
      {report && report.score !== null ? (
        <div className="dash-score">
          <div className="dash-gauge" style={{ '--score': `${report.score}%` }}>
            <strong>{report.score}<small>%</small></strong>
          </div>
          <span>Match score</span>
        </div>
      ) : (
        <div className="dash-illustration" aria-hidden="true">
          <div className="dash-document">
            <div className="dash-document-icon"><FileText size={24} /></div>
            <i /><i /><i />
          </div>
          <div className="dash-scan-icon"><ScanLine size={27} /></div>
        </div>
      )}
    </section>
  );
}
