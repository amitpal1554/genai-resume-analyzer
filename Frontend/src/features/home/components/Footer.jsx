import { ArrowUp, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="landing-footer">
      <div className="container footer-inner">
        <Link className="brand" to="/">
          <span className="brand-mark"><Sparkles size={19} aria-hidden="true" /></span>
          <span className="brand-copy"><strong>GenAI</strong><small>Resume Analyzer</small></span>
        </Link>
        <nav className="footer-links" aria-label="Footer navigation">
          <Link to="#about">Sample report</Link>
          <Link to="#practice">Interview</Link>
          <Link to="#how-it-works">How it works</Link>
          <Link to="/login">Sign in</Link>
        </nav>
        <Link className="footer-top" to="#home">Back to top <ArrowUp size={16} aria-hidden="true" /></Link>
      </div>
      <div className="container footer-bottom">&copy; 2026 GenAI Resume Analyzer</div>
    </footer>
  );
}
