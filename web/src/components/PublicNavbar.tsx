import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAuth } from '@/context/AuthContext';
import './PublicNavbar.css';

export function PublicNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  return (
    <header className="public-nav">
      <div className="container public-nav-inner">
        <BrandLogo variant="dark" to="/" />

        <nav className="public-nav-links" aria-label="Primary">
          <a href="#features" className="public-nav-link">
            Features
          </a>
          <a href="#benefits" className="public-nav-link">
            Benefits
          </a>
          <a href="#architecture" className="public-nav-link">
            Platform
          </a>
          <Link to="/dashboard" className="public-nav-link">
            Student Workspace
          </Link>
        </nav>

        <div className="public-nav-actions">
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn btn-primary">
              Open Dashboard <ArrowRight size={16} />
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">
                Log in
              </Link>
              <Link to="/signup" className="btn btn-primary">
                Get Started <ArrowRight size={16} />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="public-nav-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <div className={`public-mobile-drawer ${menuOpen ? 'open' : ''}`}>
        <a href="#features" className="public-nav-link" onClick={() => setMenuOpen(false)}>
          Features
        </a>
        <a href="#benefits" className="public-nav-link" onClick={() => setMenuOpen(false)}>
          Benefits
        </a>
        <a href="#architecture" className="public-nav-link" onClick={() => setMenuOpen(false)}>
          Platform
        </a>
        <Link to="/dashboard" className="public-nav-link" onClick={() => setMenuOpen(false)}>
          Student Workspace
        </Link>
        <div style={{ display: 'flex', gap: '10px', paddingTop: '8px' }}>
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="btn btn-primary"
              style={{ flex: 1 }}
              onClick={() => setMenuOpen(false)}
            >
              Open Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={() => setMenuOpen(false)}
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => setMenuOpen(false)}
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

