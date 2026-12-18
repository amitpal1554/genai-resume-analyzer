import { ArrowDown, FileText, Sparkles } from 'lucide-react';

export default function Hero({ children }) {
  return (
    <section className="hero-section container" id="home" aria-labelledby="intro-heading">
      <div className="hero-copy">
        <div className="hero-intro">
          <p className="section-label"><Sparkles size={15} aria-hidden="true" /> AI-powered career prep</p>
          <h1 id="intro-heading">Your next role <em>starts here.</em></h1>
          <p className="hero-description">
            See how your resume matches the job, find the skills to work on, and practice for your interview.
          </p>
        </div>
        <div className="hero-sample">
          <div className="hero-sample-top">
            <span className="hero-file"><FileText size={19} aria-hidden="true" /></span>
            <div>
              <strong>Resume analysis</strong>
              <span>Sample report</span>
            </div>
            <span className="hero-sample-score"><b>82%</b> ATS match</span>
          </div>
          <div className="hero-meter" aria-hidden="true"><span /></div>
        </div>
        <a className="hero-explore" href="#features"><ArrowDown size={15} aria-hidden="true" /> Explore the tools</a>
      </div>
      {children}
    </section>
  );
}
