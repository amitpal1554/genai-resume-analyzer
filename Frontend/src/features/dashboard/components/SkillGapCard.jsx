import React from 'react';
import '../styles/skill-gap-card.scss';

const SkillGapCard = ({ skill }) => {
  const priorityClass = skill.priority.toLowerCase().replace(' ', '-');
  const initials = skill.skill.replace(/[^A-Za-z0-9]/g, '').slice(0, 2);

  return (
    <div className="skill-gap-card">
      <div className="skill-header">
        <span className={`skill-badge badge-${priorityClass}`}>{initials}</span>
        <span className={`priority-badge priority-${priorityClass}`}>
          {skill.priority} Priority
        </span>
      </div>
      <h3 className="skill-name">{skill.skill}</h3>
      <div className="skill-match">
        <div className="match-bar">
          <div
            className="match-fill"
            style={{ width: `${skill.match}%` }}
          />
        </div>
        <p className="match-text">{skill.match}% Match</p>
      </div>
    </div>
  );
};

export default SkillGapCard;
