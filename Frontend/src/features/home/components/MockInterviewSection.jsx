import { Link } from 'react-router-dom';
import { useState } from 'react';
import { ArrowUpRight, ArrowRight, AudioLines, Video } from 'lucide-react';
import { practicePrompts } from '../data/landingData';

export default function MockInterviewSection() {
  const [index, setIndex] = useState(0);
  return (
    <section id="practice" className="feature-card public-practice" aria-labelledby="practice-heading">
      <header><Video size={19} /> Mock interview <span>Sample {index+1} / 5</span></header>
      <div className="practice-wave" aria-hidden="true">
        <AudioLines size={22} />
        {Array.from({length:48}, (_, i) => <i key={i} style={{height: 5 + Math.abs(Math.sin(i * .42) * Math.cos(i * 2.71)) * 30}} />)}
      </div>
      <h3 id="practice-heading" aria-live="polite">{practicePrompts[index]}</h3>
      <div className="practice-links">
        <button type="button" onClick={() => setIndex((index+1) % practicePrompts.length)}>Next question <ArrowRight size={16} /></button>
        <Link to="/register">Try video practice <ArrowUpRight size={16} /></Link>
      </div>
    </section>
  );
}
