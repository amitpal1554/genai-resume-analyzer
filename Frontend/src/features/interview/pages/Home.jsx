import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChartNoAxesColumnIncreasing, ChevronRight, FileText, Lock, MessageSquareText, ScanLine, Target } from 'lucide-react';
import GenerateButton from '../components/GenerateButton.jsx';
import JobDescription from '../components/JobDescription.jsx';
import ProfilePanel from '../components/ProfilePanel.jsx';
import { useInterview } from '../hooks/useInterview.js';
import WorkspaceHeader from '../components/WorkspaceHeader.jsx';
import { normalizeReport } from '../report-data.js';
import { dashboardReportPath } from '../workspace-links.js';
import '../style/home.scss';

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });

function analysisErrorMessage(error) {
  if (error.response?.status === 413) {
    return 'The PDF exceeds the 3 MB upload limit.';
  }

  const message = error.response?.data?.message;
  if (typeof message === 'string' && message.trim()) return message;
  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') return 'Analysis took too long. Try again.';
  if (error.code === 'ERR_NETWORK') return 'Could not reach the server. Please try again.';
  return 'Could not generate the analysis. Please try again.';
}

export default function Home({ embedded = false }) {
  const Page = embedded ? 'div' : 'main';
  const { generating, generateReport, reports, getReports } = useInterview();
  const navigate = useNavigate();
  const uploadButtonRef = useRef(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [selfDescription, setSelfDescription] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [jobError, setJobError] = useState('');
  const [analysisError, setAnalysisError] = useState('');

  useLayoutEffect(() => {
    if (!embedded) window.scrollTo(0, 0);
  }, [embedded]);

  useEffect(() => {
    getReports();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    if (generating) return;

    setAnalysisError('');
    const missingResume = !resumeFile;
    const missingJob = !jobDescription.trim();
    if (missingResume || missingJob) {
      if (missingJob) setJobError('Enter the job description for your target role.');
      if (missingResume) {
        setUploadError(uploadError || 'Choose a resume PDF.');
        uploadButtonRef.current?.focus();
      } else {
        event.currentTarget.elements.jobDescription.focus();
      }
      return;
    }

    try {
      const report = await generateReport({ jobDescription, selfDescription, resumeFile });
      if (report) navigate(dashboardReportPath(report._id));
    } catch (error) {
      setAnalysisError(analysisErrorMessage(error));
    }
  }

  return (
    <div className={embedded ? "analysis-workspace analysis-workspace--embedded" : "analysis-workspace"}>
      {!embedded && <WorkspaceHeader analysis />}
      <Page className="analysis-page">
        <header className="analysis-heading">
          {!embedded && (
            <nav className="analysis-breadcrumb" aria-label="Breadcrumb">
              <Link to="/dashboard">Dashboard</Link>
              <ChevronRight size={14} aria-hidden="true" />
              <span aria-current="page">New analysis</span>
            </nav>
          )}
          <h1>Analyze your resume</h1>
          <p>Compare your resume with a specific job description to see where you match and what to work on before the interview.</p>
        </header>

        <div className="analysis-workbench">
          <form className="analysis-card" onSubmit={handleSubmit} noValidate>
            <div className="analysis-card__body" aria-busy={generating}>
              <ProfilePanel
                resumeFile={resumeFile}
                onFileChange={(file) => {
                  setResumeFile(file);
                  setAnalysisError('');
                }}
                uploadError={uploadError}
                onUploadError={setUploadError}
                uploadButtonRef={uploadButtonRef}
                selfValue={selfDescription}
                onSelfChange={(event) => setSelfDescription(event.target.value)}
                disabled={generating}
              />
              <JobDescription
                value={jobDescription}
                onChange={(event) => {
                  setJobDescription(event.target.value);
                  setJobError('');
                  setAnalysisError('');
                }}
                error={jobError}
                readOnly={generating}
              />
            </div>

            <div className="analysis-card__actions">
              <div className="analysis-feedback">
                {analysisError && <p className="analysis-error" role="alert">{analysisError}</p>}
                <p className="analysis-status" role="status">
                  {generating ? 'Reading your PDF and matching role keywords…' : ''}
                </p>
                {!generating && (
                  <p className="analysis-use">
                    <Lock size={15} aria-hidden="true" />
                    <span>Resume text is saved with your report. Interview questions and the prep plan can be generated when you open them.</span>
                  </p>
                )}
              </div>
              <GenerateButton busy={generating} />
            </div>
          </form>

          <aside className="analysis-guide" aria-labelledby="analysis-guide-heading">
            <div className="analysis-guide__mark"><ScanLine size={23} aria-hidden="true" /></div>
            <h2 id="analysis-guide-heading">Inside your report</h2>
            <ul>
              <li>
                <ChartNoAxesColumnIncreasing size={19} aria-hidden="true" />
                <div><strong>Match score</strong><p>See which recognized role keywords appear in your resume.</p></div>
              </li>
              <li>
                <Target size={19} aria-hidden="true" />
                <div><strong>Skill gaps</strong><p>See which requirements need more evidence.</p></div>
              </li>
              <li>
                <MessageSquareText size={19} aria-hidden="true" />
                <div><strong>Interview questions</strong><p>Practice with questions tailored to the role.</p></div>
              </li>
            </ul>
          </aside>
        </div>

        {reports.length > 0 && (
          <section className="analysis-reports" aria-labelledby="analysis-reports-heading">
            <h2 id="analysis-reports-heading">Recent reports</h2>
            <ul>
              {reports.map((report) => {
                const { title, score } = normalizeReport(report);
                const created = report.createdAt && new Date(report.createdAt);
                return (
                  <li key={report._id}>
                    <Link to={dashboardReportPath(report._id)}>
                      <span className="analysis-report-icon"><FileText size={18} aria-hidden="true" /></span>
                      <span className="analysis-report-name">
                        <strong>{title}</strong>
                        {created && !Number.isNaN(created.getTime()) && (
                          <time dateTime={created.toISOString()}>{dateFormat.format(created)}</time>
                        )}
                      </span>
                      {score !== null && <span className="analysis-report-score">{score}% match</span>}
                      <ArrowRight size={16} className="analysis-report-arrow" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </Page>
    </div>
  );
}
