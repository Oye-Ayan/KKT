import type {
  ActiveKeyRecord,
  KeyTelemetry,
  LockIndicatorState,
} from '../../domain/diagnostics/types';
import { resolveKeyLabel } from '../../domain/keyboard/layouts';
import type { KeyboardLayoutSpec, OsLegendMode } from '../../domain/keyboard/types';
import { Keycap } from './Keycap';

interface KeyboardChassisProps {
  readonly layout: KeyboardLayoutSpec;
  readonly osMode: OsLegendMode;
  readonly activeKeys: ReadonlyMap<string, ActiveKeyRecord>;
  readonly keyStats: ReadonlyMap<string, KeyTelemetry>;
  readonly lockStates: LockIndicatorState;
  readonly captureLock: boolean;
  readonly onVirtualDown: (code: string, label: string) => void;
  readonly onVirtualUp: (code: string) => void;
}

const ZONE_MIN_WIDTH_PX: Readonly<Record<string, number>> = {
  full: 1020,
  tkl: 820,
  '75': 720,
  '60': 660,
};

export function KeyboardChassis({
  layout,
  osMode,
  activeKeys,
  keyStats,
  lockStates,
  captureLock,
  onVirtualDown,
  onVirtualUp,
}: KeyboardChassisProps) {
  const minDeckWidth = ZONE_MIN_WIDTH_PX[layout.id] ?? 820;

  return (
    <section
      id="bench"
      aria-label="Interactive keyboard switch bench"
      className="rounded-[1.4rem] border p-1.5 sm:p-2"
      style={{
        backgroundColor: 'var(--bg-shell)',
        borderColor: 'var(--border-strong)',
        boxShadow: 'var(--shadow-chassis)',
      }}
    >
      {/* Inner recessed aluminum switch plate (Double-Bezel nested architecture) */}
      <div
        className="rounded-[calc(1.4rem-0.375rem)] border p-3 sm:p-5"
        style={{
          backgroundColor: 'var(--bg-deck)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--bevel-highlight)',
        }}
      >
        {/* Chassis top bar */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--ink-muted)]">
          <div className="flex items-center gap-2 font-mono">
            <span className="font-medium text-[var(--ink-secondary)]">{layout.name}</span>
            <span aria-hidden="true">·</span>
            <span>{layout.keyCount} switches</span>
            <span aria-hidden="true">·</span>
            <span>{osMode === 'mac' ? 'macOS' : 'Windows'} ANSI</span>
          </div>

          <div className="flex items-center gap-3 font-mono text-[11px]">
            {captureLock && (
              <span style={{ color: 'var(--signal)' }}>
                FULL CAPTURE LOCK ACTIVE
              </span>
            )}
            <span className="hidden sm:inline">
              Physical input or click any keycap
            </span>
          </div>
        </div>

        {/* Scrollable container for narrow viewports — guarantees zero key overlap */}
        <div className="keyboard-deck-container overflow-x-auto pb-1.5">
          <div
            className="keyboard-zones-grid grid items-stretch"
            style={{
              minWidth: `${minDeckWidth}px`,
              gridTemplateColumns: layout.zones
                .map((z) => `minmax(0, ${z.columns}fr)`)
                .join(' '),
              gap: 'var(--zone-gap)',
            }}
          >
            {layout.zones.map((zone) => (
              <div
                key={zone.id}
                role="group"
                aria-label={`${zone.label} keys`}
                className="grid"
                style={{
                  gridTemplateColumns: `repeat(${zone.columns}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${zone.rows}, var(--key-h))`,
                  gap: 'var(--key-gap)',
                }}
              >
                {/* Authentic hardware Lock LED bank on Full-Size Numpad Row 1 */}
                {zone.hasStatusLeds && (
                  <div
                    className="flex items-center justify-around rounded-md border px-2"
                    style={{
                      gridColumn: `1 / span ${zone.columns}`,
                      gridRow: '1 / span 1',
                      backgroundColor: 'var(--bg-recessed)',
                      borderColor: 'var(--border-subtle)',
                    }}
                    aria-label="Hardware lock indicators"
                  >
                    {(
                      [
                        { id: 'NUM', on: lockStates.numLock },
                        { id: 'CAPS', on: lockStates.capsLock },
                        { id: 'SCR', on: lockStates.scrollLock },
                      ] as const
                    ).map((led) => (
                      <div key={led.id} className="flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full transition-colors duration-150"
                          style={{
                            backgroundColor: led.on ? 'var(--signal)' : 'var(--border-strong)',
                          }}
                          aria-hidden="true"
                        />
                        <span
                          className="font-mono text-[9.5px] font-medium tracking-wider"
                          style={{
                            color: led.on ? 'var(--ink-primary)' : 'var(--ink-muted)',
                          }}
                        >
                          {led.id}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {zone.keys.map((keySpec) => {
                  const stats = keyStats.get(keySpec.code);
                  const isActive = activeKeys.has(keySpec.code);
                  const pressCount = stats?.pressCount ?? 0;
                  const isTested = pressCount > 0;
                  const hasChatter = (stats?.chatterCount ?? 0) > 0;

                  return (
                    <Keycap
                      key={keySpec.code}
                      code={keySpec.code}
                      label={resolveKeyLabel(keySpec, osMode)}
                      subLabel={keySpec.subLabel}
                      colStart={keySpec.colStart}
                      colSpan={keySpec.colSpan}
                      rowStart={keySpec.rowStart}
                      rowSpan={keySpec.rowSpan}
                      align={keySpec.align}
                      kind={keySpec.kind}
                      homing={keySpec.homing}
                      isActive={isActive}
                      isTested={isTested}
                      hasChatter={hasChatter}
                      pressCount={pressCount}
                      onVirtualDown={onVirtualDown}
                      onVirtualUp={onVirtualUp}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom key state legend (shape + symbol + color so color is never sole indicator) */}
        <div
          className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t pt-3 text-[12px] text-[var(--ink-secondary)]"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 rounded-[3px]"
                style={{ backgroundColor: 'var(--signal)' }}
                aria-hidden="true"
              />
              <span>Held now</span>
            </span>

            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border font-mono text-[9px] font-bold"
                style={{
                  backgroundColor: 'var(--verified-bg)',
                  borderColor: 'var(--verified-border)',
                  color: 'var(--verified-ink)',
                }}
                aria-hidden="true"
              >
                ✓
              </span>
              <span>Tested OK</span>
            </span>

            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border font-mono text-[9px] font-bold"
                style={{
                  backgroundColor: 'var(--chatter-bg)',
                  borderColor: 'var(--chatter-border)',
                  color: 'var(--chatter-ink)',
                }}
                aria-hidden="true"
              >
                !
              </span>
              <span>Chatter (&lt;50 ms bounce)</span>
            </span>
          </div>

          <span className="font-mono text-[11px] text-[var(--ink-muted)] lg:hidden">
            Scroll horizontally to inspect full width →
          </span>
        </div>
      </div>
    </section>
  );
}
