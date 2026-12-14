import type { ClockPort } from '../../application/ports';

export function createBrowserClockAdapter(): ClockPort {
  return {
    nowMs: () => (typeof performance !== 'undefined' ? performance.now() : Date.now()),
    nowIso: () => new Date().toISOString(),
  };
}
