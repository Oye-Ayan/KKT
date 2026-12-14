export function FooterBar() {
  return (
    <footer
      className="mt-10 border-t"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <div className="mx-auto flex max-w-[1360px] flex-col justify-between gap-2 px-4 py-6 text-[12px] text-[var(--ink-muted)] sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <strong className="font-medium text-[var(--ink-secondary)]">KKT</strong>
          {' — '}
          100% client-side keyboard switch diagnostics. Zero tracking, zero network calls.
        </div>

        <div className="flex items-center gap-4 font-mono text-[11px]">
          <span>Built by Ayan Khan</span>
          <span aria-hidden="true">·</span>
          <a
            href="https://github.com/Oye-Ayan/KKT"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--ink-secondary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--ink-primary)]"
          >
            GitHub Repository
          </a>
          <span aria-hidden="true">·</span>
          <span>MIT License</span>
        </div>
      </div>
    </footer>
  );
}
