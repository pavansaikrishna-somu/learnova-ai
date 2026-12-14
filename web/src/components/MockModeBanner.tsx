import { Server } from 'lucide-react';

interface MockModeBannerProps {
  featureName: string;
}

export function MockModeBanner({ featureName }: MockModeBannerProps) {
  return (
    <div className="mock-banner" role="status">
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Server size={16} color="#2563EB" style={{ flexShrink: 0 }} />
        <span>
          <strong>Express Backend Connected:</strong> {featureName} persists via authenticated REST APIs; AI explanations currently use the server’s deterministic simulator until an external LLM key is configured.
        </span>
      </div>
      <span className="badge badge-emerald" style={{ flexShrink: 0 }}>
        Live API
      </span>
    </div>
  );
}
