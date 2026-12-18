import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import '../styles/quick-action-card.scss';

const QuickActionCard = ({ action }) => {
  const navigate = useNavigate();
  const IconComponent = action.icon;

  return (
    <button
      className="quick-action-card"
      onClick={() => navigate(action.path)}
    >
      <div className="action-icon">
        <IconComponent size={28} />
      </div>
      <h3 className="action-title">{action.title}</h3>
      <p className="action-description">{action.description}</p>
      <ArrowRight className="action-arrow" size={18} />
    </button>
  );
};

export default QuickActionCard;
