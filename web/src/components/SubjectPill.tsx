import type { SubjectId } from '@shared/types';
import { SUBJECT_CATALOG } from '@shared/constants/subjects';

interface SubjectPillProps {
  subject: SubjectId;
  compact?: boolean;
}

export function SubjectPill({ subject, compact = false }: SubjectPillProps) {
  const info = SUBJECT_CATALOG[subject];
  return (
    <span
      className="badge"
      style={{
        backgroundColor: info.softBg,
        color: info.accentColor,
        padding: compact ? '3px 8px' : '4px 10px',
        fontSize: compact ? '11px' : '12px',
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          backgroundColor: info.accentColor,
        }}
      />
      {compact ? info.shortName : info.name}
    </span>
  );
}

