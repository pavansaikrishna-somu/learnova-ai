import { Link } from 'react-router-dom';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  to?: string;
  size?: 'sm' | 'md';
}

export function BrandLogo({ variant = 'dark', to = '/', size = 'md' }: BrandLogoProps) {
  const iconSize = size === 'sm' ? 30 : 34;
  const textColor = variant === 'light' ? '#FFFFFF' : '#0A1128';
  const subColor = variant === 'light' ? '#94A3B8' : '#64748B';

  return (
    <Link
      to={to}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
        textDecoration: 'none',
      }}
      aria-label="Learnova AI Home"
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="learnovaBrandGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
        <rect width="36" height="36" rx="10" fill="url(#learnovaBrandGrad)" />
        <path
          d="M11 23.5V12.5L18 9L25 12.5V23.5L18 27L11 23.5Z"
          stroke="white"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="18" r="3.1" fill="white" />
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.05 }}>
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: size === 'sm' ? '16px' : '18px',
            color: textColor,
            letterSpacing: '-0.03em',
          }}
        >
          Learnova <span style={{ color: '#3B82F6' }}>AI</span>
        </span>
        <span
          style={{
            fontSize: '10px',
            fontWeight: 600,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: subColor,
          }}
        >
          Smart Study OS
        </span>
      </div>
    </Link>
  );
}

