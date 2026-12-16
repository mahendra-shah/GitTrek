"use client";

import Link from "next/link";
import { LogOut } from "lucide-react";
import { NavTabs } from "./NavTabs";
import { RateLimitDisplay } from "./RateLimitDisplay";
import { GitHubIcon } from "./icons";
import { SITE_HEADER_CONTEXT } from "@/lib/site-copy";
import { useSession, type SessionUser } from "@/hooks/useSession";

export const REPO_URL = "https://github.com/mahendra-shah/GitTrek";

function initials(user: SessionUser) {
  if (user.name) return user.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  return user.login.slice(0, 2).toUpperCase();
}

export function Header({ children }: { children?: React.ReactNode }) {
  const { user, isLoading } = useSession();

  const authSection = user ? (
    <div className="gt-user">
      {user.avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.avatarUrl} alt="" className="gt-avatar" />
      ) : (
        <span className="gt-avatar gt-avatar--fallback" aria-hidden="true">{initials(user)}</span>
      )}
      <span className="gt-hide-sm">{user.login}</span>
      <a
        href="/api/auth/logout"
        className="gt-btn gt-btn--ghost gt-btn--sm gt-btn--icon"
        title="Sign out"
        aria-label={`Sign out ${user.login}`}
      >
        <LogOut size={15} />
      </a>
    </div>
  ) : !isLoading ? (
    <a href="/api/auth/login" className="gt-btn gt-btn--primary gt-btn--sm">
      <GitHubIcon size={14} />
      <span className="gt-hide-sm">Sign in with GitHub</span>
      <span className="gt-show-sm">Sign in</span>
    </a>
  ) : null;

  return (
    <header className="gt-header">
      <div className="gt-container gt-header-inner">
        <Link href="/" className="gt-logo" aria-label="GitTrek home">
          <picture>
            <source srcSet="/logo-light.svg" media="(prefers-color-scheme: dark)" />
            <img src="/logo-dark.svg" alt="" />
          </picture>
          <span className="gt-logo-text">Git<span className="gt-logo-accent">Trek</span></span>
        </Link>

        <p className="sr-only">{SITE_HEADER_CONTEXT}</p>

        <NavTabs />

        <div className="gt-header-actions">
          <div className="gt-hide-md">
            <RateLimitDisplay />
          </div>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="gt-btn gt-btn--ghost gt-btn--sm gt-hide-sm"
            title="GitTrek is open source. Star it on GitHub"
          >
            <GitHubIcon size={15} />
            <span>Star</span>
          </a>
          {authSection}
          {children}
        </div>
      </div>
    </header>
  );
}
