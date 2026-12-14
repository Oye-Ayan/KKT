const CODE_ALIASES: ReadonlyMap<string, string> = new Map([
  ['OSLeft', 'MetaLeft'],
  ['OSRight', 'MetaRight'],
  ['NumpadComma', 'NumpadDecimal'],
]);

export interface ModifierFlags {
  readonly ctrl: boolean;
  readonly alt: boolean;
  readonly shift: boolean;
  readonly meta: boolean;
}

export type KeyPhysicalLocation = 'Standard' | 'Left' | 'Right' | 'Numpad';

/**
 * Normalizes cross-browser KeyboardEvent.code differences (e.g., Firefox OSLeft -> MetaLeft).
 */
export function normalizeKeyCode(rawCode: string): string {
  const trimmed = rawCode.trim();
  if (!trimmed) return 'Unidentified';
  return CODE_ALIASES.get(trimmed) ?? trimmed;
}

/**
 * Formats a concise human-readable key label for readouts and activity traces.
 */
export function formatDisplayKey(rawKey: string, normalizedCode: string): string {
  if (rawKey === ' ' || normalizedCode === 'Space') return 'Space';
  if (rawKey === 'Escape') return 'Esc';
  if (rawKey === 'ArrowUp') return 'Arrow ↑';
  if (rawKey === 'ArrowDown') return 'Arrow ↓';
  if (rawKey === 'ArrowLeft') return 'Arrow ←';
  if (rawKey === 'ArrowRight') return 'Arrow →';
  if (rawKey === 'Unidentified' || !rawKey) {
    return normalizedCode.replace(/^(Key|Digit)/, '');
  }
  if (rawKey.length === 1) {
    return rawKey.toUpperCase();
  }
  if (rawKey.length > 14) {
    return normalizedCode.replace(/^(Key|Digit)/, '');
  }
  return rawKey;
}

export function formatLocation(location: number): KeyPhysicalLocation {
  switch (location) {
    case 1:
      return 'Left';
    case 2:
      return 'Right';
    case 3:
      return 'Numpad';
    default:
      return 'Standard';
  }
}

export function formatModifiers(mods: ModifierFlags): string {
  const active: string[] = [];
  if (mods.ctrl) active.push('Ctrl');
  if (mods.alt) active.push('Alt');
  if (mods.shift) active.push('Shift');
  if (mods.meta) active.push('Meta');
  return active.length > 0 ? active.join(' + ') : 'None';
}
