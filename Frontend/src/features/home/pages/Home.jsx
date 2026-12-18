import { useLayoutEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Features from '../components/Features';
import HowItWorks from '../components/HowItWorks';
import ResumePreview from '../components/ResumePreview';
import MockInterviewSection from '../components/MockInterviewSection';
import Cta from '../components/Cta';
import Footer from '../components/Footer';
import '../styles/home.scss';

export default function Home() {
  const { hash, key } = useLocation();

  useLayoutEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }

    document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key]);

  return (
    <div className="landing-page">
      <Navbar />
      <main>
        <Hero><Outlet /></Hero>
        <Features />
        <HowItWorks />
        <ResumePreview />
        <MockInterviewSection />
        <Cta />
      </main>
      <Footer />
    </div>
  );
}
