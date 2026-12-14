export type KeyboardLayoutId = 'full' | 'tkl' | '75' | '60';

export type OsLegendMode = 'windows' | 'mac';

export type KeyZoneId = 'main' | 'nav' | 'numpad';

export type KeyKind =
  | 'alpha'
  | 'modifier'
  | 'function'
  | 'accent'
  | 'space'
  | 'arrow'
  | 'numpad';

export interface KeySpec {
  /** Standard DOM KeyboardEvent.code identifier */
  readonly code: string;
  /** Primary legend for Windows / standard ANSI boards */
  readonly label: string;
  /** Legend override when macOS mode is active */
  readonly macLabel?: string;
  /** Secondary shifted symbol legend */
  readonly subLabel?: string;
  /** Width in 0.25u grid columns (1u = 4, 1.25u = 5, 1.5u = 6, 1.75u = 7, 2u = 8, 2.25u = 9, 2.75u = 11, 6.25u = 25) */
  readonly colSpan: number;
  /** Explicit 1-indexed CSS grid column start */
  readonly colStart: number;
  /** Explicit 1-indexed CSS grid row start */
  readonly rowStart: number;
  /** Height in grid rows (default 1; 2 for tall numpad + and Enter) */
  readonly rowSpan?: number;
  /** Visual alignment of the legend inside the keycap */
  readonly align?: 'center' | 'left' | 'right';
  /** Semantic category for visual weight differentiation */
  readonly kind?: KeyKind;
  /** Physical tactile homing bar indicator (F, J, Numpad 5) */
  readonly homing?: boolean;
}

export interface ZoneGridSpec {
  readonly id: KeyZoneId;
  readonly label: string;
  /** Total columns in 0.25u steps */
  readonly columns: number;
  /** Total rows in this zone */
  readonly rows: number;
  /** Renders hardware lock LED indicators in row 1 (used on Full-Size numpad) */
  readonly hasStatusLeds?: boolean;
  readonly keys: readonly KeySpec[];
}

export interface KeyboardLayoutSpec {
  readonly id: KeyboardLayoutId;
  readonly name: string;
  readonly shortName: string;
  readonly keyCount: number;
  /** Effective width in 0.25u steps including inter-zone gaps for responsive container scaling */
  readonly totalQuarterUnits: number;
  readonly zones: readonly ZoneGridSpec[];
}
