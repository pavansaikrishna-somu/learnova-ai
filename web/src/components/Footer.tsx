import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';
import './Footer.css';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <BrandLogo variant="light" to="/" />
            <p style={{ marginTop: '14px', fontSize: '14px', color: '#94A3B8', maxWidth: '320px' }}>
              A modern AI-powered study workspace built to help students clarify doubts, synthesize notes, practice adaptively, and track mastery across Web and Android.
            </p>
          </div>

          <div>
            <div className="footer-col-title">Workspace</div>
            <div className="footer-links">
              <Link to="/dashboard">Student Dashboard</Link>
              <Link to="/doubt-solver">AI Doubt Solver</Link>
              <Link to="/smart-notes">Smart Notes Generator</Link>
              <Link to="/quiz-generator">AI Quiz Generator</Link>
              <Link to="/progress">Progress Tracker</Link>
            </div>
          </div>

          <div>
            <div className="footer-col-title">Account</div>
            <div className="footer-links">
              <Link to="/login">Sign In</Link>
              <Link to="/signup">Create Account</Link>
              <a href="#features">Platform Features</a>
              <a href="#benefits">Student Benefits</a>
            </div>
          </div>

          <div>
            <div className="footer-col-title">Roadmap</div>
            <div className="footer-links">
              <span>Phase 1: Web App (Active)</span>
              <span>Phase 2: Node + Express API</span>
              <span>Phase 3: MongoDB Persistence</span>
              <span>Phase 4: Expo Android App</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Learnova AI. Phase 1 Web Platform Preview.</span>
          <span>Built with React, TypeScript &amp; Vite</span>
        </div>
      </div>
    </footer>
  );
}

