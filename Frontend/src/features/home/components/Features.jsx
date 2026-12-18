import { History, Lightbulb, Mic, Sparkles, Target, TrendingUp } from 'lucide-react';
import { featureCards } from '../data/landingData';

const icons = { History, Lightbulb, Mic, Sparkles, Target, TrendingUp };

export default function Features() {
  return (
    <section id="features" className="features-section container" aria-labelledby="features-heading">
      <div className="section-header">
        <p className="section-label">The toolkit</p>
        <h2 id="features-heading">Give every application a stronger start.</h2>
      </div>
      <div className="feature-grid">
        {featureCards.map(({ icon, title, description }) => {
          const Icon = icons[icon];
          return (
            <article key={title} className="feature-card">
              <div className="feature-icon"><Icon size={21} aria-hidden="true" /></div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
