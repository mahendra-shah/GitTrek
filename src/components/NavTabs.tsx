"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SPONSOR_URL } from "@/lib/site-copy";

export const NAV_TABS = [
  { href: "/", label: "Quest board", short: "Quests", icon: "⚔️", match: (p: string) => p === "/" },
  { href: "/badges", label: "Trophy room", short: "Trophies", icon: "🏆", match: (p: string) => p.startsWith("/badges") },
  { href: "/guide", label: "Guide", short: "Guide", icon: "📜", match: (p: string) => p.startsWith("/guide") },
] as const;

export function NavTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main navigation" className="gt-nav">
      {NAV_TABS.map(({ href, label, icon, match }) => (
        <Link key={href} href={href} aria-current={match(pathname) ? "page" : undefined} className="gt-nav-link">
          <span className="gt-ico" aria-hidden="true">{icon}</span>
          {label}
        </Link>
      ))}
    </nav>
  );
}

/** Bottom navigation on phones (the header nav is hidden there). */
export function TabBar() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main navigation" className="gt-tabbar">
      {NAV_TABS.map(({ href, short, icon, match }) => (
        <Link key={href} href={href} aria-current={match(pathname) ? "page" : undefined}>
          <span aria-hidden="true">{icon}</span>
          <span>{short}</span>
        </Link>
      ))}
      <a href={SPONSOR_URL} target="_blank" rel="noopener noreferrer">
        <span aria-hidden="true">💖</span>
        <span>Sponsor</span>
      </a>
    </nav>
  );
}
