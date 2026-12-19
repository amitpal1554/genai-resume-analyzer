import { useEffect, useRef, useState } from 'react';
import { ArrowRight, FileText, Mic, Sparkles, Video, Keyboard } from 'lucide-react';
import InterviewStudio, { Countdown } from '../components/InterviewStudio.jsx';
import { Link } from 'react-router-dom';
import ResumeUploader from '../components/ResumeUploader.jsx';
import { parseMockResume, saveMockSession } from '../services/interview.api.js';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { reportQuery, sessionsQuery } from '../services/queries';
import { aiErrorMessage, aiProvider, interviewFeedback, nextInterviewQuestion } from '../services/workspace-ai.js';
import '../style/mock-interview.scss';

const rounds = 5;
const english = [
  'Walk me through the project on your resume that best matches this role. What did you own?',
  'Describe a technical decision you made on that project. What trade-off did you consider?',
  'Tell me about a difficult problem you solved. How did you verify the solution?',
  'Describe a time you received feedback or disagreed with a teammate. What happened next?',
  'Which result from your resume best shows your fit for this role, and how did you measure it?',
];
const hindi = [
  'अपने किसी ऐसे प्रोजेक्ट के बारे में बताइए जो इस भूमिका से जुड़ा है। उसमें आपकी क्या जिम्मेदारी थी?',
  'उस प्रोजेक्ट में आपने कौन सा तकनीकी फैसला लिया और किन विकल्पों पर विचार किया?',
  'आपने कोई मुश्किल समस्या कैसे हल की? आपने कैसे जाँचा कि समाधान सही था?',
  'टीम के किसी साथी से असहमति होने पर आपने क्या किया और उसका क्या नतीजा निकला?',
  'आपकी कौन सी उपलब्धि इस भूमिका के लिए सबसे प्रासंगिक है? आपने उसका असर कैसे मापा?',
];

function practiceFeedback(turns, language) {
  const hi = language === 'hi-IN';
  const short = turns.findIndex(({ answer }) => answer.trim().split(/s+/).length < 20);
  const numbered = turns.filter(({ answer }) => /[0-9०-९]/.test(answer)).length;
  const strengths = [hi ? 'आपने पाँचों सवालों के जवाब दिए।' : 'You answered all five questions.'];
  const improvements = [];
  if (numbered) strengths.push(hi ? `${numbered} जवाबों में आपने आँकड़े शामिल किए।` : `You included numbers in ${numbered} of 5 answers.`);
  else improvements.push(hi ? 'जहाँ संभव हो, समय, लागत या परिणाम का उदाहरण दें।' : 'Where relevant, quantify a result using time, cost or another measure.');
  if (short >= 0) improvements.push(hi
    ? `जवाब ${short + 1} में 20 से कम शब्द हैं। अपनी भूमिका और परिणाम का एक उदाहरण दें।`
    : `Answer ${short + 1} has fewer than 20 words. Add an example of your contribution and its outcome.`);
  return { strengths, improvements, nextStep: hi
    ? 'एक जवाब चुनें और 90 सेकंड में स्थिति, काम, कार्रवाई और परिणाम बताने का अभ्यास करें।'
    : 'Repeat one answer in 90 seconds, covering the situation, task, action and result.' };
}

function SessionReview({ session }) {
  const feedback = session.feedback?.nextStep ? session.feedback : null;
  return (
    <div className="report-card report-section mock-review">
      <h2>{session.mode === 'ai' && feedback ? 'Interview feedback' : 'Practice recap'}</h2>
      {feedback && session.mode === 'practice' && <p className="mock-note">Basic transcript checks only. Technical accuracy was not evaluated.</p>}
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

function SessionPreview({ format, language, role, session, completed }) {
  const Icon = format === 'video' ? Video : format === 'voice' ? Mic : Keyboard;
  const count = session?.turns.length ?? 0;
  const label = { text: 'Text', voice: 'Voice', video: 'Video + voice' }[format];
  return (
    <section className="mock-preview" aria-label="Session details">
      <div className="mock-preview-label">
        {completed ? <FileText size={19} /> : <Icon size={19} />}
        {completed ? 'Session summary' : session ? 'In progress' : 'Session preview'}
      </div>
      <h2>{completed?.role || role.trim() || 'Your practice session'}</h2>
      <p>{completed ? (completed.mode === 'ai' ? 'AI interview' : 'Guided practice') :
        [label, language === 'hi-IN' ? 'Hindi' : 'English'].join(' · ')}</p>
      {session && <div className="mock-progress" aria-hidden="true">
        {Array.from({ length: rounds }, (_, i) => <span key={i} className={i <= count ? 'filled' : ''} />)}
      </div>}
      <dl>
        <div><dt>{session ? 'Answered' : 'Questions'}</dt><dd>{session ? count + ' / ' + rounds : completed?.turns.length ?? rounds}</dd></div>
        <div><dt>{completed ? 'Words spoken or typed' : 'Per answer'}</dt>
          <dd>{completed ? completed.turns.reduce((n, t) => n + t.answer.trim().split(/\s+/).length, 0) : '2 min'}</dd>
        </div>
      </dl>
    </section>
  );
}

export default function MockInterview({ reportId }) {
  const [format, setFormat] = useState('text');
  const [language, setLanguage] = useState('en-IN');
  const [listening, setListening] = useState(false);
  const warmup = language === 'hi-IN' ? hindi : english;
  const client = useQueryClient();
  const { data: savedReport, isError } = useQuery(reportQuery(reportId));
  const source = savedReport?.resume?.trim() ? savedReport : null;
  const [customRole, setRole] = useState(null);
  const role = customRole ?? source?.title?.slice(0, 160) ?? '';
  const [file, setFile] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const sourceError = !source && (isError || savedReport) ? 'The saved resume could not be opened.' : '';
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [session, setSession] = useState(null);
  const [answer, setAnswer] = useState('');
  const [completed, setCompleted] = useState(null);
  const { data: history = [] } = useQuery(sessionsQuery);
  const [expanded, setExpanded] = useState(false);
  const [saveError, setSaveError] = useState('');
  const activeRequest = useRef(null);
  const uploader = useRef(null);

  useEffect(() => () => activeRequest.current?.abort(), [reportId]);

  async function request(label, task) {
    if (activeRequest.current) return;
    const controller = new AbortController();
    activeRequest.current = controller;
    setStatus(label);
    setError('');
    try {
      await task({ signal: controller.signal, onStatus: setStatus, language });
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
      if (!signal?.aborted) {
        await client.cancelQueries({ queryKey: sessionsQuery.queryKey });
        client.setQueryData(sessionsQuery.queryKey, (previous = []) =>
          [saved, ...previous.filter(item => item.runId !== saved.runId)].slice(0, 10));
      }
    } catch {
      if (!signal?.aborted) setSaveError('The session could not be saved. Your recap is still available here.');
    }
  }

  function submit(usePractice = false) {
    if (listening) return;
    if (!answer.trim()) {
      setError('Enter your answer before continuing.');
      return;
    }
    request('Preparing the next step…', async (options) => {
      const turns = [...session.turns, { question: session.question, answer: answer.trim() }];
      const mode = usePractice ? 'practice' : session.mode;
      if (turns.length === rounds) {
        const feedback = mode === 'ai' ? await interviewFeedback(session.candidate.role, turns, options) : practiceFeedback(turns, language);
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
      <div className="report-page mock-layout">
        <header className="report-heading">
          <h1>AI Mock Interview</h1>
          <p>Choose guided practice or get AI follow-ups based on your resume and answers.</p>
        </header>
        <div className="mock-main">
        {!session && !completed && (
          <div className="report-card report-section mock-interview-form">
            <fieldset className="studio-options" disabled={Boolean(status)}>
              <legend>Interview mode</legend>
              <div>{[['text', Keyboard, 'Text'], ['voice', Mic, 'Voice'], ['video', Video, 'Video + voice']].map(([id, Icon, label]) => (
                <button key={id} type="button" aria-pressed={format === id} onClick={() => setFormat(id)}>
                  <Icon size={19} />{label}
                </button>
              ))}</div>
            </fieldset>
            <div className="mock-settings">
            <div className="analysis-field">
              <label htmlFor="mock-role">Target role</label>
              <input id="mock-role" value={role} maxLength={160} disabled={Boolean(status)} onChange={(event) => setRole(event.target.value)} placeholder="e.g. Frontend Engineer" />
            </div>
            <div className="analysis-field">
              <label htmlFor="interview-language">Interview language</label>
              <select id="interview-language" value={language} disabled={Boolean(status)} onChange={e => setLanguage(e.target.value)}>
                <option value="en-IN">English</option>
                <option value="hi-IN">हिन्दी (Hindi)</option>
              </select>
            </div>
            </div>
            {format !== 'text' && <p className="mock-note">
              {format === 'video' && 'Camera preview stays on your device. '}
              Your browser may send audio to its speech service. Only text answers are saved with your session.
            </p>}
            {reportId ? (
              <p className="mock-source"><FileText size={17} aria-hidden="true" /> {source?.title || (sourceError ? 'Saved resume unavailable' : 'Saved resume')}</p>
            ) : (
              <ResumeUploader file={file} onFileChange={setFile} error={uploadError} onError={setUploadError} buttonRef={uploader} disabled={Boolean(status)} />
            )}
            {sourceError && <p role="alert">{sourceError} <Link className="report-back" to="/dashboard?view=mock">Upload a resume</Link></p>}
            <div className="mock-actions">
              <button type="button" className="report-action report-action--primary" onClick={() => start('practice')} disabled={Boolean(status)}>Free guided practice</button>
              <button type="button" className="report-action" onClick={() => start('ai')} disabled={Boolean(status) || Boolean(reportId && !source)}>
                <Sparkles size={16} aria-hidden="true" /> Start AI interview
              </button>
            </div>
            <p className="mock-note">Guided practice needs no resume or Gemini quota. AI interviews send resume excerpts, role details and answers to Google Gemini and use API quota.</p>
          </div>
        )}
        {session && (
          <form className="report-card report-section mock-interview-form" onSubmit={(event) => { event.preventDefault(); submit(); }}>
            <div className="practice-question-header">
              <span>Question {session.turns.length + 1} of {rounds}</span>
              <Countdown key={session.turns.length} paused={Boolean(status)} />
              <span className="practice-category">{session.mode === 'ai' ? aiProvider : 'Guided practice'}</span>
            </div>
            <h2><Mic size={19} aria-hidden="true" /> {session.question}</h2>
            {format !== 'text' && <InterviewStudio video={format === 'video'} language={language}
              question={session.question} answer={answer} setAnswer={setAnswer} listening={listening}
              setListening={setListening} busy={Boolean(status)} />}
            <div className="practice-answer">
              <label htmlFor="mock-answer">{format === 'text' ? 'Your answer' : 'Live transcript'} · {answer.length}/1600</label>
              <textarea id="mock-answer" lang={language} value={answer} maxLength={1600} rows={5} readOnly={Boolean(status) || listening} onChange={(event) => setAnswer(event.target.value)} placeholder="Describe what you did, why, and what happened." />
            </div>
            <div className="mock-actions">
              <button className="report-action report-action--primary" disabled={Boolean(status) || listening} type="submit">
                {session.turns.length === rounds - 1 ? 'Finish interview' : 'Next question'} <ArrowRight size={16} aria-hidden="true" />
              </button>
              {error && session.mode === 'ai' && <button type="button" className="report-action" disabled={Boolean(status)} onClick={() => submit(true)}>Continue with guided practice</button>}
              <button type="button" className="report-action" onClick={() => {
                activeRequest.current?.abort();
                activeRequest.current = null;
                setStatus('');
                setError('');
                setListening(false);
                setAnswer('');
                setSession(null);
              }}>End without saving</button>
            </div>
          </form>
        )}
        {status && <p className="mock-status" role="status">{status}</p>}
        {error && <p className="mock-error" role="alert">{error}</p>}
        {completed && <SessionReview session={completed} />}
        {saveError && <p className="mock-error" role="alert">{saveError} <button className="report-action" disabled={Boolean(status)} onClick={() => request('Saving session…', ({ signal }) => persist(completed, signal))}>Retry save</button></p>}
        {completed && <button type="button" className="report-action mock-new" disabled={Boolean(status)} onClick={() => { setCompleted(null); setSaveError(''); }}>New session</button>}
        </div>
        <aside className="mock-sidebar">
          <SessionPreview format={format} language={language} role={role} session={session} completed={completed} />
          {(session || !history.length) && (
            <section className="report-card mock-coach">
              <h2><Sparkles size={18} /> Practice tip</h2>
              <p>{format === 'video' ? 'Keep your camera at eye level. Look into the lens as you explain the result of your work.'
                : format === 'voice' ? 'Pause briefly before answering. Stop the mic to check your transcript before moving on.'
                : 'Pick one project. Describe the problem, the decision you made and what changed as a result.'}</p>
            </section>
          )}
        {!session && history.length > 0 && (
          <section className="report-card report-section mock-history">
            <h2>Recent sessions</h2>
            {history.slice(0, expanded ? history.length : 3).map((item) => (
              <button key={item._id} type="button" className="mock-history-row" disabled={Boolean(status)} onClick={() => { setCompleted(item); setSaveError(''); setError(''); }}>
                <span><strong>{item.role}</strong><small>{item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-GB', {day:'numeric',month:'short',year:'numeric'}) : 'Saved session'}</small></span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            ))}
            {history.length > 3 && <button type="button" className="mock-expand" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? 'Show less' : 'View all sessions'}</button>}
          </section>
        )}
        </aside>
      </div>
    </div>
  );
}
