import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  applyKeyDown,
  applyKeyUp,
  computeSummary,
  createInitialSession,
  releaseAllKeys,
  resetSession,
} from '../domain/diagnostics/engine';
import { generateSessionReport } from '../domain/diagnostics/report';
import type {
  DiagnosticSessionState,
  DiagnosticSummary,
  ReportFormat,
} from '../domain/diagnostics/types';
import { getLayoutKeyCodes, getLayoutSpec } from '../domain/keyboard/layouts';
import type { KeyboardLayoutId, KeyboardLayoutSpec, OsLegendMode } from '../domain/keyboard/types';
import { attachBrowserKeyListener } from '../infrastructure/keyboard/browserKeyListener';
import type { ClockPort, FileDownloadPort, SwitchAudioPort } from './ports';

const MODIFIER_CODES = new Set([
  'Space',
  'Enter',
  'NumpadEnter',
  'Backspace',
  'ShiftLeft',
  'ShiftRight',
  'Tab',
  'CapsLock',
]);

function detectDefaultOsMode(): OsLegendMode {
  if (typeof navigator === 'undefined') return 'windows';
  const platform = navigator.platform || navigator.userAgent || '';
  return /Mac|iPhone|iPad|iPod/i.test(platform) ? 'mac' : 'windows';
}

export interface KeyboardSessionDeps {
  readonly clock: ClockPort;
  readonly audio: SwitchAudioPort;
  readonly downloader: FileDownloadPort;
}

export interface KeyboardSessionViewModel {
  readonly session: DiagnosticSessionState;
  readonly layout: KeyboardLayoutSpec;
  readonly layoutId: KeyboardLayoutId;
  readonly osMode: OsLegendMode;
  readonly soundEnabled: boolean;
  readonly captureLock: boolean;
  readonly summary: DiagnosticSummary;
  readonly setLayoutId: (id: KeyboardLayoutId) => void;
  readonly setOsMode: (mode: OsLegendMode) => void;
  readonly toggleSound: () => void;
  readonly toggleCaptureLock: () => void;
  readonly reset: () => void;
  readonly exportReport: (format: ReportFormat) => void;
  readonly triggerVirtualDown: (code: string, label: string) => void;
  readonly triggerVirtualUp: (code: string) => void;
}

export function useKeyboardSession(deps: KeyboardSessionDeps): KeyboardSessionViewModel {
  const [session, setSession] = useState<DiagnosticSessionState>(() => createInitialSession());
  const [layoutId, setLayoutId] = useState<KeyboardLayoutId>('full');
  const [osMode, setOsMode] = useState<OsLegendMode>(() => detectDefaultOsMode());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [captureLock, setCaptureLock] = useState<boolean>(false);

  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const captureLockRef = useRef(captureLock);
  captureLockRef.current = captureLock;

  const { clock, audio, downloader } = deps;

  useEffect(() => {
    const detach = attachBrowserKeyListener(clock, {
      onKeyDown: (input) => {
        if (soundEnabledRef.current) {
          audio.playDown(MODIFIER_CODES.has(input.code));
        }
        setSession((prev) => applyKeyDown(prev, input));
      },
      onKeyUp: (input) => {
        if (soundEnabledRef.current) {
          audio.playUp();
        }
        setSession((prev) => applyKeyUp(prev, input));
      },
      onBlurAll: (timestampMs) => {
        setSession((prev) => releaseAllKeys(prev, timestampMs));
      },
      isCaptureLocked: () => captureLockRef.current,
    });

    return () => {
      detach();
    };
  }, [clock, audio]);

  useEffect(() => {
    return () => {
      audio.dispose();
    };
  }, [audio]);

  const layout = useMemo(() => getLayoutSpec(layoutId), [layoutId]);
  const layoutKeyCodes = useMemo(() => getLayoutKeyCodes(layoutId), [layoutId]);
  const summary = useMemo(() => computeSummary(session, layoutKeyCodes), [session, layoutKeyCodes]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  const toggleCaptureLock = useCallback(() => {
    setCaptureLock((prev) => !prev);
  }, []);

  const reset = useCallback(() => {
    setSession((prev) => resetSession(prev));
  }, []);

  const exportReport = useCallback(
    (format: ReportFormat) => {
      const report = generateSessionReport(session, layout, osMode, format);
      downloader.download(report);
    },
    [session, layout, osMode, downloader],
  );

  const triggerVirtualDown = useCallback(
    (code: string, label: string) => {
      if (soundEnabledRef.current) {
        audio.playDown(MODIFIER_CODES.has(code));
      }
      setSession((prev) =>
        applyKeyDown(prev, {
          code,
          key: label,
          location: code.startsWith('Numpad')
            ? 3
            : code.endsWith('Left')
              ? 1
              : code.endsWith('Right')
                ? 2
                : 0,
          modifiers: { ctrl: false, alt: false, shift: false, meta: false },
          timestampMs: clock.nowMs(),
          wallClockIso: clock.nowIso(),
        }),
      );
    },
    [audio, clock],
  );

  const triggerVirtualUp = useCallback(
    (code: string) => {
      if (soundEnabledRef.current) {
        audio.playUp();
      }
      setSession((prev) => applyKeyUp(prev, { code, timestampMs: clock.nowMs() }));
    },
    [audio, clock],
  );

  return {
    session,
    layout,
    layoutId,
    osMode,
    soundEnabled,
    captureLock,
    summary,
    setLayoutId,
    setOsMode,
    toggleSound,
    toggleCaptureLock,
    reset,
    exportReport,
    triggerVirtualDown,
    triggerVirtualUp,
  };
}
