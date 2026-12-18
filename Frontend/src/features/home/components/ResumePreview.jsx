import { Link } from 'react-router-dom';
import { ArrowUpRight, FileText } from 'lucide-react';

const metrics = [
  { label: 'Skills', score: 85 },
  { label: 'Experience', score: 70 },
  { label: 'Projects', score: 75 },
];

export default function ResumePreview() {
  return (
    <section id="about" className="resume-preview-section container" aria-labelledby="preview-heading">
      <div className="preview-copy">
        <p className="section-label">About the analysis</p>
        <h2 id="preview-heading">See the fit. Find the gaps.</h2>
        <p>
          GenAI compares your resume with the job description you provide. See how your skills
          and experience line up, then focus your prep on the gaps that matter for that role.
        </p>
        <Link className="landing-text-link" to="/register">
          Analyze your resume <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>
      <div className="preview-stage">
        <article className="preview-card" aria-label="Sample resume report">
          <header className="preview-topbar">
            <span className="feature-icon"><FileText size={20} aria-hidden="true" /></span>
            <div><h3>Resume report</h3><p>Sample analysis</p></div>
          </header>
          <div className="preview-score">
            <div className="preview-score-ring" aria-hidden="true"><strong>82<small>%</small></strong></div>
            <div><h4>ATS match</h4><p>82% match for this example role</p></div>
          </div>
          <dl className="metric-bars">
            {metrics.map(({ label, score }) => (
              <div className="metric-row" key={label}>
                <dt>{label}</dt>
                <dd>
                  <span className="bar" aria-hidden="true"><i style={{ width: `${score}%` }} /></span>
                  <span>{score}%</span>
                </dd>
              </div>
            ))}
          </dl>
        </article>
      </div>
    </section>
  );
}
