import {
  formatDisplayKey,
  formatLocation,
  formatModifiers,
  normalizeKeyCode,
} from '../keyboard/normalize';
import type {
  ActiveKeyRecord,
  DiagnosticSessionState,
  DiagnosticSummary,
  KeyDiagnosticEvent,
  KeyTelemetry,
  LockIndicatorState,
  RawKeyDownInput,
  RawKeyUpInput,
} from './types';

export const DEFAULT_CHATTER_THRESHOLD_MS = 50;
export const MAX_HISTORY_EVENTS = 200;

const INITIAL_LOCK_STATES: LockIndicatorState = {
  capsLock: false,
  numLock: false,
  scrollLock: false,
};

/**
 * Pure, deterministic state machine for keyboard diagnostics.
 * Deep module: encapsulates NKRO tracking, hold-duration timing, switch chatter detection,
 * cross-browser keycode normalization, and stuck-key recovery behind a small immutable interface.
 */
export function createInitialSession(
  chatterThresholdMs = DEFAULT_CHATTER_THRESHOLD_MS,
): DiagnosticSessionState {
  return {
    nextEventId: 1,
    chatterThresholdMs,
    activeKeys: new Map(),
    keyStats: new Map(),
    history: [],
    latestEvent: null,
    peakNkro: 0,
    totalPresses: 0,
    totalChatterEvents: 0,
    sessionStartedAtIso: null,
    lockStates: INITIAL_LOCK_STATES,
  };
}

function mergeLockStates(
  current: LockIndicatorState,
  incoming?: Partial<LockIndicatorState>,
): LockIndicatorState {
  if (!incoming) return current;
  return {
    capsLock: incoming.capsLock ?? current.capsLock,
    numLock: incoming.numLock ?? current.numLock,
    scrollLock: incoming.scrollLock ?? current.scrollLock,
  };
}

export function applyKeyDown(
  state: DiagnosticSessionState,
  input: RawKeyDownInput,
): DiagnosticSessionState {
  const code = normalizeKeyCode(input.code);
  const lockStates = mergeLockStates(state.lockStates, input.lockStates);

  // Ignore duplicate keydown while the physical switch is already depressed (OS key repeat)
  if (state.activeKeys.has(code)) {
    return lockStates === state.lockStates ? state : { ...state, lockStates };
  }

  const prevStats = state.keyStats.get(code);
  const bounceDeltaMs =
    prevStats?.lastReleasedAtMs !== null && prevStats?.lastReleasedAtMs !== undefined
      ? Math.max(0, Math.round(input.timestampMs - prevStats.lastReleasedAtMs))
      : null;

  const isChatter =
    bounceDeltaMs !== null && bounceDeltaMs < state.chatterThresholdMs;

  const eventId = state.nextEventId;
  const event: KeyDiagnosticEvent = {
    id: eventId,
    code,
    rawCode: input.code || code,
    keyLabel: formatDisplayKey(input.key, code),
    location: formatLocation(input.location),
    modifiers: formatModifiers(input.modifiers),
    pressedAtMs: input.timestampMs,
    wallClockIso: input.wallClockIso,
    holdDurationMs: null,
    isChatter,
    bounceDeltaMs,
  };

  const nextActive = new Map<string, ActiveKeyRecord>(state.activeKeys);
  nextActive.set(code, { eventId, pressedAtMs: input.timestampMs });

  const minBounceIntervalMs =
    bounceDeltaMs === null
      ? (prevStats?.minBounceIntervalMs ?? null)
      : prevStats?.minBounceIntervalMs !== null && prevStats?.minBounceIntervalMs !== undefined
        ? Math.min(prevStats.minBounceIntervalMs, bounceDeltaMs)
        : bounceDeltaMs;

  const nextTelemetry: KeyTelemetry = {
    code,
    pressCount: (prevStats?.pressCount ?? 0) + 1,
    lastPressedAtMs: input.timestampMs,
    lastReleasedAtMs: prevStats?.lastReleasedAtMs ?? null,
    lastHoldMs: prevStats?.lastHoldMs ?? null,
    minBounceIntervalMs,
    chatterCount: (prevStats?.chatterCount ?? 0) + (isChatter ? 1 : 0),
  };

  const nextStats = new Map<string, KeyTelemetry>(state.keyStats);
  nextStats.set(code, nextTelemetry);

  const nextHistory =
    state.history.length >= MAX_HISTORY_EVENTS
      ? [...state.history.slice(state.history.length - MAX_HISTORY_EVENTS + 1), event]
      : [...state.history, event];

  return {
    ...state,
    nextEventId: eventId + 1,
    activeKeys: nextActive,
    keyStats: nextStats,
    history: nextHistory,
    latestEvent: event,
    peakNkro: Math.max(state.peakNkro, nextActive.size),
    totalPresses: state.totalPresses + 1,
    totalChatterEvents: state.totalChatterEvents + (isChatter ? 1 : 0),
    sessionStartedAtIso: state.sessionStartedAtIso ?? input.wallClockIso,
    lockStates,
  };
}

export function applyKeyUp(
  state: DiagnosticSessionState,
  input: RawKeyUpInput,
): DiagnosticSessionState {
  const code = normalizeKeyCode(input.code);
  const lockStates = mergeLockStates(state.lockStates, input.lockStates);
  const activeRecord = state.activeKeys.get(code);

  // Some operating systems (notably Windows/Linux for PrintScreen) emit only keyup without keydown.
  if (!activeRecord) {
    if (code === 'PrintScreen') {
      const synthesizedDown = applyKeyDown(state, {
        code,
        key: input.key ?? 'PrintScreen',
        location: input.location ?? 0,
        modifiers: { ctrl: false, alt: false, shift: false, meta: false },
        timestampMs: input.timestampMs,
        wallClockIso: input.wallClockIso ?? new Date().toISOString(),
        lockStates,
      });
      return applyKeyUp(synthesizedDown, {
        code,
        timestampMs: input.timestampMs,
        lockStates,
      });
    }
    return lockStates === state.lockStates ? state : { ...state, lockStates };
  }

  const holdDurationMs = Math.max(0, Math.round(input.timestampMs - activeRecord.pressedAtMs));

  const nextActive = new Map(state.activeKeys);
  nextActive.delete(code);

  const prevStats = state.keyStats.get(code);
  const nextStats = new Map(state.keyStats);
  if (prevStats) {
    nextStats.set(code, {
      ...prevStats,
      lastReleasedAtMs: input.timestampMs,
      lastHoldMs: holdDurationMs,
    });
  }

  const nextHistory = state.history.map((item) =>
    item.id === activeRecord.eventId ? { ...item, holdDurationMs } : item,
  );

  const nextLatest =
    state.latestEvent && state.latestEvent.id === activeRecord.eventId
      ? { ...state.latestEvent, holdDurationMs }
      : state.latestEvent;

  let nextState: DiagnosticSessionState = {
    ...state,
    activeKeys: nextActive,
    keyStats: nextStats,
    history: nextHistory,
    latestEvent: nextLatest,
    lockStates,
  };

  // macOS swallows keyup events for non-modifier keys pressed while Meta (Command) is held.
  // Releasing remaining non-modifier active keys when Meta lifts prevents phantom stuck switches.
  if ((code === 'MetaLeft' || code === 'MetaRight') && nextState.activeKeys.size > 0) {
    const remainingNonModifiers = Array.from(nextState.activeKeys.keys()).filter(
      (heldCode) =>
        heldCode !== 'MetaLeft' &&
        heldCode !== 'MetaRight' &&
        heldCode !== 'ShiftLeft' &&
        heldCode !== 'ShiftRight' &&
        heldCode !== 'ControlLeft' &&
        heldCode !== 'ControlRight' &&
        heldCode !== 'AltLeft' &&
        heldCode !== 'AltRight',
    );
    for (const stuckCode of remainingNonModifiers) {
      nextState = applyKeyUp(nextState, { code: stuckCode, timestampMs: input.timestampMs });
    }
  }

  return nextState;
}

/**
 * Releases all currently depressed keys (e.g., when the browser tab loses focus via Alt+Tab)
 * so phantom held states never linger on the visual chassis.
 */
export function releaseAllKeys(
  state: DiagnosticSessionState,
  timestampMs: number,
): DiagnosticSessionState {
  if (state.activeKeys.size === 0) return state;

  let next = state;
  for (const code of state.activeKeys.keys()) {
    next = applyKeyUp(next, { code, timestampMs });
  }
  return next;
}

export function resetSession(state: DiagnosticSessionState): DiagnosticSessionState {
  return {
    ...createInitialSession(state.chatterThresholdMs),
    lockStates: state.lockStates,
  };
}

export function computeSummary(
  state: DiagnosticSessionState,
  layoutKeyCodes: ReadonlySet<string>,
): DiagnosticSummary {
  let testedInLayout = 0;
  for (const code of layoutKeyCodes) {
    if (state.keyStats.has(code)) {
      testedInLayout += 1;
    }
  }

  const totalInLayout = layoutKeyCodes.size;
  const coveragePercent =
    totalInLayout > 0 ? Math.round((testedInLayout / totalInLayout) * 100) : 0;

  let holdSum = 0;
  let holdCount = 0;
  for (const event of state.history) {
    if (event.holdDurationMs !== null) {
      holdSum += event.holdDurationMs;
      holdCount += 1;
    }
  }

  const chatterKeyCodes: string[] = [];
  for (const [code, telemetry] of state.keyStats.entries()) {
    if (telemetry.chatterCount > 0) {
      chatterKeyCodes.push(code);
    }
  }

  return {
    activeCount: state.activeKeys.size,
    peakNkro: state.peakNkro,
    totalPresses: state.totalPresses,
    testedInLayout,
    totalInLayout,
    coveragePercent,
    averageHoldMs: holdCount > 0 ? Math.round(holdSum / holdCount) : null,
    chatterKeyCodes,
    totalChatterEvents: state.totalChatterEvents,
  };
}
