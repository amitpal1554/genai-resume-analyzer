import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronDown, ClipboardList, Download, Lightbulb, MessageSquareText, Mic, ScanLine, Target } from 'lucide-react';
import { useInterview } from '../hooks/useInterview.js';
import { dashboardReportPath } from '../workspace-links.js';
import { saveReportSection } from '../services/interview.api.js';
import { aiErrorMessage, generateReportSection } from '../services/workspace-ai.js';

const severityLabels = {
  low: 'Low',
  med: 'Medium',
  medium: 'Medium',
  high: 'High',
};

function ReportActions({ interviewId, canPractice }) {
  const { getResumePdf } = useInterview();
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(false);

  async function handleDownload() {
    setDownloadError(false);
    setDownloading(true);
    try {
      await getResumePdf(interviewId);
    } catch {
      setDownloadError(true);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <>
      <div className="report-actions">
        <Link className="report-action report-action--primary" to={dashboardReportPath(interviewId, 'mock')}>
          <Mic size={17} aria-hidden="true" /> Start AI interview
        </Link>
        {canPractice && (
          <Link className="report-action" to={dashboardReportPath(interviewId, 'practice')}>
            <Mic size={17} aria-hidden="true" /> Interview practice
          </Link>
        )}
        <button type="button" className="report-action" onClick={handleDownload} disabled={downloading}>
          <Download size={17} aria-hidden="true" />
          {downloading ? 'Preparing PDF…' : 'Download resume PDF'}
        </button>
      </div>
      <span className="report-download-status" role="status">{downloading ? 'Preparing your resume PDF.' : ''}</span>
      {downloadError && <p className="report-error" role="alert">Could not download the resume. Try again.</p>}
    </>
  );
}

function ScoreCard({ score, scoreSource }) {
  return (
    <div className="report-score">
      {score !== null && (
        <div className="report-score__ring" style={{ '--score-fill': score + '%' }}>
          <div><strong>{score.toLocaleString(undefined, { maximumFractionDigits: 1 })}</strong><span> / 100</span></div>
        </div>
      )}
      <div>
        <h2>{scoreSource === 'keyword' ? 'Keyword match estimate' : 'Estimated ATS score'}</h2>
        {score === null && <p>{scoreSource === 'keyword' ? 'No recognized skills in the job description.' : 'No score available'}</p>}
      </div>
    </div>
  );
}

function SkillGaps({ gaps, keywordOnly }) {
  return (
    <ul className="report-list">
      {gaps.map(({ skill, severity }, index) => (
        <li key={index} className="report-gap">
          <strong>{skill}</strong>
          {keywordOnly && <span className="report-severity report-severity--low">Keyword missing</span>}
          {!keywordOnly && Object.hasOwn(severityLabels, severity) && (
            <span className={`report-severity report-severity--${severity}`}>{severityLabels[severity]}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

function Questions({ categories }) {
  return categories.map(({ label, questions }) => (
    <section className="report-question-group" key={label}>
      <h3>{label} questions</h3>
      <ol className="report-list">
        {questions.map(({ prompt, intention, answer }, index) => (
          <li key={index}>
            {intention || answer ? (
              <details className="report-question">
                <summary><ChevronDown size={17} aria-hidden="true" /> {prompt}</summary>
                {intention && <><h4>What this question assesses</h4><p>{intention}</p></>}
                {answer && <><h4>Model answer</h4><p>{answer}</p></>}
              </details>
            ) : <p>{prompt}</p>}
          </li>
        ))}
      </ol>
    </section>
  ));
}

function PreparationPlan({ plan }) {
  return (
    <ol className="report-list">
      {plan.map(({ day, focus, tasks, resources }, index) => (
        <li key={index} className="report-plan-item">
          {(day || focus) && <h3>{day ? `Day ${day}${focus ? ' \u00B7 ' : ''}` : ''}{focus}</h3>}
          {tasks.length > 0 && <ul>{tasks.map((task, taskIndex) => <li key={taskIndex}>{task}</li>)}</ul>}
          {resources.length > 0 && <p><strong>Resources</strong> {resources.join(' \u00B7 ')}</p>}
        </li>
      ))}
    </ol>
  );
}

function StarterPractice({ source, section }) {
  const job = source.jobDescription || '';
  const skills = job.match(/\b(?:TypeScript|JavaScript|React|Angular|Vue|CSS|HTML|Python|SQL|Java|Figma|AWS|Docker|Node\.js|Excel|Git|UI|UX)\b/gi) || [];
  const gap = source.skillGaps?.[0]?.skill;
  const skill = gap || skills[0] || 'a key skill from the job description';
  const example = skills.find(item => item.toLowerCase() !== skill.toLowerCase()) || 'a recent project';
  const questions = [
    { prompt: 'How would you demonstrate ' + skill + ' in a small work sample?',
      intention: 'Define a realistic task, one constraint and a way to verify the result.' },
    { prompt: 'What trade-off did you face when working with ' + example + '?',
      intention: 'Compare two options and explain what made one a better fit.' },
    { prompt: 'How did feedback change your approach on a project?',
      intention: 'Describe the initial decision, the feedback and one observable improvement.' },
  ];
  const plan = [
    { focus: 'Map your experience', task: 'Pick two requirements from the posting. Write one example from your resume for each.' },
    { focus: 'Practice ' + skill, task: 'Build a short demonstration. Test one edge case and record what you learned.' },
    { focus: 'Rehearse aloud', task: 'Explain a decision involving ' + example + ' in 90 seconds. Record it and check whether the outcome is clear.' },
  ];
  return section === 'questions'
    ? <Questions categories={[{ label: 'Starter practice', questions }]} />
    : <><h3>Starter plan</h3><PreparationPlan plan={plan.map(({ focus, task }, i) => ({
      day: i + 1, focus, tasks: [task], resources: [],
    }))} /></>;
}

function OnDemandSection({ reportId, source, section, onReportChange }) {
  const [attempt, setAttempt] = useState(0);
  const [paused, setPaused] = useState(true);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (paused) return;
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      setError('');
      setStatus('Preparing this section…');
      try {
        const details = await generateReportSection(source, section, {
          signal,
          onStatus: (message) => { if (!signal.aborted) setStatus(message); },
        });
        const { interviewReport } = await saveReportSection(reportId, section, details, signal);
        if (!signal.aborted) {
          if (!interviewReport) throw new Error('The generated section could not be loaded.');
          onReportChange(interviewReport);
        }
      } catch (error) {
        if (!signal.aborted) setError(aiErrorMessage(error));
      } finally {
        if (!signal.aborted) setStatus('');
      }
    }

    const start = setTimeout(load, 0);
    return () => {
      clearTimeout(start);
      controller.abort();
    };
  }, [attempt, reportId, section, source, onReportChange, paused]);

  return <>
    {error ? (
    <div className="mock-actions">
      <p className="mock-error" role="alert">{error}</p>
      <button className="report-action" type="button" onClick={() => setAttempt((value) => value + 1)}>Retry</button>
    </div>
    ) : (
      <div className="mock-actions">
        {!paused && <p role="status">{status}</p>}
        <button className="report-action" type="button" onClick={() => setPaused(value => !value)}>
          {paused ? 'Generate with Gemini' : 'Stop AI generation'}
        </button>
      </div>
    )}
    <p>Starter practice uses job keywords. Generating with Gemini sends resume excerpts and job details to Google.</p>
    <StarterPractice source={source} section={section} />
  </>;
}

function ReportSections({ report, interviewId, source, onReportChange }) {
  const quick = report.scoreSource === 'keyword';
  const [active, setActive] = useState(0);
  const tabs = useRef([]);
  const sections = [
    (quick || report.skillGaps.length > 0) && { id: 'gaps', icon: Target, label: 'Skill gaps', content: report.skillGaps.length ? <SkillGaps gaps={report.skillGaps} keywordOnly={quick} /> : <p>{report.score === null ? 'Add specific skills to the job description to see keyword gaps.' : 'No gaps among the recognized job-description keywords.'}</p> },
    (quick || report.categories.length > 0) && { id: 'questions', icon: MessageSquareText, label: 'Interview questions', content: report.categories.length ? <Questions categories={report.categories} /> : <OnDemandSection reportId={interviewId} source={source} section="questions" onReportChange={onReportChange} /> },
    (quick || report.preparationPlan.length > 0) && { id: 'plan', icon: ClipboardList, label: 'Preparation plan', content: report.preparationPlan.length ? <PreparationPlan plan={report.preparationPlan} /> : <OnDemandSection reportId={interviewId} source={source} section="plan" onReportChange={onReportChange} /> },
    report.careerSuggestions.length > 0 && {
      id: 'suggestions',
      icon: Lightbulb,
      label: 'Career suggestions',
      content: (
        <ul className="report-list">
          {report.careerSuggestions.map(({ title, description }, index) => (
            <li key={index} className="report-plan-item">
              {title && <h3>{title}</h3>}
              {description && <p>{description}</p>}
            </li>
          ))}
        </ul>
      ),
    },
  ].filter(Boolean);

  function handleTabKey(event) {
    let next;
    switch (event.key) {
      case 'ArrowRight': next = (active + 1) % sections.length; break;
      case 'ArrowLeft': next = (active + sections.length - 1) % sections.length; break;
      case 'Home': next = 0; break;
      case 'End': next = sections.length - 1; break;
      default: return;
    }

    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }

  if (!sections.length) {
    return (
      <section className="report-card report-section">
        <h2>Report details</h2>
        <p>No skill gaps, interview questions, preparation plan, or career suggestions were saved in this report.</p>
      </section>
    );
  }

  const current = sections[active];
  const hasTabs = sections.length > 1;

  return (
    <div className="report-card">
      {hasTabs && (
        <div className="report-tabs" role="tablist" aria-label="Report sections" onKeyDown={handleTabKey}>
          {sections.map(({ id, label, icon: Icon }, index) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-controls={`panel-${id}`}
              aria-selected={active === index}
              tabIndex={active === index ? 0 : -1}
              ref={(node) => { tabs.current[index] = node; }}
              onClick={() => setActive(index)}
            >
              <Icon size={16} aria-hidden="true" /> {label}
            </button>
          ))}
        </div>
      )}
      {hasTabs && sections.filter(({ id }) => id !== current.id).map(({ id }) => (
        <div key={id} id={`panel-${id}`} role="tabpanel" aria-labelledby={`tab-${id}`} hidden />
      ))}
      <section
        key={current.id}
        className="report-section"
        id={`panel-${current.id}`}
        role={hasTabs ? 'tabpanel' : undefined}
        aria-labelledby={hasTabs ? `tab-${current.id}` : undefined}
        tabIndex={hasTabs ? 0 : undefined}
      >
        <h2>{current.label}</h2>
        {current.content}
      </section>
    </div>
  );
}

export default function Interview({ interviewId, report, source, onReportChange }) {
  return (
    <div className="report-page">
      <Link className="report-back" to="/dashboard?view=analysis">
        <ArrowLeft size={16} aria-hidden="true" /> Back to analysis
      </Link>
      <header className="report-hero">
        <div className="report-heading">
          <div className="report-label"><ScanLine size={17} aria-hidden="true" /> Resume report</div>
          <h1>{report.title}</h1>
          <p>Review your resume match, skill gaps, and next steps for this role.</p>
          <ReportActions interviewId={interviewId} canPractice={report.categories.length > 0} />
        </div>
        <ScoreCard score={report.score} scoreSource={report.scoreSource} />
      </header>
      <ReportSections report={report} interviewId={interviewId} source={source} onReportChange={onReportChange} />
    </div>
  );
}
