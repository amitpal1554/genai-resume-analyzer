import React from 'react';
import {
  FileText,
  Activity,
  CheckCircle,
  Mic,
} from 'lucide-react';
import '../styles/stat-card.scss';

const StatCard = ({ icon, label, value, subtitle, color }) => {
  const iconMap = {
    'file-text': FileText,
    activity: Activity,
    'check-circle': CheckCircle,
    mic: Mic,
  };

  const IconComponent = iconMap[icon];

  return (
    <div className={`stat-card stat-card-${color}`}>
      <div className="stat-icon">
        <IconComponent size={24} />
      </div>
      <div className="stat-content">
        <p className="stat-label">{label}</p>
        <p className="stat-value">{value}</p>
        <p className="stat-subtitle">{subtitle}</p>
      </div>
      <div className="stat-chart">
        <svg viewBox="0 0 100 40" preserveAspectRatio="none">
          <polyline
            points="0,30 20,25 40,28 60,15 80,20 100,10"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    </div>
  );
};

export default StatCard;
