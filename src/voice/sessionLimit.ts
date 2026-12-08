/**
 * Voice call length ceiling
 *
 * One rule for how long a voice call may run, so every service that starts or
 * times a call applies the same limit.
 */

/**
 * Absolute ceiling on any call, in minutes. Calls are never cut off for credits (they settle after the call),
 * so this is what bounds a call's cost when an agent has no usable max session length or a very large one.
 */
export const ABSOLUTE_MAX_SESSION_MINUTES = 60;

/**
 * Minutes a call may run: the agent's maxSessionLength, or ABSOLUTE_MAX_SESSION_MINUTES when it is missing,
 * zero, negative or not a number, and never more than ABSOLUTE_MAX_SESSION_MINUTES.
 */
export function resolveSessionLimitMinutes(maxSessionLength: unknown): number {
  if (typeof maxSessionLength !== "number" || !Number.isFinite(maxSessionLength) || maxSessionLength <= 0) {
    return ABSOLUTE_MAX_SESSION_MINUTES;
  }
  return Math.min(maxSessionLength, ABSOLUTE_MAX_SESSION_MINUTES);
}
