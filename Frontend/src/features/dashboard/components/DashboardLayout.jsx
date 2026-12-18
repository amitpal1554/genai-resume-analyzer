import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import '../styles/layout.scss';

export default function DashboardLayout({ children, header, view = 'overview', reportsReady }) {
  const { key, hash } = useLocation();
  const scrollArea = useRef(null);
  const reportsHash = view === 'overview' && hash === '#dashboard-reports';

  useLayoutEffect(() => {
    const container = scrollArea.current;
    const reports = reportsHash && container.querySelector('#dashboard-reports');
    if (reports) {
      reports.scrollIntoView({ block: 'start' });
    } else {
      container.scrollTop = 0;
    }
  }, [key, reportsHash, reportsReady]);

  return (
    <div className="dashboard-layout">
      <Sidebar view={view} />
      <div className="dashboard-main-area">
        {header}
        <main className="dashboard-scroll-area" id="dashboard-overview" ref={scrollArea}>{children}</main>
      </div>
    </div>
  );
}
