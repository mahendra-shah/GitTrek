import Link from "next/link";

/**
 * GitTrek mark: three work-in-progress nodes whose paths converge on one merge point.
 * That is the product (spotting converging PRs) drawn as a tile, so it stays recognisable at 16px.
 * Flat colours only, no gradients/ids, so several copies on one page are valid HTML.
 */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      className="gt-mark"
      width={size}
      height={Math.round((size * 35) / 32)}
      viewBox="0 0 32 35"
      aria-hidden="true"
      focusable="false"
    >
      <rect y="3" width="32" height="32" rx="8" fill="#b45309" />
      <rect width="32" height="32" rx="8" fill="#fbbf24" />
      <rect x="3" y="2" width="26" height="9" rx="5" fill="#fff" opacity=".28" />
      <path d="M9 9 16 16M23 9 16 16M16 16v8" stroke="#3b1d00" strokeWidth="2.6" strokeLinecap="square" fill="none" />
      <rect x="6" y="6" width="6" height="6" fill="#3b1d00" />
      <rect x="20" y="6" width="6" height="6" fill="#3b1d00" />
      <rect x="13" y="21" width="6" height="6" fill="#3b1d00" />
      <rect x="13.2" y="13.2" width="5.6" height="5.6" fill="#fff7d6" stroke="#3b1d00" strokeWidth="1.6" transform="rotate(45 16 16)" />
    </svg>
  );
}

/** Mark plus two-tone pixel wordmark, as a link home. */
export function Logo() {
  return (
    <Link href="/" className="gt-logo" aria-label="GitTrek home">
      <LogoMark />
      <span className="gt-logo-word gt-logo-text" aria-hidden="true">
        GIT<span>TREK</span>
      </span>
    </Link>
  );
}
