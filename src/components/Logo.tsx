import Link from "next/link";
import { LOGO_ASPECT, LOGO_MARK_SHAPES, LOGO_VIEWBOX } from "@/lib/logo";

/** The mark, sized by tile width in px. Shapes live in src/lib/logo.tsx (shared with the share images). */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      className="gt-mark"
      width={size}
      height={Math.round(size * LOGO_ASPECT)}
      viewBox={LOGO_VIEWBOX}
      aria-hidden="true"
      focusable="false"
    >
      {LOGO_MARK_SHAPES}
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
