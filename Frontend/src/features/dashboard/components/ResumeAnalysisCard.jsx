import React from 'react';
import ScoreRing from './ScoreRing';
import ScoreBreakdown from './ScoreBreakdown';
import { FileText, Download } from 'lucide-react';
import '../styles/resume-analysis.scss';

const ResumeAnalysisCard = ({ data }) => {
  if (!data) return null;

  return (
    <div className="resume-analysis-card">
      <div className="card-header">
        <h2>Latest Resume Analysis</h2>
        <span className="status-badge">Completed</span>
      </div>

      <div className="resume-analysis-content">
        {/* Left Section - Resume Preview */}
        <div className="resume-preview">
          <div className="file-thumb">
            <div className="file-thumb-avatar" />
            <div className="file-thumb-lines">
              <span className="line w-70" />
              <span className="line w-40" />
              <span className="line w-90" />
              <span className="line w-60" />
              <span className="line w-80" />
              <span className="line w-50" />
              <span className="line w-90" />
              <span className="line w-30" />
            </div>
            <FileText size={16} className="file-thumb-icon" />
          </div>
          <div className="file-info">
            <p className="file-name">{data.name}</p>
            <p className="file-size">{data.size}</p>
          </div>
          <button className="view-resume-btn">
            <Download size={16} />
            View Resume
          </button>
        </div>

        {/* Center Section - Score Ring */}
        <div className="score-ring-section">
          <ScoreRing score={data.score} />
          <p className="score-status">{data.status}</p>
        </div>

        {/* Right Section - Score Breakdown */}
        <div className="score-breakdown-section">
          <h3>Score Breakdown</h3>
          <ScoreBreakdown breakdown={data.breakdown} />
        </div>
      </div>
    </div>
  );
};

export default ResumeAnalysisCard;
