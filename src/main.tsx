import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import './index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createWebAudioSwitchAdapter } from './infrastructure/audio/webAudioSwitchAdapter';
import { createBrowserClockAdapter } from './infrastructure/clock/browserClockAdapter';
import { createBrowserDownloadAdapter } from './infrastructure/export/browserDownloadAdapter';
import { createBrowserThemeController } from './infrastructure/storage/themeController';
import { App } from './presentation/App';

/**
 * Composition root: wires concrete browser infrastructure adapters into the application layer.
 */
const deps = {
  clock: createBrowserClockAdapter(),
  audio: createWebAudioSwitchAdapter(),
  downloader: createBrowserDownloadAdapter(),
};

const themeController = createBrowserThemeController();

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root mount element #root not found.');
}

createRoot(rootEl).render(
  <StrictMode>
    <App deps={deps} themeController={themeController} />
  </StrictMode>,
);

// Register lightweight offline shell service worker in production for instant low-bandwidth reloads
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
  });
}
