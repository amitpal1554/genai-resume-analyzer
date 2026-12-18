import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import '../styles/ai-suggestion.scss';

const AISuggestion = () => {
  return (
    <div className="ai-suggestion-banner">
      <div className="suggestion-content">
        <Sparkles size={24} className="suggestion-icon" />
        <p className="suggestion-text">
          Great progress! Focus on highlighting more achievements and adding
          relevant keywords to boost your score.
        </p>
      </div>
      <button className="suggestion-btn">
        View Suggestions
        <ArrowRight size={18} />
      </button>
    </div>
  );
};

export default AISuggestion;
