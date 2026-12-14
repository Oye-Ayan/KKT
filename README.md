# KKT — Keyboard Key Tester

<p align="center">
  <img src="docs/assets/github-banner.png" alt="KKT — Precision Keyboard Key Tester and Switch Diagnostic Bench" width="100%" />
</p>

<p align="center">
  <strong>Client-side hardware diagnostic bench for testing physical keyboard switches, N-Key Rollover, hold latency, and mechanical switch chatter.</strong>
</p>

<p align="center">
  <a href="https://oye-ayan.github.io/KKT/">Live Instrument</a> ·
  <a href="docs/ARCHITECTURE.md">Architecture</a> ·
  <a href="#development">Development</a> ·
  <a href="LICENSE">MIT License</a>
</p>

---

## Capabilities

- **Exact ANSI Form Factors:** Switch cleanly between **Full-Size (104)**, **Tenkeyless (87)**, **Compact 75% (84)**, and **Minimal 60% (61)** decks built on mathematical quarter-unit (`0.25u`) CSS Grid geometry with zero overlap at any viewport size.
- **OS Legend Parity:** Toggle between **Windows** and **macOS** legends (`Win`/`Opt ⌥`, `Alt`/`Cmd ⌘`, `Enter`/`Return`, `Backspace`/`Delete`).
- **Switch Chatter & Latency Telemetry:** Measures per-key hold duration (`ms`), tracks minimum release-to-repress bounce intervals, and flags switch chatter under `50 ms`.
- **Peak Rollover (NKRO) & Hardware LEDs:** Live simultaneous key counter, peak rollover tracking, board coverage progress, and physical lock indicators (`NUM`, `CAPS`, `SCR`).
- **Tactile Acoustics & Capture Lock:** Optional zero-asset Web Audio mechanical switch click synthesizer (muted by default) and opt-in full Capture Lock for safely testing `Tab`, `Enter`, and `Space` without violating WCAG keyboard-trap safeguards.
- **Dual Studio Hardware Theme:** Respects OS `prefers-color-scheme` out of the box with a FOUC-free two-state toggle between Cool Anodized Light and Obsidian Dark modes.
- **Portable Reports:** Export complete diagnostic sessions locally as **TXT**, **JSON**, or **CSV**. Zero network calls, zero telemetry.

## Architecture

KKT follows **Clean Architecture** with deep, framework-agnostic domain modules behind explicit seams. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full module graph and invariants.

```text
src/
├── domain/          # Pure, zero-dependency ANSI layouts, key normalization, diagnostic engine, and report formatters
├── application/     # Ports (Clock, Audio, FileDownload, ThemeController) and React session orchestration hook
├── infrastructure/  # Browser adapters (Web Audio synthesizer, key/blur listener, Blob exporter, color-scheme sync)
└── presentation/    # Dual Studio Hardware React 19 + Tailwind CSS v4 + Motion UI components
```

## Development

```bash
# Install dependencies
npm install

# Run local dev server (http://localhost:3000)
npm run dev

# Typecheck
npm run typecheck

# Run unit & layout geometry test suite
npm test

# Build production bundle
npm run build
```

## License

MIT © [Ayan Khan](https://github.com/Oye-Ayan)
