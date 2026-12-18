import React from 'react';
import SkillGapCard from './SkillGapCard';
import { ArrowRight } from 'lucide-react';
import '../styles/skill-gap.scss';

const SkillGapSection = ({ skills }) => {
  return (
    <div className="skill-gap-section">
      <div className="section-header">
        <div>
          <h2>Top Skill Gaps</h2>
          <p className="section-subtitle">Based on Full Stack Developer role</p>
        </div>
        <button className="view-analysis-btn">
          View Full Analysis
          <ArrowRight size={16} />
        </button>
      </div>

      <div className="skill-gap-grid">
        {skills.map((skill, index) => (
          <SkillGapCard key={index} skill={skill} />
        ))}
      </div>
    </div>
  );
};

export default SkillGapSection;
