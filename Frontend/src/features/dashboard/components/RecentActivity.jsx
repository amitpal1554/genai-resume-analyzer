import React from 'react';
import { FileText, Mic, Zap } from 'lucide-react';
import '../styles/recent-activity.scss';

const RecentActivity = ({ activities }) => {
  const getActivityIcon = (type) => {
    switch (type) {
      case 'resume':
        return FileText;
      case 'interview':
        return Mic;
      case 'skill':
        return Zap;
      default:
        return FileText;
    }
  };

  return (
    <div className="recent-activity-card">
      <div className="activity-header">
        <h2>Recent Activity</h2>
        <button className="view-all-btn">View All</button>
      </div>

      <div className="activity-list">
        {activities.map((activity) => {
          const IconComponent = getActivityIcon(activity.type);
          return (
            <div key={activity.id} className="activity-item">
              <div className="activity-icon">
                <IconComponent size={18} />
              </div>
              <div className="activity-content">
                <p className="activity-title">{activity.title}</p>
                <p className="activity-description">{activity.description}</p>
              </div>
              <p className="activity-date">{activity.date}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecentActivity;
