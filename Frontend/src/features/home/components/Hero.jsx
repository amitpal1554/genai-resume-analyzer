import { ArrowDown, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export function SampleControls({ change }) {
  return <div className="sample-controls">
    <button type="button" aria-label="Previous sample role" onClick={() => change(-1)}><ChevronLeft size={17} /></button>
    <button type="button" aria-label="Next sample role" onClick={() => change(1)}><ChevronRight size={17} /></button>
  </div>;
}

export default function Hero({ children, sample, change }) {
  return (
    <section className="hero-section container" id="home" aria-labelledby="intro-heading">
      <div className="hero-copy">
        <div className="hero-intro">
          <p className="section-label"><Sparkles size={15} aria-hidden="true" /> Resume &amp; interview studio</p>
          <h1 id="intro-heading">Your next role <em>starts here.</em></h1>
          <p className="hero-description">
            Match your resume to a job, spot missing skills and rehearse your answers in English or Hindi.
          </p>
        </div>
        <div className="hero-sample">
          <div className="hero-sample-top" aria-live="polite">
            <span className="sample-dial" style={{ '--match': sample.score + '%' }}>{sample.score}%</span>
            <div><span>Sample keyword match</span><strong>{sample.role}</strong></div>
            <SampleControls change={change} />
          </div>
          <div className="hero-meter" aria-hidden="true"><span style={{width: sample.score + '%'}} /></div>
          <div className="sample-detail">
            <span>{sample.found.length} of {sample.found.length + sample.missing.length} skills matched</span>
            <Link to={{hash:'#about'}}>View report <ArrowDown size={14} /></Link>
          </div>
        </div>
      </div>
      {children}
    </section>
  );
}
