import { useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpenCheck,
  FileText,
  Flame,
  Home,
  LayoutDashboard,
  LineChart,
  LogOut,
  Menu,
  MessageSquareQuote,
  Sparkles,
  UserCog,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAuth } from '@/context/AuthContext';
import './AppLayout.css';

interface AppLayoutProps {
  children: ReactNode;
}

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/doubt-solver', label: 'AI Doubt Solver', icon: MessageSquareQuote },
  { to: '/smart-notes', label: 'Smart Notes', icon: FileText },
  { to: '/quiz-generator', label: 'AI Quiz Generator', icon: BookOpenCheck },
  { to: '/progress', label: 'Progress Tracker', icon: LineChart },
  { to: '/profile', label: 'Student Profile', icon: UserCog },
];

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': {
    title: 'Student Dashboard',
    subtitle: 'Your daily study pulse, quick tools, and subject mastery',
  },
  '/doubt-solver': {
    title: 'AI Doubt Solver',
    subtitle: 'Ask conceptual questions or upload problem snapshots',
  },
  '/smart-notes': {
    title: 'Smart Notes Generator',
    subtitle: 'Transform raw study material into structured summaries & flashcards',
  },
  '/quiz-generator': {
    title: 'AI Quiz Generator',
    subtitle: 'Practice with adaptive quizzes and instant explanations',
  },
  '/progress': {
    title: 'Progress & Analytics',
    subtitle: 'Monitor weekly study hours, accuracy trends, and milestones',
  },
  '/profile': {
    title: 'Student Profile',
    subtitle: 'Manage your academic track, target exam, and daily study goal',
  },
};

export function AppLayout({ children }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, isDemoMode, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const pageMeta = PAGE_TITLES[location.pathname] ?? {
    title: 'Learnova AI',
    subtitle: 'Smart Study Workspace',
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      <aside className={`app-sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Workspace navigation">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 6px' }}>
          <BrandLogo variant="light" to="/dashboard" size="sm" />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="topbar-menu-btn"
            style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', borderColor: 'transparent' }}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Study Tools</div>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}

          <div className="sidebar-section-label" style={{ marginTop: '18px' }}>
            Platform
          </div>
          <Link to="/" className="sidebar-link" onClick={() => setSidebarOpen(false)}>
            <Home size={18} />
            <span>Landing Page</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <Link
            to="/profile"
            onClick={() => setSidebarOpen(false)}
            className="sidebar-user-card"
          >
            <div className="sidebar-avatar">{user?.avatarInitials ?? 'LN'}</div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  fontSize: '13.5px',
                  fontWeight: 600,
                  color: '#FFFFFF',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {user?.fullName ?? 'Student'}
              </div>
              <div
                style={{
                  fontSize: '11.5px',
                  color: '#94A3B8',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {user?.gradeOrProgram ?? 'STEM Track'}
              </div>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="btn btn-sm"
            style={{
              width: '100%',
              background: 'rgba(255,255,255,0.06)',
              color: '#CBD5E1',
              borderColor: 'rgba(255,255,255,0.1)',
            }}
          >
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="app-main-wrap">
        <header className="app-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="topbar-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={19} />
            </button>
            <div style={{ minWidth: 0 }}>
              <h1 style={{ fontSize: '18px', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {pageMeta.title}
              </h1>
              <p
                className="topbar-subtitle"
                style={{
                  fontSize: '12.5px',
                  color: 'var(--color-slate-500)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {pageMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="topbar-right">
            {isDemoMode && (
              <span className="badge badge-blue topbar-xp-pill">Demo Student</span>
            )}
            <span className="badge badge-amber" title="Active daily study streak">
              <Flame size={14} /> {user?.streakDays ?? 1}d streak
            </span>
            <span className="badge badge-violet topbar-xp-pill">
              <Sparkles size={13} /> {(user?.xpPoints ?? 0).toLocaleString()} XP
            </span>
          </div>
        </header>

        <main className="app-content">{children}</main>
      </div>
    </div>
  );
}
