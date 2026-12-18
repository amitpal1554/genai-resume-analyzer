import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, Mic } from 'lucide-react';
import { dashboardReportPath } from '../workspace-links.js';

export default function InterviewPractice({ interviewId, report }) {
  const questions = report.categories.flatMap(({ label, questions }) =>
    questions.map((question) => ({ ...question, category: label }))
  );
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const questionHeading = useRef(null);
  const current = questions[index];
  const finished = questions.length > 0 && !current;
  const drafted = Object.values(answers).filter((answer) => answer.trim()).length;

  useEffect(() => {
    questionHeading.current?.focus({ preventScroll: index === 0 });
  }, [index]);

  return (
    <div className="report-page practice-page">
      <Link className="report-back" to={dashboardReportPath(interviewId)}>
        <ArrowLeft size={16} aria-hidden="true" /> Back to report
      </Link>
      <header className="report-heading">
        <h1>Interview practice</h1>
        <p>{report.title}</p>
      </header>
      <div className="practice-layout">
        <section className="report-card practice-card" aria-label="Practice session">
          {questions.length === 0 && <p>No interview questions were saved for this report.</p>}
          {finished && (
            <div className="practice-complete">
              <span className="report-icon"><CheckCircle2 size={23} aria-hidden="true" /></span>
              <h2 ref={questionHeading} tabIndex={-1}>Practice complete</h2>
              <p>You reached the end of this question set.</p>
              <button type="button" className="report-action" onClick={() => setIndex(0)}>Review questions</button>
            </div>
          )}
          {current && (
            <>
              <div className="practice-question-header">
                <span>Question {index + 1} of {questions.length}</span>
                <span className="practice-category">{current.category}</span>
              </div>
              <h2 tabIndex={-1} ref={questionHeading}>{current.prompt}</h2>
              <div className="practice-answer">
                <label htmlFor="practice-answer">Your answer</label>
                <textarea
                  id="practice-answer"
                  value={answers[index] ?? ''}
                  onChange={(event) => {
                    const value = event.target.value;
                    setAnswers((previous) => ({ ...previous, [index]: value }));
                  }}
                  rows={5}
                  placeholder="Draft an answer you can say in the interview."
                />
              </div>
              {(current.answer || current.intention) && (
                <details className="report-question practice-model" key={index}>
                  <summary><ChevronDown size={17} aria-hidden="true" /> {current.answer ? 'Show model answer' : 'Show question guidance'}</summary>
                  <div className="report-question__body">
                    {current.intention && <><h3>What this question assesses</h3><p>{current.intention}</p></>}
                    {current.answer && <><h3>Model answer</h3><p>{current.answer}</p></>}
                  </div>
                </details>
              )}
              <div className="practice-actions">
                <button type="button" className="report-action" disabled={index === 0} onClick={() => setIndex(index - 1)}>
                  <ArrowLeft size={16} aria-hidden="true" /> Previous
                </button>
                <button type="button" className="report-action report-action--primary" onClick={() => setIndex(index + 1)}>
                  {index + 1 === questions.length ? 'Finish practice' : 'Next question'} <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            </>
          )}
        </section>
        {questions.length > 0 && (
          <aside className="report-card practice-summary" aria-labelledby="practice-summary-heading">
            <span className="report-icon"><Mic size={21} aria-hidden="true" /></span>
            <h2 id="practice-summary-heading">Session progress</h2>
            <div className="practice-progress">
              <p id="practice-progress-label">{drafted} of {questions.length} answers drafted</p>
              <progress aria-labelledby="practice-progress-label" value={drafted} max={questions.length} />
            </div>
            <p>Draft your answer before opening the model answer. You can go back and revise it during this session.</p>
          </aside>
        )}
      </div>
    </div>
  );
}
