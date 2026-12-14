import { FileCsvIcon, FileJsIcon, FileTextIcon } from '@phosphor-icons/react';
import type { KeyDiagnosticEvent, ReportFormat } from '../../domain/diagnostics/types';

interface ActivityTraceProps {
  readonly history: readonly KeyDiagnosticEvent[];
  readonly onExport: (format: ReportFormat) => void;
}

export function ActivityTrace({ history, onExport }: ActivityTraceProps) {
  const recent = history.slice().reverse();

  return (
    <aside
      aria-label="Recent keystroke activity trace"
      className="flex flex-col rounded-[1.2rem] border p-5"
      style={{
        backgroundColor: 'var(--bg-panel)',
        borderColor: 'var(--border-subtle)',
        boxShadow: 'var(--bevel-highlight)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <h2 className="text-[14px] font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
            Event Trace
          </h2>
          <span className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
            {history.length} logged
          </span>
        </div>

        {/* Multi-format portable export controls */}
        <div role="group" aria-label="Download diagnostic report format" className="flex items-center gap-1">
          {(
            [
              { fmt: 'txt', label: 'TXT', Icon: FileTextIcon },
              { fmt: 'json', label: 'JSON', Icon: FileJsIcon },
              { fmt: 'csv', label: 'CSV', Icon: FileCsvIcon },
            ] as const
          ).map(({ fmt, label, Icon }) => (
            <button
              key={fmt}
              type="button"
              onClick={(e) => {
                onExport(fmt);
                if (e.detail > 0) e.currentTarget.blur();
              }}
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border px-2 font-mono text-[11px] font-medium transition-colors duration-150 hover:border-[var(--signal)] active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-secondary)',
              }}
            >
              <Icon size={13} weight="regular" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable tabular event list */}
      <div
        className="mt-4 h-[256px] overflow-y-auto rounded-xl border"
        style={{
          backgroundColor: 'var(--bg-recessed)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {recent.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <p className="font-mono text-[12px] text-[var(--ink-secondary)]">
              No signals captured yet
            </p>
            <p className="mt-1 max-w-[34ch] text-[12px] text-[var(--ink-muted)]">
              Each press logs its physical code, modifiers, hold duration, and timestamp here.
            </p>
          </div>
        ) : (
          <ol>
            {recent.map((item) => (
              <li
                key={item.id}
                className="grid grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-3 border-b px-3.5 py-2.5 text-[12px] last:border-b-0"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span className="font-mono text-[11px] font-medium tabular-nums text-[var(--ink-muted)]">
                  #{String(item.id).padStart(3, '0')}
                </span>

                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="inline-flex min-w-[32px] shrink-0 items-center justify-center rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold"
                    style={{
                      backgroundColor: item.isChatter
                        ? 'var(--chatter-bg)'
                        : 'var(--bg-elevated)',
                      borderColor: item.isChatter
                        ? 'var(--chatter-border)'
                        : 'var(--border-strong)',
                      color: item.isChatter ? 'var(--chatter-ink)' : 'var(--ink-primary)',
                    }}
                  >
                    {item.keyLabel}
                  </span>

                  <div className="min-w-0">
                    <div className="truncate font-mono text-[12px] font-medium text-[var(--ink-primary)]">
                      {item.code}
                      {item.isChatter && (
                        <span
                          className="ml-2 rounded px-1.5 py-0.5 text-[10px] font-semibold"
                          style={{
                            backgroundColor: 'var(--chatter-bg)',
                            color: 'var(--chatter-ink)',
                          }}
                        >
                          BOUNCE {item.bounceDeltaMs}ms
                        </span>
                      )}
                    </div>
                    <div className="truncate text-[11px] text-[var(--ink-muted)]">
                      {item.location}
                      {item.modifiers !== 'None' ? ` · ${item.modifiers}` : ''}
                    </div>
                  </div>
                </div>

                <div className="text-right font-mono text-[11px] tabular-nums">
                  <div className="text-[var(--ink-secondary)]">
                    {item.holdDurationMs !== null ? `${item.holdDurationMs} ms` : 'held'}
                  </div>
                  <div className="text-[10px] text-[var(--ink-muted)]">
                    {item.wallClockIso.slice(11, 22)}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </aside>
  );
}
