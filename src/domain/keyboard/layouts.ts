import type { KeySpec, KeyboardLayoutId, KeyboardLayoutSpec, OsLegendMode } from './types';

interface RowKeySeed {
  readonly code: string;
  readonly label: string;
  readonly macLabel?: string;
  readonly subLabel?: string;
  readonly colSpan?: number;
  readonly rowSpan?: number;
  readonly gapBefore?: number;
  readonly align?: 'center' | 'left' | 'right';
  readonly kind?: KeySpec['kind'];
  readonly homing?: boolean;
}

/**
 * Helper that lays out sequential keys in a single grid row with exact 0.25u precision.
 * Guarantees mathematical column alignment and eliminates overlap bugs.
 */
function buildRow(rowStart: number, seeds: readonly RowKeySeed[], initialCol = 1): KeySpec[] {
  let cursor = initialCol;
  return seeds.map((seed) => {
    if (seed.gapBefore) {
      cursor += seed.gapBefore;
    }
    const colSpan = seed.colSpan ?? 4;
    const spec: KeySpec = {
      code: seed.code,
      label: seed.label,
      macLabel: seed.macLabel,
      subLabel: seed.subLabel,
      colSpan,
      colStart: cursor,
      rowStart,
      rowSpan: seed.rowSpan,
      align: seed.align,
      kind: seed.kind,
      homing: seed.homing,
    };
    cursor += colSpan;
    return spec;
  });
}

// --- Shared 15u (60-column) ANSI Main Deck Rows ---

const FUNCTION_ROW: readonly KeySpec[] = buildRow(1, [
  { code: 'Escape', label: 'Esc', kind: 'accent', align: 'left' },
  { code: 'F1', label: 'F1', kind: 'function', gapBefore: 4 },
  { code: 'F2', label: 'F2', kind: 'function' },
  { code: 'F3', label: 'F3', kind: 'function' },
  { code: 'F4', label: 'F4', kind: 'function' },
  { code: 'F5', label: 'F5', kind: 'function', gapBefore: 2 },
  { code: 'F6', label: 'F6', kind: 'function' },
  { code: 'F7', label: 'F7', kind: 'function' },
  { code: 'F8', label: 'F8', kind: 'function' },
  { code: 'F9', label: 'F9', kind: 'function', gapBefore: 2 },
  { code: 'F10', label: 'F10', kind: 'function' },
  { code: 'F11', label: 'F11', kind: 'function' },
  { code: 'F12', label: 'F12', kind: 'function' },
]);

function buildAlphaRows(startRow: number, includeEscInNumberRow = false): KeySpec[] {
  const numberRow = buildRow(startRow, [
    includeEscInNumberRow
      ? { code: 'Escape', label: 'Esc', subLabel: '~', kind: 'accent', align: 'left' }
      : { code: 'Backquote', label: '`', subLabel: '~' },
    { code: 'Digit1', label: '1', subLabel: '!' },
    { code: 'Digit2', label: '2', subLabel: '@' },
    { code: 'Digit3', label: '3', subLabel: '#' },
    { code: 'Digit4', label: '4', subLabel: '$' },
    { code: 'Digit5', label: '5', subLabel: '%' },
    { code: 'Digit6', label: '6', subLabel: '^' },
    { code: 'Digit7', label: '7', subLabel: '&' },
    { code: 'Digit8', label: '8', subLabel: '*' },
    { code: 'Digit9', label: '9', subLabel: '(' },
    { code: 'Digit0', label: '0', subLabel: ')' },
    { code: 'Minus', label: '-', subLabel: '_' },
    { code: 'Equal', label: '=', subLabel: '+' },
    { code: 'Backspace', label: 'Backspace', macLabel: 'Delete', colSpan: 8, align: 'right', kind: 'modifier' },
  ]);

  const qwertyRow = buildRow(startRow + 1, [
    { code: 'Tab', label: 'Tab', colSpan: 6, align: 'left', kind: 'modifier' },
    { code: 'KeyQ', label: 'Q' },
    { code: 'KeyW', label: 'W' },
    { code: 'KeyE', label: 'E' },
    { code: 'KeyR', label: 'R' },
    { code: 'KeyT', label: 'T' },
    { code: 'KeyY', label: 'Y' },
    { code: 'KeyU', label: 'U' },
    { code: 'KeyI', label: 'I' },
    { code: 'KeyO', label: 'O' },
    { code: 'KeyP', label: 'P' },
    { code: 'BracketLeft', label: '[', subLabel: '{' },
    { code: 'BracketRight', label: ']', subLabel: '}' },
    { code: 'Backslash', label: '\\', subLabel: '|', colSpan: 6, kind: 'modifier' },
  ]);

  const homeRow = buildRow(startRow + 2, [
    { code: 'CapsLock', label: 'Caps Lock', macLabel: 'Caps', colSpan: 7, align: 'left', kind: 'modifier' },
    { code: 'KeyA', label: 'A' },
    { code: 'KeyS', label: 'S' },
    { code: 'KeyD', label: 'D' },
    { code: 'KeyF', label: 'F', homing: true },
    { code: 'KeyG', label: 'G' },
    { code: 'KeyH', label: 'H' },
    { code: 'KeyJ', label: 'J', homing: true },
    { code: 'KeyK', label: 'K' },
    { code: 'KeyL', label: 'L' },
    { code: 'Semicolon', label: ';', subLabel: ':' },
    { code: 'Quote', label: "'", subLabel: '"' },
    { code: 'Enter', label: 'Enter', macLabel: 'Return', colSpan: 9, align: 'right', kind: 'modifier' },
  ]);

  const bottomRow = buildRow(startRow + 3, [
    { code: 'ShiftLeft', label: 'Shift', colSpan: 9, align: 'left', kind: 'modifier' },
    { code: 'KeyZ', label: 'Z' },
    { code: 'KeyX', label: 'X' },
    { code: 'KeyC', label: 'C' },
    { code: 'KeyV', label: 'V' },
    { code: 'KeyB', label: 'B' },
    { code: 'KeyN', label: 'N' },
    { code: 'KeyM', label: 'M' },
    { code: 'Comma', label: ',', subLabel: '<' },
    { code: 'Period', label: '.', subLabel: '>' },
    { code: 'Slash', label: '/', subLabel: '?' },
    { code: 'ShiftRight', label: 'Shift', colSpan: 11, align: 'right', kind: 'modifier' },
  ]);

  const modRow = buildRow(startRow + 4, [
    { code: 'ControlLeft', label: 'Ctrl', macLabel: 'Control', colSpan: 5, align: 'left', kind: 'modifier' },
    { code: 'MetaLeft', label: 'Win', macLabel: 'Opt ⌥', colSpan: 5, align: 'left', kind: 'modifier' },
    { code: 'AltLeft', label: 'Alt', macLabel: 'Cmd ⌘', colSpan: 5, align: 'left', kind: 'modifier' },
    { code: 'Space', label: 'Space', colSpan: 25, kind: 'space' },
    { code: 'AltRight', label: 'Alt', macLabel: 'Cmd ⌘', colSpan: 5, align: 'right', kind: 'modifier' },
    { code: 'MetaRight', label: 'Win', macLabel: 'Opt ⌥', colSpan: 5, align: 'right', kind: 'modifier' },
    { code: 'ContextMenu', label: 'Menu', macLabel: 'Fn', colSpan: 5, align: 'right', kind: 'modifier' },
    { code: 'ControlRight', label: 'Ctrl', macLabel: 'Control', colSpan: 5, align: 'right', kind: 'modifier' },
  ]);

  return [...numberRow, ...qwertyRow, ...homeRow, ...bottomRow, ...modRow];
}

// --- 3u (12-column) ANSI Navigation & Arrow Cluster ---

const NAV_CLUSTER_KEYS: readonly KeySpec[] = [
  ...buildRow(1, [
    { code: 'PrintScreen', label: 'PrtSc', macLabel: 'F13', kind: 'function' },
    { code: 'ScrollLock', label: 'ScrLk', macLabel: 'F14', kind: 'function' },
    { code: 'Pause', label: 'Pause', macLabel: 'F15', kind: 'function' },
  ]),
  ...buildRow(2, [
    { code: 'Insert', label: 'Ins', kind: 'modifier' },
    { code: 'Home', label: 'Home', kind: 'modifier' },
    { code: 'PageUp', label: 'PgUp', kind: 'modifier' },
  ]),
  ...buildRow(3, [
    { code: 'Delete', label: 'Del', kind: 'modifier' },
    { code: 'End', label: 'End', kind: 'modifier' },
    { code: 'PageDown', label: 'PgDn', kind: 'modifier' },
  ]),
  // Row 4 is intentionally empty physical spacing above arrows
  ...buildRow(5, [
    { code: 'ArrowUp', label: '↑', kind: 'arrow', gapBefore: 4 },
  ]),
  ...buildRow(6, [
    { code: 'ArrowLeft', label: '←', kind: 'arrow' },
    { code: 'ArrowDown', label: '↓', kind: 'arrow' },
    { code: 'ArrowRight', label: '→', kind: 'arrow' },
  ]),
];

// --- 4u (16-column) ANSI Full Numpad ---

const NUMPAD_KEYS: readonly KeySpec[] = [
  // Row 1 is reserved for hardware status LED indicators (NUM / CAPS / SCR)
  ...buildRow(2, [
    { code: 'NumLock', label: 'Num', macLabel: 'Clear', kind: 'modifier' },
    { code: 'NumpadDivide', label: '/', kind: 'numpad' },
    { code: 'NumpadMultiply', label: '*', kind: 'numpad' },
    { code: 'NumpadSubtract', label: '−', kind: 'numpad' },
  ]),
  ...buildRow(3, [
    { code: 'Numpad7', label: '7', kind: 'numpad' },
    { code: 'Numpad8', label: '8', kind: 'numpad' },
    { code: 'Numpad9', label: '9', kind: 'numpad' },
    { code: 'NumpadAdd', label: '+', rowSpan: 2, kind: 'numpad' },
  ]),
  ...buildRow(4, [
    { code: 'Numpad4', label: '4', kind: 'numpad' },
    { code: 'Numpad5', label: '5', kind: 'numpad', homing: true },
    { code: 'Numpad6', label: '6', kind: 'numpad' },
  ]),
  ...buildRow(5, [
    { code: 'Numpad1', label: '1', kind: 'numpad' },
    { code: 'Numpad2', label: '2', kind: 'numpad' },
    { code: 'Numpad3', label: '3', kind: 'numpad' },
    { code: 'NumpadEnter', label: 'Enter', rowSpan: 2, kind: 'modifier' },
  ]),
  ...buildRow(6, [
    { code: 'Numpad0', label: '0', colSpan: 8, kind: 'numpad' },
    { code: 'NumpadDecimal', label: '.', kind: 'numpad' },
  ]),
];

// --- Compact 75% (16u = 64-column single unified deck, 84 keys) ---

const LAYOUT_75_KEYS: readonly KeySpec[] = [
  ...buildRow(1, [
    { code: 'Escape', label: 'Esc', kind: 'accent', align: 'left' },
    { code: 'F1', label: 'F1', kind: 'function' },
    { code: 'F2', label: 'F2', kind: 'function' },
    { code: 'F3', label: 'F3', kind: 'function' },
    { code: 'F4', label: 'F4', kind: 'function' },
    { code: 'F5', label: 'F5', kind: 'function' },
    { code: 'F6', label: 'F6', kind: 'function' },
    { code: 'F7', label: 'F7', kind: 'function' },
    { code: 'F8', label: 'F8', kind: 'function' },
    { code: 'F9', label: 'F9', kind: 'function' },
    { code: 'F10', label: 'F10', kind: 'function' },
    { code: 'F11', label: 'F11', kind: 'function' },
    { code: 'F12', label: 'F12', kind: 'function' },
    { code: 'PrintScreen', label: 'PrtSc', kind: 'function' },
    { code: 'Pause', label: 'Pause', kind: 'function' },
    { code: 'Delete', label: 'Del', kind: 'modifier' },
  ]),
  ...buildRow(2, [
    { code: 'Backquote', label: '`', subLabel: '~' },
    { code: 'Digit1', label: '1', subLabel: '!' },
    { code: 'Digit2', label: '2', subLabel: '@' },
    { code: 'Digit3', label: '3', subLabel: '#' },
    { code: 'Digit4', label: '4', subLabel: '$' },
    { code: 'Digit5', label: '5', subLabel: '%' },
    { code: 'Digit6', label: '6', subLabel: '^' },
    { code: 'Digit7', label: '7', subLabel: '&' },
    { code: 'Digit8', label: '8', subLabel: '*' },
    { code: 'Digit9', label: '9', subLabel: '(' },
    { code: 'Digit0', label: '0', subLabel: ')' },
    { code: 'Minus', label: '-', subLabel: '_' },
    { code: 'Equal', label: '=', subLabel: '+' },
    { code: 'Backspace', label: 'Backspace', macLabel: 'Delete', colSpan: 8, align: 'right', kind: 'modifier' },
    { code: 'Home', label: 'Home', kind: 'modifier' },
  ]),
  ...buildRow(3, [
    { code: 'Tab', label: 'Tab', colSpan: 6, align: 'left', kind: 'modifier' },
    { code: 'KeyQ', label: 'Q' },
    { code: 'KeyW', label: 'W' },
    { code: 'KeyE', label: 'E' },
    { code: 'KeyR', label: 'R' },
    { code: 'KeyT', label: 'T' },
    { code: 'KeyY', label: 'Y' },
    { code: 'KeyU', label: 'U' },
    { code: 'KeyI', label: 'I' },
    { code: 'KeyO', label: 'O' },
    { code: 'KeyP', label: 'P' },
    { code: 'BracketLeft', label: '[', subLabel: '{' },
    { code: 'BracketRight', label: ']', subLabel: '}' },
    { code: 'Backslash', label: '\\', subLabel: '|', colSpan: 6, kind: 'modifier' },
    { code: 'PageUp', label: 'PgUp', kind: 'modifier' },
  ]),
  ...buildRow(4, [
    { code: 'CapsLock', label: 'Caps Lock', macLabel: 'Caps', colSpan: 7, align: 'left', kind: 'modifier' },
    { code: 'KeyA', label: 'A' },
    { code: 'KeyS', label: 'S' },
    { code: 'KeyD', label: 'D' },
    { code: 'KeyF', label: 'F', homing: true },
    { code: 'KeyG', label: 'G' },
    { code: 'KeyH', label: 'H' },
    { code: 'KeyJ', label: 'J', homing: true },
    { code: 'KeyK', label: 'K' },
    { code: 'KeyL', label: 'L' },
    { code: 'Semicolon', label: ';', subLabel: ':' },
    { code: 'Quote', label: "'", subLabel: '"' },
    { code: 'Enter', label: 'Enter', macLabel: 'Return', colSpan: 9, align: 'right', kind: 'modifier' },
    { code: 'PageDown', label: 'PgDn', kind: 'modifier' },
  ]),
  ...buildRow(5, [
    { code: 'ShiftLeft', label: 'Shift', colSpan: 9, align: 'left', kind: 'modifier' },
    { code: 'KeyZ', label: 'Z' },
    { code: 'KeyX', label: 'X' },
    { code: 'KeyC', label: 'C' },
    { code: 'KeyV', label: 'V' },
    { code: 'KeyB', label: 'B' },
    { code: 'KeyN', label: 'N' },
    { code: 'KeyM', label: 'M' },
    { code: 'Comma', label: ',', subLabel: '<' },
    { code: 'Period', label: '.', subLabel: '>' },
    { code: 'Slash', label: '/', subLabel: '?' },
    { code: 'ShiftRight', label: 'Shift', colSpan: 7, align: 'right', kind: 'modifier' },
    { code: 'ArrowUp', label: '↑', kind: 'arrow' },
    { code: 'End', label: 'End', kind: 'modifier' },
  ]),
  ...buildRow(6, [
    { code: 'ControlLeft', label: 'Ctrl', macLabel: 'Control', colSpan: 5, align: 'left', kind: 'modifier' },
    { code: 'MetaLeft', label: 'Win', macLabel: 'Opt ⌥', colSpan: 5, align: 'left', kind: 'modifier' },
    { code: 'AltLeft', label: 'Alt', macLabel: 'Cmd ⌘', colSpan: 5, align: 'left', kind: 'modifier' },
    { code: 'Space', label: 'Space', colSpan: 25, kind: 'space' },
    { code: 'AltRight', label: 'Alt', macLabel: 'Cmd ⌘', colSpan: 4, kind: 'modifier' },
    { code: 'ContextMenu', label: 'Fn', colSpan: 4, kind: 'modifier' },
    { code: 'ControlRight', label: 'Ctrl', colSpan: 4, kind: 'modifier' },
    { code: 'ArrowLeft', label: '←', kind: 'arrow' },
    { code: 'ArrowDown', label: '↓', kind: 'arrow' },
    { code: 'ArrowRight', label: '→', kind: 'arrow' },
  ]),
];

const MAIN_DECK_6ROW: readonly KeySpec[] = [...FUNCTION_ROW, ...buildAlphaRows(2, false)];
const MAIN_DECK_60: readonly KeySpec[] = buildAlphaRows(1, true);

export const KEYBOARD_LAYOUTS: Readonly<Record<KeyboardLayoutId, KeyboardLayoutSpec>> = {
  full: {
    id: 'full',
    name: 'Full-Size 104',
    shortName: '100%',
    keyCount: MAIN_DECK_6ROW.length + NAV_CLUSTER_KEYS.length + NUMPAD_KEYS.length,
    totalQuarterUnits: 92, // 60 + 2 gap + 12 + 2 gap + 16
    zones: [
      { id: 'main', label: 'Primary Deck', columns: 60, rows: 6, keys: MAIN_DECK_6ROW },
      { id: 'nav', label: 'Navigation', columns: 12, rows: 6, keys: NAV_CLUSTER_KEYS },
      { id: 'numpad', label: 'Numpad', columns: 16, rows: 6, hasStatusLeds: true, keys: NUMPAD_KEYS },
    ],
  },
  tkl: {
    id: 'tkl',
    name: 'Tenkeyless 87',
    shortName: 'TKL',
    keyCount: MAIN_DECK_6ROW.length + NAV_CLUSTER_KEYS.length,
    totalQuarterUnits: 74, // 60 + 2 gap + 12
    zones: [
      { id: 'main', label: 'Primary Deck', columns: 60, rows: 6, keys: MAIN_DECK_6ROW },
      { id: 'nav', label: 'Navigation', columns: 12, rows: 6, keys: NAV_CLUSTER_KEYS },
    ],
  },
  '75': {
    id: '75',
    name: 'Compact 75%',
    shortName: '75%',
    keyCount: LAYOUT_75_KEYS.length,
    totalQuarterUnits: 64,
    zones: [
      { id: 'main', label: 'Compact 75% Deck', columns: 64, rows: 6, keys: LAYOUT_75_KEYS },
    ],
  },
  '60': {
    id: '60',
    name: 'Minimal 60%',
    shortName: '60%',
    keyCount: MAIN_DECK_60.length,
    totalQuarterUnits: 60,
    zones: [
      { id: 'main', label: '60% Deck', columns: 60, rows: 5, keys: MAIN_DECK_60 },
    ],
  },
};

export const LAYOUT_ORDER: readonly KeyboardLayoutId[] = ['full', 'tkl', '75', '60'];

export function getLayoutSpec(id: KeyboardLayoutId): KeyboardLayoutSpec {
  return KEYBOARD_LAYOUTS[id];
}

export function getLayoutKeyCodes(id: KeyboardLayoutId): ReadonlySet<string> {
  const layout = KEYBOARD_LAYOUTS[id];
  const codes = new Set<string>();
  for (const zone of layout.zones) {
    for (const key of zone.keys) {
      codes.add(key.code);
    }
  }
  return codes;
}

export function resolveKeyLabel(spec: KeySpec, osMode: OsLegendMode): string {
  return osMode === 'mac' && spec.macLabel ? spec.macLabel : spec.label;
}
