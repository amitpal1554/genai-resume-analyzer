import React from 'react';
import { stats } from '../data/landingData';

const Stats = () => (
  <section className="stats-section container" aria-label="Key statistics">
    {stats.map((stat) => (
      <div key={stat.label} className="landing-stat-card glass-card">
        <strong>{stat.value}</strong>
        <span>{stat.label}</span>
      </div>
    ))}
  </section>
);

export default Stats;
