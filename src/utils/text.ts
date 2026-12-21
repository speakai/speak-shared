/** Escape text for HTML element content and quoted attribute values. */
export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/'/g, '&#39;');
}

/** Seconds as `MM:SS` or `H:MM:SS` (`M:SS` with `padMinutes: false`). Negative and NaN input read as 0. */
export function formatClock(totalSeconds: number, options: { padMinutes?: boolean } = {}): string {
  const padMinutes = options.padMinutes ?? true;
  const safe = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0;
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const ss = String(seconds).padStart(2, '0');
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, '0')}:${ss}`;
  return `${padMinutes ? String(minutes).padStart(2, '0') : minutes}:${ss}`;
}
