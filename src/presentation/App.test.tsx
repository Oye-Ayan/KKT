import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ResolvedTheme, ThemeControllerPort } from '../application/ports';
import { App } from './App';

function createFakeDeps() {
  let time = 1000;
  return {
    deps: {
      clock: {
        nowMs: () => {
          time += 40;
          return time;
        },
        nowIso: () => '2026-12-14T12:00:00.000Z',
      },
      audio: {
        playDown: vi.fn(),
        playUp: vi.fn(),
        dispose: vi.fn(),
      },
      downloader: {
        download: vi.fn(),
      },
    },
    themeController: {
      getResolvedTheme: (): ResolvedTheme => 'light',
      toggleTheme: (): ResolvedTheme => 'dark',
      subscribe: () => () => {},
    } satisfies ThemeControllerPort,
  };
}

describe('KKT App integration', () => {
  it('registers physical keyboard events, updates telemetry, switches layouts, and exports reports', () => {
    const { deps, themeController } = createFakeDeps();
    render(<App deps={deps} themeController={themeController} />);

    expect(screen.getByRole('heading', { level: 1, name: /hardware switch bench/i })).toBeTruthy();

    // Simulate pressing and releasing KeyK
    fireEvent.keyDown(window, { key: 'k', code: 'KeyK', location: 0 });
    const kButton = document.querySelector<HTMLButtonElement>('button[data-code="KeyK"]');
    expect(kButton?.dataset.state).toBe('active');

    fireEvent.keyUp(window, { key: 'k', code: 'KeyK' });
    expect(kButton?.dataset.state).toBe('tested');
    expect(screen.getByText('1/104')).toBeTruthy();

    // Switch layout to 60% and verify numpad disappears
    fireEvent.click(screen.getByRole('button', { name: /minimal 60% layout/i }));
    expect(document.querySelector('button[data-code="Numpad0"]')).toBeNull();
    expect(screen.getByText('1/61')).toBeTruthy();

    // Trigger export and verify adapter called
    fireEvent.click(screen.getByRole('button', { name: /export report/i }));
    expect(deps.downloader.download).toHaveBeenCalledTimes(1);

    // Reset session
    fireEvent.click(screen.getByRole('button', { name: /^reset$/i }));
    expect(screen.getByText('0/61')).toBeTruthy();
  });
});
