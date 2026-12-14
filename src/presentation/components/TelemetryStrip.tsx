import type { DiagnosticSummary } from '../../domain/diagnostics/types';

interface TelemetryStripProps {
  readonly summary: DiagnosticSummary;
}

/**
 * Hairline-divided inline instrument metrics (avoids generic card-box clutter).
 */
export function TelemetryStrip({ summary }: TelemetryStripProps) {
  return (
    <section
      aria-label="Live keyboard diagnostic telemetry"
      className="grid grid-cols-2 gap-y-4 border-y py-4 sm:grid-cols-4"
      style={{
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Coverage */}
      <div className="pr-4">
        <div className="text-[11px] font-medium text-[var(--ink-muted)]">Board coverage</div>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-mono text-[22px] font-semibold leading-none tracking-tight tabular-nums text-[var(--ink-primary)]">
            {summary.coveragePercent}%
          </span>
          <span className="font-mono text-[12px] tabular-nums text-[var(--ink-secondary)]">
            {summary.testedInLayout}/{summary.totalInLayout}
          </span>
        </div>
        <div
          className="mt-2 h-1 w-full overflow-hidden rounded-full"
          style={{ backgroundColor: 'var(--bg-recessed)' }}
          role="progressbar"
          aria-valuenow={summary.coveragePercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Keyboard switch coverage percentage"
        >
          <div
            className="h-full rounded-full transition-transform duration-200 origin-left"
            style={{
              backgroundColor:
                summary.coveragePercent === 100 ? 'var(--verified-dot)' : 'var(--signal)',
              transform: `scaleX(${summary.coveragePercent / 100})`,
            }}
          />
        </div>
      </div>

      {/* Peak NKRO */}
      <div className="pl-4 sm:border-l sm:px-5" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="text-[11px] font-medium text-[var(--ink-muted)]">Peak rollover (NKRO)</div>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-mono text-[22px] font-semibold leading-none tracking-tight tabular-nums text-[var(--ink-primary)]">
            {summary.peakNkro}
          </span>
          <span className="font-mono text-[12px] tabular-nums text-[var(--ink-secondary)]">
            {summary.activeCount} held now
          </span>
        </div>
        <div className="mt-2 text-[11px] text-[var(--ink-muted)]">
          Simultaneous keys detected
        </div>
      </div>

      {/* Hold Latency */}
      <div className="pr-4 sm:border-l sm:px-5" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="text-[11px] font-medium text-[var(--ink-muted)]">Avg hold duration</div>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span className="font-mono text-[22px] font-semibold leading-none tracking-tight tabular-nums text-[var(--ink-primary)]">
            {summary.averageHoldMs !== null ? `${summary.averageHoldMs}` : '—'}
          </span>
          {summary.averageHoldMs !== null && (
            <span className="font-mono text-[12px] text-[var(--ink-secondary)]">ms</span>
          )}
        </div>
        <div className="mt-2 font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
          {summary.totalPresses} total press{summary.totalPresses === 1 ? '' : 'es'}
        </div>
      </div>

      {/* Switch Chatter */}
      <div className="pl-4 sm:border-l sm:pl-5" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="text-[11px] font-medium text-[var(--ink-muted)]">Switch health</div>
        <div className="mt-1 flex items-baseline gap-2">
          <span
            className="font-mono text-[22px] font-semibold leading-none tracking-tight tabular-nums"
            style={{
              color:
                summary.totalChatterEvents > 0
                  ? 'var(--chatter-dot)'
                  : summary.totalPresses > 0
                    ? 'var(--verified-dot)'
                    : 'var(--ink-primary)',
            }}
          >
            {summary.totalChatterEvents > 0
              ? `${summary.totalChatterEvents} bounce`
              : summary.totalPresses > 0
                ? 'Clean'
                : 'Idle'}
          </span>
        </div>
        <div className="mt-2 truncate font-mono text-[11px] text-[var(--ink-muted)]">
          {summary.chatterKeyCodes.length > 0
            ? `Flagged: ${summary.chatterKeyCodes.join(', ')}`
            : 'No double-tap chatter (<50 ms)'}
        </div>
      </div>
    </section>
  );
}
