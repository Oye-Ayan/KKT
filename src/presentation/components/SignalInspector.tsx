import { WarningDiamondIcon } from '@phosphor-icons/react';
import type { KeyDiagnosticEvent, KeyTelemetry } from '../../domain/diagnostics/types';

interface SignalInspectorProps {
  readonly latestEvent: KeyDiagnosticEvent | null;
  readonly latestTelemetry: KeyTelemetry | null;
  readonly isCurrentlyHeld: boolean;
}

export function SignalInspector({
  latestEvent,
  latestTelemetry,
  isCurrentlyHeld,
}: SignalInspectorProps) {
  return (
    <div
      className="flex flex-col justify-between rounded-[1.2rem] border p-5"
      style={{
        backgroundColor: 'var(--bg-panel)',
        borderColor: 'var(--border-subtle)',
        boxShadow: 'var(--bevel-highlight)',
      }}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[14px] font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
            Latest Signal
          </h2>
          {latestEvent ? (
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium"
              style={{
                backgroundColor: isCurrentlyHeld
                  ? 'var(--signal-soft)'
                  : latestEvent.isChatter
                    ? 'var(--chatter-bg)'
                    : 'var(--verified-bg)',
                borderColor: isCurrentlyHeld
                  ? 'var(--signal)'
                  : latestEvent.isChatter
                    ? 'var(--chatter-border)'
                    : 'var(--verified-border)',
                color: isCurrentlyHeld
                  ? 'var(--signal)'
                  : latestEvent.isChatter
                    ? 'var(--chatter-ink)'
                    : 'var(--verified-ink)',
              }}
            >
              {isCurrentlyHeld ? 'HELD' : latestEvent.isChatter ? 'CHATTER' : 'REGISTERED'}
            </span>
          ) : (
            <span className="font-mono text-[11px] text-[var(--ink-muted)]">STANDBY</span>
          )}
        </div>

        {/* Hero Key Readout */}
        <div
          className="mt-4 flex min-h-[118px] flex-col justify-center rounded-xl border px-5 py-4"
          style={{
            backgroundColor: 'var(--bg-recessed)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {latestEvent ? (
            <div className="flex items-baseline justify-between gap-4">
              <div className="min-w-0">
                <div className="font-mono text-[11px] text-[var(--ink-muted)]">
                  event.key
                </div>
                <div className="mt-1 truncate text-[clamp(2rem,1.4rem+2vw,3rem)] font-semibold leading-none tracking-[-0.04em] text-[var(--ink-primary)]">
                  {latestEvent.keyLabel}
                </div>
              </div>
              <div className="shrink-0 text-right font-mono">
                <div className="text-[11px] text-[var(--ink-muted)]">Presses</div>
                <div className="mt-1 text-[20px] font-semibold leading-none tabular-nums text-[var(--ink-primary)]">
                  ×{latestTelemetry?.pressCount ?? 1}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="font-mono text-[12px] text-[var(--ink-secondary)]">
                Awaiting physical switch actuation
              </div>
              <p className="text-[13px] text-[var(--ink-muted)]">
                Press any key or chord on your keyboard to inspect raw DOM event codes, modifiers, and switch timing.
              </p>
            </div>
          )}
        </div>

        {/* Chatter warning banner if triggered */}
        {latestEvent?.isChatter && (
          <div
            role="status"
            className="mt-3 flex items-start gap-2 rounded-lg border px-3 py-2 text-[12px]"
            style={{
              backgroundColor: 'var(--chatter-bg)',
              borderColor: 'var(--chatter-border)',
              color: 'var(--chatter-ink)',
            }}
          >
            <WarningDiamondIcon size={16} weight="fill" className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              Switch bounce detected on <code className="font-semibold">{latestEvent.code}</code>{' '}
              ({latestEvent.bounceDeltaMs} ms after release).
            </span>
          </div>
        )}
      </div>

      {/* Technical spec grid */}
      <dl
        className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t pt-4"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div>
          <dt className="text-[11px] text-[var(--ink-muted)]">Physical code</dt>
          <dd className="mt-0.5 truncate font-mono text-[13px] font-medium text-[var(--ink-primary)]">
            {latestEvent?.code ?? '—'}
          </dd>
        </div>

        <div>
          <dt className="text-[11px] text-[var(--ink-muted)]">Location</dt>
          <dd className="mt-0.5 font-mono text-[13px] font-medium text-[var(--ink-primary)]">
            {latestEvent?.location ?? '—'}
          </dd>
        </div>

        <div>
          <dt className="text-[11px] text-[var(--ink-muted)]">Modifiers</dt>
          <dd className="mt-0.5 truncate font-mono text-[13px] font-medium text-[var(--ink-primary)]">
            {latestEvent?.modifiers ?? '—'}
          </dd>
        </div>

        <div>
          <dt className="text-[11px] text-[var(--ink-muted)]">Hold / Min bounce</dt>
          <dd className="mt-0.5 font-mono text-[13px] font-medium tabular-nums text-[var(--ink-primary)]">
            {latestEvent
              ? `${latestEvent.holdDurationMs !== null ? `${latestEvent.holdDurationMs} ms` : 'held'} · ${
                  latestTelemetry?.minBounceIntervalMs !== null &&
                  latestTelemetry?.minBounceIntervalMs !== undefined
                    ? `${latestTelemetry.minBounceIntervalMs} ms`
                    : '—'
                }`
              : '—'}
          </dd>
        </div>
      </dl>
    </div>
  );
}
