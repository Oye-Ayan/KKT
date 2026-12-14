import type { ResolvedTheme, ThemeControllerPort } from '../../application/ports';

const STORAGE_KEY = 'color-scheme';

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readStoredScheme(): ResolvedTheme | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function writeStoredScheme(value: ResolvedTheme | null): void {
  try {
    if (value === null) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, value);
    }
  } catch {
    // Storage may be blocked in strict privacy contexts; still apply to document.
  }
}

function syncDocumentTheme(stored: ResolvedTheme | null): ResolvedTheme {
  const resolved = stored ?? getSystemTheme();
  const metaContent = stored ?? 'light dark';

  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = metaContent;
  }

  const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.content = resolved === 'dark' ? '#0B0D10' : '#ECEEF1';
  }

  document.documentElement.dataset.theme = resolved;
  return resolved;
}

/**
 * Implements the Modern Web Guidance two-state color-scheme toggle:
 * - Follows OS preference by default (<meta name="color-scheme" content="light dark">).
 * - Toggling pins the opposite scheme; toggling back when matching OS removes the override.
 * - Syncs across tabs via storage events and never retroactively clears a pinned override.
 */
export function createBrowserThemeController(): ThemeControllerPort {
  const listeners = new Set<(theme: ResolvedTheme) => void>();

  const notify = (resolved: ResolvedTheme) => {
    for (const listener of listeners) {
      listener(resolved);
    }
  };

  // Ensure initial sync on boot
  if (typeof document !== 'undefined') {
    syncDocumentTheme(readStoredScheme());
  }

  return {
    getResolvedTheme(): ResolvedTheme {
      return readStoredScheme() ?? getSystemTheme();
    },

    toggleTheme(): ResolvedTheme {
      const currentResolved = readStoredScheme() ?? getSystemTheme();
      const target: ResolvedTheme = currentResolved === 'dark' ? 'light' : 'dark';
      const system = getSystemTheme();

      const nextStored = target === system ? null : target;
      writeStoredScheme(nextStored);
      const resolved = syncDocumentTheme(nextStored);
      notify(resolved);
      return resolved;
    },

    subscribe(listener: (theme: ResolvedTheme) => void): () => void {
      listeners.add(listener);

      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleMediaChange = () => {
        const resolved = syncDocumentTheme(readStoredScheme());
        notify(resolved);
      };
      const handleStorage = (event: StorageEvent) => {
        if (event.key === STORAGE_KEY || event.key === null) {
          const resolved = syncDocumentTheme(readStoredScheme());
          notify(resolved);
        }
      };

      mediaQuery.addEventListener('change', handleMediaChange);
      window.addEventListener('storage', handleStorage);

      return () => {
        listeners.delete(listener);
        mediaQuery.removeEventListener('change', handleMediaChange);
        window.removeEventListener('storage', handleStorage);
      };
    },
  };
}
