import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, Sparkles, X } from 'lucide-react';
import { ThemeToggle } from '../../../theme/ThemeProvider.jsx';
import '../styles/navbar.scss';

const navItems = [
  { label: 'Features', to: '/#features' },
  { label: 'How it works', to: '/#how-it-works' },
  { label: 'About', to: '/#about' },
];

export default function Navbar() {
  const { pathname, hash } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isRegister = pathname === '/register';

  return (
    <header className="landing-navbar">
      <nav className="landing-nav container" aria-label="Main navigation">
        <Link className="brand" to="/" onClick={() => setMobileMenuOpen(false)}>
          <span className="brand-mark"><Sparkles size={19} aria-hidden="true" /></span>
          <span className="brand-copy"><strong>GenAI</strong><small>Resume Analyzer</small></span>
        </Link>
        <div id="public-nav-links" className={`nav-links ${mobileMenuOpen ? 'open' : ''}`}>
          {navItems.map(({ label, to }) => (
            <Link
              key={to}
              to={to}
              aria-current={pathname + hash === to ? 'location' : undefined}
              onClick={() => setMobileMenuOpen(false)}
            >
              {label}
            </Link>
          ))}
          <Link className="mobile-account-link" to={isRegister ? '/login' : '/register'} onClick={() => setMobileMenuOpen(false)}>
            {isRegister ? 'Sign in' : 'Create account'}
          </Link>
        </div>
        <div className="nav-actions">
          <ThemeToggle />
          <Link className="landing-button header-link" to={isRegister ? '/login' : '/register'}>
            {isRegister ? 'Sign in' : 'Create account'}
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={mobileMenuOpen}
            aria-controls="public-nav-links"
          >
            {mobileMenuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
          </button>
        </div>
      </nav>
    </header>
  );
}
