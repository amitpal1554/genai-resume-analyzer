import { useLayoutEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Features from '../components/Features';
import HowItWorks from '../components/HowItWorks';
import Cta from '../components/Cta';
import Footer from '../components/Footer';
import '../styles/home.scss';
import { samples } from '../data/landingData';

export default function Home() {
  const { hash, key } = useLocation();
  const [index, setIndex] = useState(0);
  const sample = samples[index];
  const change = offset => setIndex(i => (i + offset + samples.length) % samples.length);

  useLayoutEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }

    document.getElementById(hash.slice(1))?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }, [hash, key]);

  return (
    <div className="landing-page">
      <Navbar />
      <main>
        <Hero sample={sample} change={change}><Outlet /></Hero>
        <Features sample={sample} change={change} />
        <HowItWorks />
        <Cta />
      </main>
      <Footer />
    </div>
  );
}
