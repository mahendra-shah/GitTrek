/**
 * The GitTrek mark: three work-in-progress nodes whose paths converge on one merge point.
 *
 * Single source of truth for the shapes. It is plain JSX (no hooks, no Next imports) so the same
 * array renders in React components AND in Satori (next/og) share images, which run on the edge.
 *
 * Coordinates are for a 32×35 viewBox: a 32×32 gold tile plus a 3px darker underside.
 * Static copies that cannot import this file (public/banner.svg, src/app/icon.svg,
 * src/app/apple-icon.png) are drawn from the same coordinates. Update them together.
 */

export const LOGO_VIEWBOX = "0 0 32 35";
export const LOGO_ASPECT = 35 / 32;

export const LOGO_COLORS = {
  tile: "#fbbf24",
  underside: "#b45309",
  ink: "#3b1d00",
  merge: "#fff7d6",
} as const;

export const LOGO_MARK_SHAPES = [
  <rect key="under" y="3" width="32" height="32" rx="8" fill={LOGO_COLORS.underside} />,
  <rect key="tile" width="32" height="32" rx="8" fill={LOGO_COLORS.tile} />,
  <rect key="shine" x="3" y="2" width="26" height="9" rx="5" fill="#fff" opacity=".28" />,
  <path key="paths" d="M9 9 16 16M23 9 16 16M16 16v8" stroke={LOGO_COLORS.ink} strokeWidth="2.6" strokeLinecap="square" fill="none" />,
  <rect key="n1" x="6" y="6" width="6" height="6" fill={LOGO_COLORS.ink} />,
  <rect key="n2" x="20" y="6" width="6" height="6" fill={LOGO_COLORS.ink} />,
  <rect key="n3" x="13" y="21" width="6" height="6" fill={LOGO_COLORS.ink} />,
  <rect key="merge" x="13.2" y="13.2" width="5.6" height="5.6" fill={LOGO_COLORS.merge} stroke={LOGO_COLORS.ink} strokeWidth="1.6" transform="rotate(45 16 16)" />,
];

/** Ready-made <svg> for share images and cards. `size` is the tile width in px. */
export function logoMarkSvg(size: number) {
  return (
    <svg width={size} height={Math.round(size * LOGO_ASPECT)} viewBox={LOGO_VIEWBOX}>
      {LOGO_MARK_SHAPES}
    </svg>
  );
}
