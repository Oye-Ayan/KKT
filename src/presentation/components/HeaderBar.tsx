import {
  LockKeyIcon,
  LockKeyOpenIcon,
  MoonIcon,
  SpeakerHighIcon,
  SpeakerSlashIcon,
  SunIcon,
} from '@phosphor-icons/react';
import type { ResolvedTheme } from '../../application/ports';
import { BrandMark } from './BrandMark';

interface HeaderBarProps {
  readonly theme: ResolvedTheme;
  readonly soundEnabled: boolean;
  readonly captureLock: boolean;
  readonly activeCount: number;
  readonly onToggleTheme: () => void;
  readonly onToggleSound: () => void;
  readonly onToggleCaptureLock: () => void;
}

export function HeaderBar({
  theme,
  soundEnabled,
  captureLock,
  activeCount,
  onToggleTheme,
  onToggleSound,
  onToggleCaptureLock,
}: HeaderBarProps) {
  return (
    <header
      className="sticky top-0 z-20 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 86%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <a
            href="#bench"
            className="flex items-center gap-2.5 rounded-lg text-[var(--ink-primary)] no-underline"
          >
            <BrandMark size={30} />
            <span className="text-[15px] font-semibold tracking-[-0.03em]">KKT</span>
          </a>
          <span
            className="hidden h-4 w-px sm:inline-block"
            style={{ backgroundColor: 'var(--border-strong)' }}
            aria-hidden="true"
          />
          <span className="hidden truncate text-[13px] text-[var(--ink-secondary)] sm:inline">
            Keyboard Key Tester
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Live hardware listener indicator */}
          <div
            className="hidden items-center gap-2 rounded-full border px-3 py-1.5 text-[12px] font-medium md:flex"
            style={{
              backgroundColor: 'var(--bg-panel)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--ink-secondary)',
            }}
          >
            <span
              className="h-2 w-2 rounded-full transition-colors duration-150"
              style={{
                backgroundColor: activeCount > 0 ? 'var(--signal)' : 'var(--verified-dot)',
              }}
              aria-hidden="true"
            />
            <span className="font-mono text-[11px] tabular-nums">
              {activeCount > 0 ? `${activeCount} ACTIVE` : 'LISTENING'}
            </span>
          </div>

          {/* Key Capture Lock toggle (opt-in to prevent Tab/Enter/Space from moving focus) */}
          <button
            type="button"
            onClick={(e) => {
              onToggleCaptureLock();
              if (e.detail > 0) e.currentTarget.blur();
            }}
            aria-pressed={captureLock}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium transition-colors duration-150 active:scale-[0.98]"
            style={{
              backgroundColor: captureLock ? 'var(--signal-soft)' : 'var(--bg-elevated)',
              borderColor: captureLock ? 'var(--signal)' : 'var(--border-subtle)',
              color: captureLock ? 'var(--signal)' : 'var(--ink-primary)',
            }}
          >
            {captureLock ? (
              <LockKeyIcon size={15} weight="regular" aria-hidden="true" />
            ) : (
              <LockKeyOpenIcon size={15} weight="regular" aria-hidden="true" />
            )}
            <span className="hidden whitespace-nowrap sm:inline">
              {captureLock ? 'Keys locked' : 'Lock keys'}
            </span>
            <span className="visually-hidden">
              {captureLock
                ? 'Disable full key capture lock to resume Tab navigation'
                : 'Enable full key capture lock to test Tab and Space without moving focus'}
            </span>
          </button>

          {/* Optional Web Audio mechanical switch synthesizer */}
          <button
            type="button"
            onClick={(e) => {
              onToggleSound();
              if (e.detail > 0) e.currentTarget.blur();
            }}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute tactile switch sound' : 'Enable tactile switch sound'}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border transition-colors duration-150 active:scale-[0.98]"
            style={{
              backgroundColor: soundEnabled ? 'var(--signal-soft)' : 'var(--bg-elevated)',
              borderColor: soundEnabled ? 'var(--signal)' : 'var(--border-subtle)',
              color: soundEnabled ? 'var(--signal)' : 'var(--ink-primary)',
            }}
          >
            {soundEnabled ? (
              <SpeakerHighIcon size={16} weight="regular" aria-hidden="true" />
            ) : (
              <SpeakerSlashIcon size={16} weight="regular" aria-hidden="true" />
            )}
          </button>

          {/* Two-state Studio Theme toggle */}
          <button
            type="button"
            onClick={(e) => {
              onToggleTheme();
              if (e.detail > 0) e.currentTarget.blur();
            }}
            aria-label={theme === 'dark' ? 'Switch to studio light theme' : 'Switch to obsidian dark theme'}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border transition-colors duration-150 active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--ink-primary)',
            }}
          >
            {theme === 'dark' ? (
              <SunIcon size={16} weight="regular" aria-hidden="true" />
            ) : (
              <MoonIcon size={16} weight="regular" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
