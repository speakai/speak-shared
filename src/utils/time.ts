/** `H:MM:SS`, `MM:SS` or plain seconds, with or without decimals; 0 when malformed. */
export function parseTranscriptTime(timeStr: string): number {
  if (!timeStr) return 0;

  if (!timeStr.includes(':')) {
    const numeric = parseFloat(timeStr);
    return Number.isFinite(numeric) ? numeric : 0;
  }

  const parts = timeStr.split(':').map((part) => (part.trim() === '' ? NaN : Number(part)));
  if (!parts.every(Number.isFinite)) return 0;
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return 0;
}

/** 0 for anything that is not a time. */
export function toSeconds(value: string | number | null | undefined): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  return value ? parseTranscriptTime(value) : 0;
}

/** Always shows the hour: `0:01:05`. */
export function formatTranscriptTime(seconds: number | string): string {
  const totalSeconds = typeof seconds === 'string' ? parseFloat(seconds) : seconds;
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '0:00:00';

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);

  return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/** `MM:SS`, with the hour only when there is one: `01:05`, `1:02:05`. */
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

/** Always the full form with milliseconds: `00:01:05.250`. */
export function formatTimecode(seconds: number | null | undefined): string {
  if (seconds == null || !Number.isFinite(seconds) || seconds < 0) return '00:00:00.000';
  const ms = Math.round(seconds * 1000);
  const pad = (value: number, length = 2) => String(Math.floor(value)).padStart(length, '0');
  return `${pad(ms / 3600000)}:${pad((ms % 3600000) / 60000)}:${pad((ms % 60000) / 1000)}.${pad(ms % 1000, 3)}`;
}
