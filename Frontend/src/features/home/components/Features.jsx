import { CalendarDays, History } from 'lucide-react';
import ResumePreview from './ResumePreview';
import MockInterviewSection from './MockInterviewSection';

export default function Features({ sample, change }) {
  return (
    <section id="features" className="features-section container" aria-labelledby="features-heading">
      <div className="section-header">
        <p className="section-label">Inside your workspace</p>
        <h2 id="features-heading">See what to practice next.</h2>
      </div>
      <div className="feature-grid">
        <ResumePreview sample={sample} change={change} />
        <article className="feature-card">
          <div className="feature-icon"><CalendarDays size={21} /></div>
          <h3>Three-day practice plan</h3>
          <p>Turn a missing skill into a small project you can talk about.</p>
          <ol className="mini-plan">
            {['Map your experience', 'Practice ' + sample.missing[0], 'Rehearse your answer'].map((task, i) =>
              <li key={i}><span>0{i+1}</span>{task}</li>)}
          </ol>
        </article>
        <article className="feature-card">
          <div className="feature-icon"><History size={21} /></div>
          <h3>Interview history</h3>
          <p>Revisit your answers and feedback before the next round.</p>
          <div className="mini-history">
            <span>Sample session</span>
            <strong>{sample.role}</strong>
            <span>5 answers · Guided practice</span>
          </div>
        </article>
        <MockInterviewSection />
      </div>
    </section>
  );
}
