import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Cta() {
  return (
    <section className="cta-section container" aria-labelledby="cta-heading">
      <div className="cta-box">
        <div>
          <h2 id="cta-heading">Have a role in mind?</h2>
          <p>See how your resume stacks up against the job description.</p>
        </div>
        <Link className="landing-button" to="/register">Create an account <ArrowRight size={18} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}
