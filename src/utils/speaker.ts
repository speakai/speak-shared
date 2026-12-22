import { SPEAKER_PALETTE } from '../design/tokens.js';

/** The name, or `Speaker N` when there is only a number. */
export function speakerDisplayName(
  speakerId: string | number | null | undefined,
  name?: string | null,
): string {
  const trimmed = name?.trim();
  if (trimmed && !/^\d+$/.test(trimmed)) return trimmed;
  const id = String(trimmed || (speakerId ?? '')).trim();
  if (!id) return 'Speaker';
  return /^\d+$/.test(id) ? `Speaker ${id}` : id;
}

/** The same id always gets the same hue (0-359), and neighbouring numbers stay far apart. */
export function speakerHue(speakerId: string | number | null | undefined): number {
  const id = String(speakerId ?? '').trim();
  const ordinal = /^\d+$/.test(id)
    ? Number(id)
    : id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return Math.round((ordinal * SPEAKER_PALETTE.hueStep) % 360);
}
