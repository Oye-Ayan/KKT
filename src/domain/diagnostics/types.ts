import type { KeyPhysicalLocation, ModifierFlags } from '../keyboard/normalize';

export type ReportFormat = 'txt' | 'json' | 'csv';

export interface LockIndicatorState {
  readonly capsLock: boolean;
  readonly numLock: boolean;
  readonly scrollLock: boolean;
}

export interface RawKeyDownInput {
  readonly code: string;
  readonly key: string;
  readonly location: number;
  readonly modifiers: ModifierFlags;
  readonly timestampMs: number;
  readonly wallClockIso: string;
  readonly lockStates?: Partial<LockIndicatorState>;
}

export interface RawKeyUpInput {
  readonly code: string;
  readonly key?: string;
  readonly location?: number;
  readonly timestampMs: number;
  readonly wallClockIso?: string;
  readonly lockStates?: Partial<LockIndicatorState>;
}

export interface KeyTelemetry {
  readonly code: string;
  readonly pressCount: number;
  readonly lastPressedAtMs: number;
  readonly lastReleasedAtMs: number | null;
  readonly lastHoldMs: number | null;
  readonly minBounceIntervalMs: number | null;
  readonly chatterCount: number;
}

export interface KeyDiagnosticEvent {
  readonly id: number;
  readonly code: string;
  readonly rawCode: string;
  readonly keyLabel: string;
  readonly location: KeyPhysicalLocation;
  readonly modifiers: string;
  readonly pressedAtMs: number;
  readonly wallClockIso: string;
  readonly holdDurationMs: number | null;
  readonly isChatter: boolean;
  readonly bounceDeltaMs: number | null;
}

export interface ActiveKeyRecord {
  readonly eventId: number;
  readonly pressedAtMs: number;
}

export interface DiagnosticSessionState {
  readonly nextEventId: number;
  readonly chatterThresholdMs: number;
  readonly activeKeys: ReadonlyMap<string, ActiveKeyRecord>;
  readonly keyStats: ReadonlyMap<string, KeyTelemetry>;
  readonly history: readonly KeyDiagnosticEvent[];
  readonly latestEvent: KeyDiagnosticEvent | null;
  readonly peakNkro: number;
  readonly totalPresses: number;
  readonly totalChatterEvents: number;
  readonly sessionStartedAtIso: string | null;
  readonly lockStates: LockIndicatorState;
}

export interface DiagnosticSummary {
  readonly activeCount: number;
  readonly peakNkro: number;
  readonly totalPresses: number;
  readonly testedInLayout: number;
  readonly totalInLayout: number;
  readonly coveragePercent: number;
  readonly averageHoldMs: number | null;
  readonly chatterKeyCodes: readonly string[];
  readonly totalChatterEvents: number;
}

export interface GeneratedReport {
  readonly filename: string;
  readonly mimeType: string;
  readonly content: string;
}
