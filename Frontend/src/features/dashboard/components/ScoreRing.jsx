import React, { useEffect, useState } from 'react';
import '../styles/score-ring.scss';

const ScoreRing = ({ score = 78 }) => {
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    let current = 0;
    const interval = setInterval(() => {
      current += Math.ceil(score / 30);
      if (current >= score) {
        setDisplayScore(score);
        clearInterval(interval);
      } else {
        setDisplayScore(current);
      }
    }, 30);

    return () => clearInterval(interval);
  }, [score]);

  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayScore / 100) * circumference;

  return (
    <div className="score-ring-container">
      <svg viewBox="0 0 120 120" className="score-ring">
        <defs>
          <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: 'var(--accent)', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: 'var(--info)', stopOpacity: 1 }} />
          </linearGradient>
        </defs>
        {/* Background circle */}
        <circle
          cx="60"
          cy="60"
          r={radius}
          className="ring-bg"
        />
        {/* Score circle */}
        <circle
          cx="60"
          cy="60"
          r={radius}
          className="ring-progress"
          style={{ strokeDashoffset: offset }}
        />
      </svg>
      <div className="score-text">
        <span className="score-number">{displayScore}</span>
        <span className="score-max">/100</span>
      </div>
    </div>
  );
};

export default ScoreRing;
