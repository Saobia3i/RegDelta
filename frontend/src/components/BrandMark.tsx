type BrandMarkSize = "sm" | "md" | "lg";

/**
 * Vector brand mark: shield/delta emblem plus a live-text wordmark.
 * The emblem uses currentColor for the outline and the brand-red token for
 * the delta; the wordmark uses theme text tokens, so it works in both themes.
 * Decorative by default: callers supply the accessible name where needed.
 */
export default function BrandMark({
  size = "md",
  className = "",
}: {
  size?: BrandMarkSize;
  className?: string;
}) {
  return (
    <span
      className={`rd-brand rd-brand--${size}${className ? ` ${className}` : ""}`}
      aria-hidden="true"
    >
      <svg
        className="rd-brand__emblem"
        viewBox="0 0 48 48"
        fill="none"
        focusable="false"
      >
        <path
          className="rd-brand__shield"
          d="M24 3.5 42 9.5V24c0 10.6-7.2 17.9-18 21C13.2 41.9 6 34.6 6 24V9.5L24 3.5Z"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          className="rd-brand__delta"
          d="M13.5 33 24 13.5 34.5 33M18.8 26.5h10.4"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="rd-brand__word">
        <span className="rd-brand__reg">Reg</span>
        <span className="rd-brand__delta-text">Delta</span>
      </span>
    </span>
  );
}
