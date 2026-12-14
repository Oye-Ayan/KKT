import { MotionConfig } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import type { ResolvedTheme, ThemeControllerPort } from '../application/ports';
import {
  useKeyboardSession,
  type KeyboardSessionDeps,
} from '../application/useKeyboardSession';
import { ActivityTrace } from './components/ActivityTrace';
import { ControlDeck } from './components/ControlDeck';
import { FooterBar } from './components/FooterBar';
import { HeaderBar } from './components/HeaderBar';
import { KeyboardChassis } from './components/KeyboardChassis';
import { SignalInspector } from './components/SignalInspector';
import { TelemetryStrip } from './components/TelemetryStrip';

export interface AppProps {
  readonly deps: KeyboardSessionDeps;
  readonly themeController: ThemeControllerPort;
}

export function App({ deps, themeController }: AppProps) {
  const [theme, setTheme] = useState<ResolvedTheme>(() => themeController.getResolvedTheme());

  useEffect(() => themeController.subscribe(setTheme), [themeController]);

  const handleToggleTheme = useCallback(() => {
    setTheme(themeController.toggleTheme());
  }, [themeController]);

  const vm = useKeyboardSession(deps);
  const latestEvent = vm.session.latestEvent;
  const latestTelemetry = latestEvent ? (vm.session.keyStats.get(latestEvent.code) ?? null) : null;
  const isLatestHeld = latestEvent ? vm.session.activeKeys.has(latestEvent.code) : false;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-[100dvh] flex-col">
        <div className="studio-grid-bg" aria-hidden="true" />

        <a
          href="#bench"
          className="visually-hidden fixed left-4 top-4 z-50 rounded-lg px-3 py-2 text-[13px] font-medium"
          style={{
            backgroundColor: 'var(--signal)',
            color: 'var(--signal-ink)',
          }}
        >
          Skip to keyboard bench
        </a>

        <HeaderBar
          theme={theme}
          soundEnabled={vm.soundEnabled}
          captureLock={vm.captureLock}
          activeCount={vm.summary.activeCount}
          onToggleTheme={handleToggleTheme}
          onToggleSound={vm.toggleSound}
          onToggleCaptureLock={vm.toggleCaptureLock}
        />

        <main className="relative z-10 mx-auto w-full max-w-[1360px] flex-1 space-y-6 px-4 pt-6 pb-8 sm:px-6 lg:px-8">
          <ControlDeck
            layoutId={vm.layoutId}
            osMode={vm.osMode}
            hasEvents={vm.summary.totalPresses > 0}
            onSelectLayout={vm.setLayoutId}
            onSelectOsMode={vm.setOsMode}
            onReset={vm.reset}
            onExport={vm.exportReport}
          />

          <KeyboardChassis
            layout={vm.layout}
            osMode={vm.osMode}
            activeKeys={vm.session.activeKeys}
            keyStats={vm.session.keyStats}
            lockStates={vm.session.lockStates}
            captureLock={vm.captureLock}
            onVirtualDown={vm.triggerVirtualDown}
            onVirtualUp={vm.triggerVirtualUp}
          />

          <TelemetryStrip summary={vm.summary} />

          {/* Asymmetric 5 / 7 diagnostic bay */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SignalInspector
                latestEvent={latestEvent}
                latestTelemetry={latestTelemetry}
                isCurrentlyHeld={isLatestHeld}
              />
            </div>
            <div className="lg:col-span-7">
              <ActivityTrace history={vm.session.history} onExport={vm.exportReport} />
            </div>
          </div>

          {/* Single polite screen-reader announcement region */}
          <div className="visually-hidden" aria-live="polite" aria-atomic="true">
            {latestEvent
              ? `Key ${latestEvent.keyLabel}, code ${latestEvent.code}${latestEvent.isChatter ? ', switch bounce chatter detected' : ''}.`
              : ''}
          </div>
        </main>

        <FooterBar />
      </div>
    </MotionConfig>
  );
}
