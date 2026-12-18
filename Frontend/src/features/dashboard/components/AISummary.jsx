import React from 'react';
import { CheckCircle, AlertCircle, Info } from 'lucide-react';
import '../styles/ai-summary.scss';

const AISummary = () => {
  const insights = [
    {
      type: 'success',
      icon: CheckCircle,
      text: 'Strong in JavaScript, React, Node.js and MongoDB',
    },
    {
      type: 'success',
      icon: CheckCircle,
      text: 'Good problem solving skills',
    },
    {
      type: 'success',
      icon: CheckCircle,
      text: 'Projects are well structured',
    },
    {
      type: 'warning',
      icon: AlertCircle,
      text: 'Add more quantifiable achievements',
    },
    {
      type: 'info',
      icon: Info,
      text: 'Include more industry keywords',
    },
  ];

  return (
    <div className="ai-summary-card">
      <h2>AI Summary</h2>
      <p className="summary-text">
        Your resume shows strong technical skills and good project experience.
      </p>

      <div className="insights-list">
        {insights.map((insight, index) => {
          const IconComponent = insight.icon;
          return (
            <div key={index} className={`insight-item insight-${insight.type}`}>
              <IconComponent size={18} />
              <span>{insight.text}</span>
            </div>
          );
        })}
      </div>

      <button className="view-report-btn">View Full Report</button>
    </div>
  );
};

export default AISummary;
