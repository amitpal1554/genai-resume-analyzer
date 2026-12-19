import { Check, FileText, Minus } from 'lucide-react';
import { SampleControls } from './Hero';

export default function ResumePreview({ sample, change }) {
  return (
    <section id="about" className="feature-card role-preview" aria-label="Sample resume report">
      <header><FileText size={19} /> Sample report <SampleControls change={change} /></header>
      <div aria-live="polite">
        <h3>{sample.role}</h3>
        <p>{sample.score}% keyword match · {sample.found.length} of {sample.found.length + sample.missing.length} role keywords found</p>
        <div className="skill-strip">
          {sample.found.map(skill => <span key={skill}><Check size={14} />{skill}</span>)}
          {sample.missing.map(skill => <span key={skill} className="gap"><Minus size={14} />{skill} missing</span>)}
        </div>
      </div>
      <p>Only include a missing skill if you can show how you used it.</p>
    </section>
  );
}
