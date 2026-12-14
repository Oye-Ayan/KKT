import type { GeneratedReport } from '../domain/diagnostics/types';

export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

/**
 * Seam for high-resolution monotonic and wall-clock timestamps.
 */
export interface ClockPort {
  nowMs(): number;
  nowIso(): string;
}

/**
 * Seam for optional tactile switch acoustic feedback.
 */
export interface SwitchAudioPort {
  playDown(isModifier: boolean): void;
  playUp(): void;
  dispose(): void;
}

/**
 * Seam for exporting generated diagnostic reports to the host filesystem.
 */
export interface FileDownloadPort {
  download(report: GeneratedReport): void;
}

/**
 * Seam for reading/persisting color-scheme preferences cleanly across tabs.
 */
export interface ThemeControllerPort {
  getResolvedTheme(): ResolvedTheme;
  toggleTheme(): ResolvedTheme;
  subscribe(listener: (theme: ResolvedTheme) => void): () => void;
}
