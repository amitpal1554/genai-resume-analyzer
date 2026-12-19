import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import Sidebar from './Sidebar';
import '../styles/layout.scss';

export default function DashboardLayout({ children, header, view = 'overview', reportsReady, pending }) {
  const { key, hash } = useLocation();
  const scrollArea = useRef(null);
  const positions = useRef(new Map());
  const navigation = useNavigationType();
  const reportsHash = view === 'overview' && hash === '#dashboard-reports';

  useLayoutEffect(() => {
    const container = scrollArea.current;
    const saved = positions.current;
    container.scrollTop = navigation === 'POP' ? saved.get(key) ?? 0 : 0;
    return () => {
      saved.set(key, container.scrollTop);
      if (saved.size > 40) saved.delete(saved.keys().next().value);
    };
  }, [key, navigation]);

  useLayoutEffect(() => {
    if (navigation === 'POP' && positions.current.has(key)) return;
    const container = scrollArea.current;
    const reports = reportsHash && container.querySelector('#dashboard-reports');
    if (reports) {
      reports.scrollIntoView({ block: 'start' });
    }
  }, [key, reportsHash, reportsReady, navigation]);

  return (
    <div className="dashboard-layout">
      <Sidebar view={view} pending={pending} />
      <div className="dashboard-main-area">
        {header}
        <main className="dashboard-scroll-area" id="dashboard-overview" ref={scrollArea}>{children}</main>
      </div>
    </div>
  );
}
