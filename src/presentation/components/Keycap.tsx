import { memo } from 'react';
import type { KeyKind } from '../../domain/keyboard/types';

export interface KeycapProps {
  readonly code: string;
  readonly label: string;
  readonly subLabel?: string;
  readonly colStart: number;
  readonly colSpan: number;
  readonly rowStart: number;
  readonly rowSpan?: number;
  readonly align?: 'center' | 'left' | 'right';
  readonly kind?: KeyKind;
  readonly homing?: boolean;
  readonly isActive: boolean;
  readonly isTested: boolean;
  readonly hasChatter: boolean;
  readonly pressCount: number;
  readonly onVirtualDown: (code: string, label: string) => void;
  readonly onVirtualUp: (code: string) => void;
}

/**
 * Memoized physical sculpted keycap.
 * Receives only primitive props so pressing one switch never re-renders sibling switches.
 */
export const Keycap = memo(function Keycap({
  code,
  label,
  subLabel,
  colStart,
  colSpan,
  rowStart,
  rowSpan = 1,
  align = 'center',
  kind = 'alpha',
  homing = false,
  isActive,
  isTested,
  hasChatter,
  pressCount,
  onVirtualDown,
  onVirtualUp,
}: KeycapProps) {
  const visualState = isActive
    ? 'active'
    : hasChatter
      ? 'chatter'
      : isTested
        ? 'tested'
        : 'idle';

  const alignClasses =
    align === 'left'
      ? 'items-start text-left'
      : align === 'right'
        ? 'items-end text-right'
        : 'items-center text-center';

  const isCompactLabel = label.length > 3;

  return (
    <button
      type="button"
      data-code={code}
      data-state={visualState}
      data-kind={kind}
      aria-label={`${label} (${code})${isActive ? ', held' : hasChatter ? ', chatter detected' : isTested ? `, tested ${pressCount} times` : ''}`}
      aria-pressed={isActive}
      onPointerDown={(e) => {
        try {
          e.currentTarget.setPointerCapture?.(e.pointerId);
        } catch {
          // Synthetic or unsupported pointer capture environments safely fall back.
        }
        onVirtualDown(code, label);
      }}
      onPointerUp={(e) => {
        onVirtualUp(code);
        e.currentTarget.blur();
      }}
      onPointerCancel={() => onVirtualUp(code)}
      style={{
        gridColumn: `${colStart} / span ${colSpan}`,
        gridRow: `${rowStart} / span ${rowSpan}`,
      }}
      className={`kkt-keycap px-1.5 py-1 sm:px-2 ${alignClasses}`}
    >
      {/* Top micro-row: shift sub-legend + state indicator pip (non-color state cue) */}
      <span className="flex w-full items-center justify-between gap-1 leading-none">
        <span
          className="font-mono text-[9px] leading-none"
          style={{
            color: isActive ? 'rgba(255,255,255,0.8)' : 'var(--key-sub)',
          }}
        >
          {subLabel ?? ''}
        </span>

        {hasChatter ? (
          <span
            className="font-mono text-[8px] font-bold leading-none"
            style={{ color: isActive ? '#ffffff' : 'var(--chatter-dot)' }}
            aria-hidden="true"
          >
            !
          </span>
        ) : isTested ? (
          <span
            className="inline-flex items-center gap-0.5 font-mono text-[8px] leading-none tabular-nums"
            style={{
              color: isActive ? 'rgba(255,255,255,0.9)' : 'var(--verified-dot)',
            }}
            aria-hidden="true"
          >
            {pressCount > 1 ? `×${pressCount}` : '✓'}
          </span>
        ) : kind === 'accent' ? (
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: 'var(--signal)' }}
            aria-hidden="true"
          />
        ) : null}
      </span>

      {/* Primary keycap legend */}
      <span
        className={`w-full truncate font-medium leading-none tracking-[-0.015em] ${
          isCompactLabel ? 'text-[10px] sm:text-[11px]' : 'text-[11px] sm:text-[12.5px]'
        } ${align === 'left' ? 'text-left' : align === 'right' ? 'text-right' : 'text-center'}`}
      >
        {label}
      </span>

      {/* Subtle bottom spacer or physical homing bar (F, J, Numpad 5) */}
      <span className="flex h-1 w-full items-end justify-center" aria-hidden="true">
        {homing && (
          <span
            className="h-[2px] w-3 rounded-full"
            style={{
              backgroundColor: isActive ? 'rgba(255,255,255,0.85)' : 'var(--key-sub)',
              opacity: 0.55,
            }}
          />
        )}
      </span>
    </button>
  );
});
