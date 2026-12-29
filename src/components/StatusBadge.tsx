import type { WatchStatus } from '../types/movie';

interface StatusBadgeProps {
  status: WatchStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`status-badge status-badge--${status.toLowerCase()}`}>
      {status}
    </span>
  );
}