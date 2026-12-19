import { useSearchParams } from 'react-router-dom';
import DashboardLayout from './DashboardLayout';
import DashboardHeader from './DashboardHeader';
import '../styles/preview.scss';

export function PanelPreview({ compact = false }) {
  return (
    <div className={compact ? 'dash-preview compact' : 'dash-preview'} role="status" aria-label="Opening workspace" aria-busy="true">
      <div aria-hidden="true"><i /><i /><i /></div>
      {!compact && <div aria-hidden="true"><i /><i /><i /></div>}
    </div>
  );
}

export default function WorkspacePreview() {
  const [params] = useSearchParams();
  const view = params.get('view') || 'overview';
  return (
    <DashboardLayout view={view} header={<DashboardHeader view={view} pending />} pending>
      <div className="workspace-preview">
        <div className="preview-title" />
        <PanelPreview />
      </div>
    </DashboardLayout>
  );
}
