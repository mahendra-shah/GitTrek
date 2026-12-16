"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Find issues", match: (p: string) => p === "/", className: "" },
  { href: "/badges", label: "Badges", match: (p: string) => p.startsWith("/badges"), className: "" },
  { href: "/guide", label: "Guide", match: (p: string) => p.startsWith("/guide"), className: "gt-hide-sm" },
] as const;

export function NavTabs() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main navigation" className="gt-nav">
      {TABS.map(({ href, label, match, className }) => (
        <Link
          key={href}
          href={href}
          aria-current={match(pathname) ? "page" : undefined}
          className={`gt-nav-link ${className}`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
