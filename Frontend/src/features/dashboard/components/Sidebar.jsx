import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FilePlus2, History, LayoutGrid, LogOut, Mic, Sparkles } from 'lucide-react';
import { useAuth } from '../../auth/hooks/useAuth';
import '../styles/sidebar.scss';

export default function Sidebar({ view, pending }) {
  const navigate = useNavigate();
  const { hash } = useLocation();
  const reportsActive = view === 'report' || view === 'practice' || hash === '#dashboard-reports';
  const overviewActive = view === 'overview' && !reportsActive;
  const analysisActive = view === 'analysis';
  const { handleLogout } = useAuth();

  async function signOut() {
    await handleLogout();
    navigate('/login', { replace: true });
  }

  return (
    <aside className="dashboard-sidebar">
      <Link className="dash-brand" to="/dashboard">
        <span className="dash-brand-mark"><Sparkles size={20} aria-hidden="true" /></span>
        <span><strong>GenAI</strong><small>Resume Analyzer</small></span>
      </Link>
      <nav className="dash-nav" aria-label="Dashboard navigation">
        <Link className={`dash-nav-item${overviewActive ? ' dash-nav-item--active' : ''}`} to="/dashboard" aria-current={overviewActive ? 'page' : undefined}>
          <LayoutGrid size={17} aria-hidden="true" /> Overview
        </Link>
        <Link className={`dash-nav-item${analysisActive ? ' dash-nav-item--active' : ''}`} to="/dashboard?view=analysis" aria-current={analysisActive ? 'page' : undefined}>
          <FilePlus2 size={17} aria-hidden="true" /> New analysis
        </Link>
        <Link className={`dash-nav-item${reportsActive ? ' dash-nav-item--active' : ''}`} to="/dashboard#dashboard-reports" aria-current={reportsActive ? 'page' : undefined}>
          <History size={17} aria-hidden="true" /> Reports
        </Link>
        <Link className={`dash-nav-item${view === 'mock' ? ' dash-nav-item--active' : ''}`} to="/dashboard?view=mock" aria-current={view === 'mock' ? 'page' : undefined}>
          <Mic size={17} aria-hidden="true" /> AI interview
        </Link>
      </nav>
      <button className="dash-nav-item dash-signout" disabled={pending} onClick={signOut} type="button">
        <LogOut size={17} aria-hidden="true" /> <span>Sign out</span>
      </button>
    </aside>
  );
}
