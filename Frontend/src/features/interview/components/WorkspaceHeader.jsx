import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { ThemeToggle } from '../../../theme/ThemeProvider.jsx';
import '../style/workspace-header.scss';

export default function WorkspaceHeader({ analysis = false }) {
  return (
    <header className={analysis ? 'workspace-header workspace-header--analysis' : 'workspace-header'}>
      <Link to="/dashboard">
        {analysis ? (
          <>
            <span className="workspace-brand-mark"><Sparkles size={19} aria-hidden="true" /></span>
            <span className="workspace-brand-copy"><strong>GenAI</strong><small>Resume Analyzer</small></span>
          </>
        ) : 'GenAI Resume Analyzer'}
      </Link>
      <ThemeToggle />
    </header>
  );
}
