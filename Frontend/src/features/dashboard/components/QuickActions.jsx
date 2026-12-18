import React from 'react';
import QuickActionCard from './QuickActionCard';
import { Upload, Zap, Mic, Briefcase } from 'lucide-react';
import '../styles/quick-actions.scss';

const QuickActions = () => {
  const actions = [
    {
      title: 'Analyze New Resume',
      description: 'Get AI-powered feedback',
      icon: Upload,
      path: '/interview',
    },
    {
      title: 'Skill Gap Analyzer',
      description: 'Find missing skills',
      icon: Zap,
      path: '/skill-gap',
    },
    {
      title: 'AI Mock Interview',
      description: 'Practice with AI',
      icon: Mic,
      path: '/interview',
    },
    {
      title: 'Browse Jobs',
      description: 'Find relevant jobs',
      icon: Briefcase,
      path: '/jobs',
    },
  ];

  return (
    <div className="quick-actions">
      <h2>Quick Actions</h2>
      <div className="quick-actions-grid">
        {actions.map((action, index) => (
          <QuickActionCard key={index} action={action} />
        ))}
      </div>
    </div>
  );
};

export default QuickActions;
