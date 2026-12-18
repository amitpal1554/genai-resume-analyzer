import { useEffect, useRef, useState } from 'react';
import { ArrowRight, FileText, Mic, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import ResumeUploader from '../components/ResumeUploader.jsx';
import { getInterviewReportById, getMockSessions, parseMockResume, saveMockSession } from '../services/interview.api.js';
import { aiErrorMessage, aiProvider, interviewFeedback, nextInterviewQuestion } from '../services/workspace-ai.js';
import '../style/mock-interview.scss';

const rounds = 5;
const warmup = [
  'Walk me through the project on your resume that best matches this role. What did you own?',
  'Describe a technical decision you made on that project. What trade-off did you consider?',
  'Tell me about a difficult problem you solved. How did you verify the solution?',
  'Describe a time you received feedback or disagreed with a teammate. What happened next?',
  'Which result from your resume best shows your fit for this role, and how did you measure it?',
];

function SessionReview({ session }) {
  const feedback = session.feedback?.nextStep ? session.feedback : null;
  return (
    <div className="report-card report-section mock-review">
      <h2>{feedback ? 'Interview feedback' : 'Practice recap'}</h2>
      {feedback && (
        <>
          {feedback.strengths.length > 0 && <div><h3>Strengths</h3><ul>{feedback.strengths.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}
          {feedback.improvements.length > 0 && <div><h3>What to improve</h3><ul>{feedback.improvements.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}
          <div><h3>Next practice step</h3><p>{feedback.nextStep}</p></div>
        </>
      )}
      <details className="report-question mock-transcript">
        <summary>Review your answers</summary>
        <ol>{session.turns.map(({ question, answer }, index) => <li key={index}><strong>{question}</strong><p>{answer}</p></li>)}</ol>
      </details>
    </div>
  );
}

export default function MockInterview({ reportId }) {
  const [source, setSource] = useState(null);
  const [role, setRole] = useState('');
  const [file, setFile] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const [sourceError, setSourceError] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [session, setSession] = useState(null);
  const [answer, setAnswer] = useState('');
  const [completed, setCompleted] = useState(null);
  const [history, setHistory] = useState([]);
  const [saveError, setSaveError] = useState('');
  const activeRequest = useRef(null);
  const uploader = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    if (reportId) {
      getInterviewReportById(reportId, { signal: controller.signal }).then(({ interviewReport }) => {
        if (controller.signal.aborted) return;
        if (!interviewReport?.resume?.trim()) throw new Error('This report has no saved resume text.');
        setSource(interviewReport);
        setRole((interviewReport.title || '').slice(0, 160));
      }).catch(() => {
        if (!controller.signal.aborted) setSourceError('The saved resume could not be opened. Open a new interview to upload a PDF.');
      });
    }
    getMockSessions(controller.signal).then(({ sessions }) => {
      if (!controller.signal.aborted) setHistory(sessions);
    }).catch(() => {});
    return () => {
      controller.abort();
      activeRequest.current?.abort();
    };
  }, [reportId]);

  async function request(label, task) {
    if (activeRequest.current) return;
    const controller = new AbortController();
    activeRequest.current = controller;
    setStatus(label);
    setError('');
    try {
      await task({ signal: controller.signal, onStatus: setStatus });
    } catch (error) {
      if (!controller.signal.aborted) setError(aiErrorMessage(error));
    } finally {
      if (!controller.signal.aborted) setStatus('');
      if (activeRequest.current === controller) activeRequest.current = null;
    }
  }

  function start(mode) {
    if (!role.trim()) {
      setError('Enter the role you want to practice for.');
      return;
    }
    if (mode === 'ai' && (!source && !file)) {
      setUploadError('Choose a resume PDF.');
      uploader.current?.focus();
      return;
    }
    request('Preparing interview…', async (options) => {
      const resumeSource = source || (file && mode === 'ai' ? await parseMockResume(file, options.signal) : {});
      const candidate = {
        resume: resumeSource.resume,
        jobDescription: resumeSource.jobDescription,
        selfDescription: resumeSource.selfDescription,
        role: role.trim(),
      };
      const question = mode === 'ai' ? await nextInterviewQuestion(candidate, [], options) : warmup[0];
      options.signal.throwIfAborted();
      setSession({ runId: crypto.randomUUID(), mode, candidate, question, turns: [] });
      setCompleted(null);
      setSaveError('');
    });
  }

  async function persist(result, signal) {
    setSaveError('');
    try {
      const { session: saved } = await saveMockSession(result, signal);
      if (!signal?.aborted) setHistory((previous) => [saved, ...previous.filter((item) => item.runId !== saved.runId)].slice(0, 10));
    } catch {
      if (!signal?.aborted) setSaveError('The session could not be saved. Your recap is still available here.');
    }
  }

  function submit(usePractice = false) {
    if (!answer.trim()) {
      setError('Enter your answer before continuing.');
      return;
    }
    request('Preparing the next step…', async (options) => {
      const turns = [...session.turns, { question: session.question, answer: answer.trim() }];
      const mode = usePractice ? 'practice' : session.mode;
      if (turns.length === rounds) {
        const feedback = mode === 'ai' ? await interviewFeedback(session.candidate.role, turns, options) : undefined;
        options.signal.throwIfAborted();
        const result = { runId: session.runId, role: session.candidate.role, mode, turns, feedback };
        setCompleted(result);
        setSession(null);
        setAnswer('');
        await persist(result, options.signal);
      } else {
        const question = mode === 'ai'
          ? await nextInterviewQuestion(session.candidate, turns, options)
          : warmup[turns.length];
        options.signal.throwIfAborted();
        setSession({ ...session, mode, turns, question });
        setAnswer('');
      }
    });
  }

  return (
    <div className="analysis-workspace analysis-workspace--embedded report-workspace">
      <div className="report-page">
        <header className="report-heading">
          <h1>AI Mock Interview</h1>
          <p>Practice five questions for your target role, with follow-ups based on your resume and answers.</p>
        </header>
        {!session && !completed && (
          <div className="report-card report-section mock-interview-form">
            <div className="analysis-field">
              <label htmlFor="mock-role">Target role</label>
              <input id="mock-role" value={role} maxLength={160} disabled={Boolean(status)} onChange={(event) => setRole(event.target.value)} placeholder="e.g. Frontend Engineer" />
            </div>
            {reportId ? (
              <p className="mock-source"><FileText size={17} aria-hidden="true" /> {source?.title || (sourceError ? 'Saved resume unavailable' : 'Loading saved resume…')}</p>
            ) : (
              <ResumeUploader file={file} onFileChange={setFile} error={uploadError} onError={setUploadError} buttonRef={uploader} disabled={Boolean(status)} />
            )}
            {sourceError && <p role="alert">{sourceError} <Link className="report-back" to="/dashboard?view=mock">Upload a resume</Link></p>}
            <div className="mock-actions">
              <button type="button" className="report-action report-action--primary" onClick={() => start('ai')} disabled={Boolean(status) || Boolean(reportId && !source)}>
                <Sparkles size={16} aria-hidden="true" /> Start AI interview
              </button>
              <button type="button" className="report-action" onClick={() => start('practice')} disabled={Boolean(status)}>Guided practice</button>
            </div>
            <p className="mock-note">AI runs with {aiProvider}. Guided practice uses a fixed question set and works without a model.</p>
          </div>
        )}
        {session && (
          <form className="report-card report-section mock-interview-form" onSubmit={(event) => { event.preventDefault(); submit(); }}>
            <div className="practice-question-header">
              <span>Question {session.turns.length + 1} of {rounds}</span>
              <span className="practice-category">{session.mode === 'ai' ? aiProvider : 'Guided practice'}</span>
            </div>
            <h2><Mic size={19} aria-hidden="true" /> {session.question}</h2>
            <div className="practice-answer">
              <label htmlFor="mock-answer">Your answer</label>
              <textarea id="mock-answer" value={answer} maxLength={1600} rows={5} readOnly={Boolean(status)} onChange={(event) => setAnswer(event.target.value)} placeholder="Describe what you did, why, and what happened." />
            </div>
            <div className="mock-actions">
              <button className="report-action report-action--primary" disabled={Boolean(status)} type="submit">
                {session.turns.length === rounds - 1 ? 'Finish interview' : 'Next question'} <ArrowRight size={16} aria-hidden="true" />
              </button>
              {error && session.mode === 'ai' && <button type="button" className="report-action" disabled={Boolean(status)} onClick={() => submit(true)}>Continue with guided practice</button>}
            </div>
          </form>
        )}
        {status && <p className="mock-status" role="status">{status}</p>}
        {error && <p className="mock-error" role="alert">{error}</p>}
        {completed && <SessionReview session={completed} />}
        {saveError && <p className="mock-error" role="alert">{saveError} <button className="report-action" disabled={Boolean(status)} onClick={() => request('Saving session…', ({ signal }) => persist(completed, signal))}>Retry save</button></p>}
        {completed && <button type="button" className="report-action mock-new" disabled={Boolean(status)} onClick={() => { setCompleted(null); setSaveError(''); }}>New session</button>}
        {!session && history.length > 0 && (
          <section className="report-card report-section mock-history">
            <h2>Recent sessions</h2>
            {history.map((item) => (
              <button key={item._id} type="button" className="report-action" disabled={Boolean(status)} onClick={() => { setCompleted(item); setSaveError(''); setError(''); }}>
                {item.role} · {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Saved session'} <ArrowRight size={15} aria-hidden="true" />
              </button>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
