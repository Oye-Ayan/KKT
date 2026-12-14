import type { ClockPort } from '../../application/ports';
import type { LockIndicatorState, RawKeyDownInput, RawKeyUpInput } from '../../domain/diagnostics/types';

export interface BrowserKeyListenerCallbacks {
  readonly onKeyDown: (input: RawKeyDownInput) => void;
  readonly onKeyUp: (input: RawKeyUpInput) => void;
  readonly onBlurAll: (timestampMs: number) => void;
  readonly isCaptureLocked: () => boolean;
}

const ALWAYS_PREVENT_CODES = new Set([
  'F1',
  'F2',
  'F3',
  'F4',
  'F5',
  'F6',
  'F7',
  'F8',
  'F9',
  'F10',
  'F11',
  'F12',
  'AltLeft',
  'AltRight',
  'ContextMenu',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Slash',
  'Quote',
]);

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'BUTTON' ||
    tag === 'A' ||
    tag === 'INPUT' ||
    tag === 'SELECT' ||
    tag === 'TEXTAREA' ||
    target.isContentEditable
  );
}

function readLockStates(event: KeyboardEvent): LockIndicatorState {
  return {
    capsLock: event.getModifierState('CapsLock'),
    numLock: event.getModifierState('NumLock'),
    scrollLock: event.getModifierState('ScrollLock'),
  };
}

/**
 * Attaches window-level physical keyboard listeners with blur/visibility stuck-key recovery.
 * Respects WCAG 2.1.2 (No Keyboard Trap): Tab remains free for keyboard navigation unless the user
 * explicitly activates Capture Lock to test Tab/Enter/Space without moving focus.
 */
export function attachBrowserKeyListener(
  clock: ClockPort,
  callbacks: BrowserKeyListenerCallbacks,
): () => void {
  const handleKeyDown = (event: KeyboardEvent) => {
    const locked = callbacks.isCaptureLocked();
    const onControl = isInteractiveTarget(event.target);

    if (locked) {
      event.preventDefault();
    } else if (!onControl) {
      if (ALWAYS_PREVENT_CODES.has(event.code) || event.code === 'Space' || event.code === 'Backspace') {
        event.preventDefault();
      }
    }

    if (event.repeat) return;

    callbacks.onKeyDown({
      code: event.code,
      key: event.key,
      location: event.location,
      modifiers: {
        ctrl: event.ctrlKey,
        alt: event.altKey,
        shift: event.shiftKey,
        meta: event.metaKey,
      },
      timestampMs: clock.nowMs(),
      wallClockIso: clock.nowIso(),
      lockStates: readLockStates(event),
    });
  };

  const handleKeyUp = (event: KeyboardEvent) => {
    if (callbacks.isCaptureLocked()) {
      event.preventDefault();
    }
    callbacks.onKeyUp({
      code: event.code,
      key: event.key,
      location: event.location,
      timestampMs: clock.nowMs(),
      wallClockIso: clock.nowIso(),
      lockStates: readLockStates(event),
    });
  };

  const handleBlur = () => {
    callbacks.onBlurAll(clock.nowMs());
  };

  const handleVisibilityChange = () => {
    if (document.visibilityState !== 'visible') {
      callbacks.onBlurAll(clock.nowMs());
    }
  };

  window.addEventListener('keydown', handleKeyDown, { passive: false });
  window.addEventListener('keyup', handleKeyUp, { passive: false });
  window.addEventListener('blur', handleBlur);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  return () => {
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('keyup', handleKeyUp);
    window.removeEventListener('blur', handleBlur);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  };
}
