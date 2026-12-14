import { ArrowCounterClockwiseIcon, DownloadSimpleIcon } from '@phosphor-icons/react';
import type { ReportFormat } from '../../domain/diagnostics/types';
import { KEYBOARD_LAYOUTS, LAYOUT_ORDER } from '../../domain/keyboard/layouts';
import type { KeyboardLayoutId, OsLegendMode } from '../../domain/keyboard/types';

interface ControlDeckProps {
  readonly layoutId: KeyboardLayoutId;
  readonly osMode: OsLegendMode;
  readonly hasEvents: boolean;
  readonly onSelectLayout: (id: KeyboardLayoutId) => void;
  readonly onSelectOsMode: (mode: OsLegendMode) => void;
  readonly onReset: () => void;
  readonly onExport: (format: ReportFormat) => void;
}

const OS_OPTIONS: readonly OsLegendMode[] = ['windows', 'mac'];

export function ControlDeck({
  layoutId,
  osMode,
  hasEvents,
  onSelectLayout,
  onSelectOsMode,
  onReset,
  onExport,
}: ControlDeckProps) {
  const activeLayoutIndex = Math.max(0, LAYOUT_ORDER.indexOf(layoutId));
  const activeOsIndex = Math.max(0, OS_OPTIONS.indexOf(osMode));

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
      {/* Concise instrument identity */}
      <div className="space-y-1">
        <h1 className="text-[clamp(1.5rem,1.1rem+1.4vw,2.15rem)] font-semibold leading-[1.1] tracking-[-0.035em] text-[var(--ink-primary)]">
          Hardware Switch Bench
        </h1>
        <p className="max-w-[54ch] text-[14px] leading-relaxed text-[var(--ink-secondary)]">
          Press any physical key to verify switch registration, rollover, hold latency, and bounce chatter.
        </p>
      </div>

      {/* Hardware segmented switches & bench actions */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Form Factor Segmented Control with GPU-accelerated pure-CSS sliding pill */}
        <div
          role="group"
          aria-label="Keyboard form factor"
          className="relative grid grid-cols-4 items-center rounded-lg border p-1"
          style={{
            backgroundColor: 'var(--bg-recessed)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-1 left-1 rounded-md border transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              width: 'calc((100% - 0.5rem) / 4)',
              transform: `translateX(${activeLayoutIndex * 100}%)`,
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-strong)',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.06)',
            }}
          />
          {LAYOUT_ORDER.map((id) => {
            const spec = KEYBOARD_LAYOUTS[id];
            const selected = id === layoutId;
            return (
              <button
                key={id}
                type="button"
                onClick={(e) => {
                  onSelectLayout(id);
                  if (e.detail > 0) e.currentTarget.blur();
                }}
                aria-pressed={selected}
                aria-label={`${spec.name} layout`}
                className="relative z-10 cursor-pointer rounded-md px-3 py-1.5 text-center font-mono text-[12px] font-medium whitespace-nowrap transition-colors duration-150 active:scale-[0.97]"
                style={{
                  color: selected ? 'var(--ink-primary)' : 'var(--ink-secondary)',
                }}
              >
                {spec.shortName}
              </button>
            );
          })}
        </div>

        {/* OS Legend Switcher with GPU-accelerated pure-CSS sliding pill */}
        <div
          role="group"
          aria-label="Operating system key legends"
          className="relative grid grid-cols-2 items-center rounded-lg border p-1"
          style={{
            backgroundColor: 'var(--bg-recessed)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-1 left-1 rounded-md border transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              width: 'calc((100% - 0.5rem) / 2)',
              transform: `translateX(${activeOsIndex * 100}%)`,
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-strong)',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.06)',
            }}
          />
          {OS_OPTIONS.map((mode) => {
            const selected = mode === osMode;
            return (
              <button
                key={mode}
                type="button"
                onClick={(e) => {
                  onSelectOsMode(mode);
                  if (e.detail > 0) e.currentTarget.blur();
                }}
                aria-pressed={selected}
                className="relative z-10 cursor-pointer rounded-md px-3 py-1.5 text-center text-[12px] font-medium whitespace-nowrap transition-colors duration-150 active:scale-[0.97]"
                style={{
                  color: selected ? 'var(--ink-primary)' : 'var(--ink-secondary)',
                }}
              >
                {mode === 'windows' ? 'Win' : 'Mac'}
              </button>
            );
          })}
        </div>

        {/* Primary Export TXT + Secondary Reset */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              onExport('txt');
              if (e.detail > 0) e.currentTarget.blur();
            }}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-[12px] font-medium whitespace-nowrap transition-colors duration-150 active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--signal)',
              color: 'var(--signal-ink)',
            }}
          >
            <DownloadSimpleIcon size={15} weight="bold" aria-hidden="true" />
            <span>Export report</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              onReset();
              if (e.detail > 0) e.currentTarget.blur();
            }}
            disabled={!hasEvents}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-[12px] font-medium whitespace-nowrap transition-colors duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          >
            <ArrowCounterClockwiseIcon size={14} weight="regular" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
}
