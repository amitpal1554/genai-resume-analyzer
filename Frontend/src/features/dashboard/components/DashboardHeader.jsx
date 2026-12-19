import { ChevronRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ThemeToggle } from '../../../theme/ThemeProvider.jsx';
import '../styles/header.scss';

export default function DashboardHeader({ name, view, pending }) {
  const labels = { overview: 'Overview', analysis: 'New analysis', report: 'Resume report', practice: 'Interview practice', mock: 'AI Mock Interview' };
  const initials = name?.split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase() || 'U';

  return (
    <header className="dashboard-header dash-topbar">
      <div className="dash-breadcrumb">
        Workspace <ChevronRight size={14} aria-hidden="true" />
        <strong>{labels[view] || labels.overview}</strong>
      </div>
      <div className="dash-header-actions">
        <ThemeToggle />
        <div className="dash-account">
          <span className="dash-avatar" aria-hidden="true">{pending ? '' : initials}</span>
          {name && <span className="dash-account-name">{name}</span>}
        </div>
      </div>
    </header>
  );
}

export function DashboardIntro({ name, showNewAnalysis }) {
  return (
    <div className="dash-intro">
      <div>
        <h1>Dashboard</h1>
        <p>{name ? `Welcome back, ${name}.` : 'Welcome back.'}</p>
      </div>
      {showNewAnalysis && (
        <Link className="dash-button" to="/dashboard?view=analysis">
          <Plus size={17} aria-hidden="true" /> New analysis
        </Link>
      )}
    </div>
  );
}
