/**
 * Precision machined keycap monogram for KKT.
 * Simple geometric mark representing a physical keycap bezel + International Orange signal indicator.
 */
export function BrandMark({ size = 30 }: { readonly size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="7.5"
        fill="var(--bg-elevated)"
        stroke="var(--border-strong)"
        strokeWidth="1.25"
      />
      <rect
        x="4.5"
        y="4"
        width="23"
        height="21.5"
        rx="4.5"
        fill="var(--bg-recessed)"
        stroke="var(--border-subtle)"
        strokeWidth="1"
      />
      <path
        d="M11 10.5V19.5M11 15.2L16.2 10.5M13.4 13.2L17 19.5"
        stroke="var(--ink-primary)"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="22" cy="18.2" r="2.3" fill="var(--signal)" />
    </svg>
  );
}
