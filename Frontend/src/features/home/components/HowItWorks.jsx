import { ClipboardCheck, FileUp, ScanLine } from 'lucide-react';
import { steps } from '../data/landingData';

const icons = { FileUp, ScanLine, ClipboardCheck };

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="how-it-works-section" aria-labelledby="steps-heading">
      <div className="container">
        <div className="section-header">
          <p className="section-label">How it works</p>
          <h2 id="steps-heading">From resume to interview.</h2>
        </div>
        <ol className="steps-grid">
          {steps.map(({ icon, title, description }, index) => {
            const Icon = icons[icon];
            return (
              <li key={title} className="step-card">
                <div className="step-marker"><span className="step-icon"><Icon size={20} aria-hidden="true" /></span>Step 0{index+1}</div>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
