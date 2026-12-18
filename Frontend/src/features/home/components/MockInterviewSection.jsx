import { Link } from 'react-router-dom';
import { ArrowUpRight, MessageSquareText } from 'lucide-react';

export default function MockInterviewSection() {
  return (
    <section className="mock-interview-section container" aria-labelledby="practice-heading">
      <div className="mock-interview-inner">
        <div className="mock-copy">
          <p className="section-label">Interview practice</p>
          <h2 id="practice-heading">Practice saying it out loud.</h2>
          <p>Answer technical and behavioral questions based on your target role, then get feedback on where to be more specific.</p>
          <Link className="landing-text-link" to="/register">
            Try interview practice <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <div className="mock-example">
          <div><MessageSquareText size={19} aria-hidden="true" /> Sample interview question</div>
          <p>Tell me about a project where you had to balance speed and quality. How did you make that trade-off?</p>
        </div>
      </div>
    </section>
  );
}
