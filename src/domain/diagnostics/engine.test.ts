import { describe, expect, it } from 'vitest';
import { getLayoutKeyCodes } from '../keyboard/layouts';
import {
  applyKeyDown,
  applyKeyUp,
  computeSummary,
  createInitialSession,
  releaseAllKeys,
  resetSession,
} from './engine';

const NO_MODS = { ctrl: false, alt: false, shift: false, meta: false };

describe('KeyboardDiagnosticEngine', () => {
  it('tracks active keys, peak NKRO, hold duration, and layout coverage', () => {
    let state = createInitialSession(50);

    state = applyKeyDown(state, {
      code: 'KeyA',
      key: 'a',
      location: 0,
      modifiers: NO_MODS,
      timestampMs: 100,
      wallClockIso: '2026-12-14T10:00:00.100Z',
    });

    // Duplicate down while held (OS auto-repeat) is ignored
    state = applyKeyDown(state, {
      code: 'KeyA',
      key: 'a',
      location: 0,
      modifiers: NO_MODS,
      timestampMs: 120,
      wallClockIso: '2026-12-14T10:00:00.120Z',
    });

    state = applyKeyDown(state, {
      code: 'KeyS',
      key: 's',
      location: 0,
      modifiers: NO_MODS,
      timestampMs: 140,
      wallClockIso: '2026-12-14T10:00:00.140Z',
    });

    state = applyKeyDown(state, {
      code: 'OSLeft',
      key: 'Meta',
      location: 1,
      modifiers: { ...NO_MODS, meta: true },
      timestampMs: 150,
      wallClockIso: '2026-12-14T10:00:00.150Z',
    });

    expect(state.activeKeys.size).toBe(3);
    expect(state.peakNkro).toBe(3);
    expect(state.activeKeys.has('MetaLeft')).toBe(true);
    expect(state.totalPresses).toBe(3);

    state = applyKeyUp(state, { code: 'KeyA', timestampMs: 185 });
    expect(state.activeKeys.has('KeyA')).toBe(false);
    expect(state.keyStats.get('KeyA')?.lastHoldMs).toBe(85);
    expect(state.history[0]?.holdDurationMs).toBe(85);

    const summary = computeSummary(state, getLayoutKeyCodes('60'));
    expect(summary.testedInLayout).toBe(3);
    expect(summary.totalInLayout).toBe(61);
    expect(summary.peakNkro).toBe(3);
    expect(summary.averageHoldMs).toBe(85);
  });

  it('flags switch chatter when re-actuated below threshold after release', () => {
    let state = createInitialSession(50);

    state = applyKeyDown(state, {
      code: 'KeyE',
      key: 'e',
      location: 0,
      modifiers: NO_MODS,
      timestampMs: 1000,
      wallClockIso: '2026-12-14T10:00:01.000Z',
    });
    state = applyKeyUp(state, { code: 'KeyE', timestampMs: 1060 });

    // Re-pressed 18ms after release -> chatter!
    state = applyKeyDown(state, {
      code: 'KeyE',
      key: 'e',
      location: 0,
      modifiers: NO_MODS,
      timestampMs: 1078,
      wallClockIso: '2026-12-14T10:00:01.078Z',
    });

    expect(state.totalChatterEvents).toBe(1);
    expect(state.latestEvent?.isChatter).toBe(true);
    expect(state.latestEvent?.bounceDeltaMs).toBe(18);
    expect(state.keyStats.get('KeyE')?.chatterCount).toBe(1);
    expect(state.keyStats.get('KeyE')?.minBounceIntervalMs).toBe(18);
  });

  it('releases all held keys cleanly on blur and resets session while preserving lock LEDs', () => {
    let state = createInitialSession();
    state = applyKeyDown(state, {
      code: 'ShiftLeft',
      key: 'Shift',
      location: 1,
      modifiers: { ...NO_MODS, shift: true },
      timestampMs: 500,
      wallClockIso: '2026-12-14T10:00:00.500Z',
      lockStates: { capsLock: true, numLock: true, scrollLock: false },
    });

    state = releaseAllKeys(state, 620);
    expect(state.activeKeys.size).toBe(0);
    expect(state.keyStats.get('ShiftLeft')?.lastHoldMs).toBe(120);

    const cleared = resetSession(state);
    expect(cleared.totalPresses).toBe(0);
    expect(cleared.history).toHaveLength(0);
    expect(cleared.keyStats.size).toBe(0);
    expect(cleared.lockStates.capsLock).toBe(true);
    expect(cleared.lockStates.numLock).toBe(true);
  });

  it('registers keyup-only PrintScreen events cleanly', () => {
    let state = createInitialSession();
    state = applyKeyUp(state, {
      code: 'PrintScreen',
      key: 'PrintScreen',
      location: 0,
      timestampMs: 250,
      wallClockIso: '2026-12-14T10:00:00.250Z',
    });

    expect(state.activeKeys.size).toBe(0);
    expect(state.keyStats.get('PrintScreen')?.pressCount).toBe(1);
    expect(state.keyStats.get('PrintScreen')?.lastHoldMs).toBe(0);
    expect(state.latestEvent?.code).toBe('PrintScreen');
  });

  it('releases swallowed non-modifier keys when Meta lifts (macOS chord quirk)', () => {
    let state = createInitialSession();
    state = applyKeyDown(state, {
      code: 'MetaLeft',
      key: 'Meta',
      location: 1,
      modifiers: { ...NO_MODS, meta: true },
      timestampMs: 300,
      wallClockIso: '2026-12-14T10:00:00.300Z',
    });
    state = applyKeyDown(state, {
      code: 'KeyK',
      key: 'k',
      location: 0,
      modifiers: { ...NO_MODS, meta: true },
      timestampMs: 340,
      wallClockIso: '2026-12-14T10:00:00.340Z',
    });

    // Meta releases without a KeyK keyup -> KeyK should not remain stuck
    state = applyKeyUp(state, { code: 'MetaLeft', timestampMs: 410 });
    expect(state.activeKeys.size).toBe(0);
    expect(state.keyStats.get('KeyK')?.lastHoldMs).toBe(70);
  });
});
