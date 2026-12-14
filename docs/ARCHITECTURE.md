# KKT Architecture

KKT is structured around **Clean Architecture** and **deep modules**: complex diagnostic logic and mathematical keyboard geometry live inside pure, zero-dependency modules behind narrow interfaces, while browser APIs sit behind explicit seams in `src/infrastructure/`.

## Layer Map

```text
presentation (React 19, Tailwind v4, Motion)
        │  consumes view-model
        ▼
application (useKeyboardSession, Port interfaces)
        │  calls pure domain functions + injects ports
        ▼
domain (KeyboardDiagnosticEngine, ANSI Layouts, Report Formatters)
        ▲
        │  satisfies application ports at composition root (src/main.tsx)
infrastructure (WebAudioSwitchAdapter, BrowserKeyListener, BrowserDownloadAdapter, ThemeController)
```

## Core Design Decisions

### 1. Mathematical Quarter-Unit (`0.25u`) ANSI Grid
Each keyboard zone is defined on a strict integer grid in `0.25u` columns (`1u = 4`, `1.25u = 5`, `1.5u = 6`, `1.75u = 7`, `2u = 8`, `2.25u = 9`, `2.75u = 11`, `6.25u = 25`), with multi-row keys (`NumpadAdd`, `NumpadEnter`) using native CSS Grid `rowSpan: 2`.
- Eliminates flexbox rounding drift and negative-margin hacks.
- Verified automatically by `src/domain/keyboard/layouts.test.ts`, which checks every cell across all 4 layouts (`full`, `tkl`, `75`, `60`) for zero overlaps and exact bounds.

### 2. Pure Immutable Diagnostic Engine
`src/domain/diagnostics/engine.ts` owns all state transitions (`applyKeyDown`, `applyKeyUp`, `releaseAllKeys`, `resetSession`, `computeSummary`):
- Ignores OS key-repeat events while a key is depressed.
- Computes hold duration (`ms`) on release and backfills the matching event trace entry.
- Detects switch chatter when a key re-actuates within `< 50 ms` of its previous release.
- Recovers cleanly from stuck keys on window `blur` or tab `visibilitychange`.

### 3. Per-Keycap Render Isolation
`Keycap` is wrapped in `React.memo` and accepts only primitive props (`isActive`, `isTested`, `hasChatter`, `pressCount`, `label`, `subLabel`, grid coordinates). Pressing a single switch updates only that keycap and the live readout rather than re-rendering the entire 104-key DOM.

### 4. Accessible Theme & Keyboard Capture Seams
- **Theme Controller:** Syncs `<meta name="color-scheme">` and `localStorage` with a tiny inline FOUC-prevention script in `index.html`, following a two-state override model that returns to OS tracking when toggled back.
- **Safe Capture:** Default mode prevents scroll/browser hijacks on keys like `Space`, `Arrow*`, and `F1–F12` while keeping `Tab` free for WCAG 2.1.2 keyboard navigation. Users testing `Tab`/`Enter`/`Space` directly can opt into **Keys locked** capture mode from the header.
