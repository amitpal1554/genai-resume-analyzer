import React from 'react';
import '../styles/score-breakdown.scss';

const ScoreBreakdown = ({ breakdown }) => {
  const categories = [
    { key: 'skills', label: 'Skills', color: 'var(--accent)' },
    { key: 'experience', label: 'Experience', color: 'var(--info)' },
    { key: 'education', label: 'Education', color: 'var(--success)' },
    { key: 'projects', label: 'Projects', color: 'var(--warning)' },
    { key: 'formatting', label: 'Formatting', color: 'var(--danger)' },
  ];

  return (
    <div className="score-breakdown">
      {categories.map((category) => (
        <div key={category.key} className="breakdown-row">
          <div className="breakdown-label">{category.label}</div>
          <div className="breakdown-bar">
            <div
              className="breakdown-progress"
              style={{
                width: `${breakdown[category.key]}%`,
                backgroundColor: category.color,
              }}
            />
          </div>
          <div className="breakdown-score">
            {breakdown[category.key]}/100
          </div>
        </div>
      ))}
    </div>
  );
};

export default ScoreBreakdown;
