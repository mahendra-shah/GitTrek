import type { Metadata } from "next";
import { BadgeDashboard } from "@/components/BadgeDashboard";
import { UserLookup } from "@/components/UserLookup";
import { getToken } from "@/lib/auth/adapter";
import { fetchUnifiedBadgeData, resolveBotTokenForBadges } from "@/lib/github/fetch-unified-badges";
import {
  badgeResultsFromUnifiedApi,
  pickTopBadgeForOpenGraph,
  TIER_LABELS,
} from "@/lib/github/badges";
import { getSiteOrigin } from "@/lib/site-url";
import { GitHubIcon } from "@/components/icons";
import { Award, Heart } from "lucide-react";
import { SPONSOR_URL } from "@/lib/site-copy";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ user?: string }>;
};

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const user = params.user;
  
  if (!user) {
    return {
      title: "My GitHub Badges — GitTrek",
      description: "Track your progress toward GitHub achievement badges. See exactly how many more PRs, stars, and discussion answers you need.",
      alternates: { canonical: "/badges" },
    };
  }

  const origin = await getSiteOrigin();
  const ogParams = new URLSearchParams({
    user,
    badge: "pullShark",
    tier: "0",
    current: "0",
    pct: "0",
  });

  const token = resolveBotTokenForBadges();
  if (token) {
    try {
      const json = await fetchUnifiedBadgeData(token, user);
      const results = badgeResultsFromUnifiedApi(json);
      const top = pickTopBadgeForOpenGraph(results);
      const tr = top.tierResult;
      ogParams.set("badge", top.key);
      ogParams.set("tier", String(tr.tier));
      ogParams.set("current", String(tr.current));
      ogParams.set("pct", String(tr.percentToNext));
      if (tr.nextThreshold !== null) {
        ogParams.set("next", String(tr.nextThreshold));
      } else {
        ogParams.delete("next");
      }
      if (!tr.isMaxed && tr.tier < 4 && tr.tier > 0) {
        ogParams.set("nextTier", TIER_LABELS[tr.tier + 1]);
      }
    } catch {
      /* keep defaults — OG still renders */
    }
  }

  const ogImageUrl = `${origin}/api/og/badge?${ogParams.toString()}`;

  return {
    title: `${user}'s GitHub Badges`,
    description: `Check ${user}'s progress toward GitHub achievement badges on GitTrek. Track your own badges too!`,
    alternates: { canonical: `/badges?user=${user}` },
    robots: { index: true, follow: true },
    openGraph: {
      title: `${user}'s GitHub Badges 🏅`,
      description: `Check ${user}'s progress toward GitHub achievement badges on GitTrek. Track your own badges too!`,
      images: [{
        url: ogImageUrl,
        width: 1200,
        height: 630,
      }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${user}'s GitHub Badges 🏅`,
      description: `Check ${user}'s progress toward GitHub achievement badges on GitTrek.`,
      images: [ogImageUrl],
    },
  };
}

async function getSignedInUser(): Promise<string | null> {
  try {
    const token = await getToken();
    if (!token) return null;
    const res = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "GitTrek",
      },
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.login ?? null;
  } catch {
    return null;
  }
}

export default async function BadgesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const signedInUser = await getSignedInUser();

  const targetUsername = params.user ?? signedInUser ?? null;
  // GitHub logins are case-insensitive; a guest with no target is never "own profile".
  const isOwnProfile = !!signedInUser && !!targetUsername && targetUsername.toLowerCase() === signedInUser.toLowerCase();

  const title = isOwnProfile
    ? "Your GitHub badges"
    : targetUsername ? `${targetUsername}'s GitHub badges` : "GitHub badge tracker";

  return (
    <main id="main-content" className="gt-page">
      <div className="gt-page-narrow">
        <header>
          <span className="gt-eyebrow">
            <Award size={13} aria-hidden="true" style={{ color: "var(--gt-primary-text)" }} />
            Pull Shark · Starstruck · Galaxy Brain · YOLO
          </span>
          <h1 className="gt-page-title">{title}</h1>
          <p className="gt-page-sub">
            Live progress toward GitHub achievements, calculated from public activity. See exactly how many
            more merged PRs, stars or accepted answers you need for the next tier.
          </p>
        </header>

        <UserLookup initialUsername={targetUsername ?? ""} signedInUser={signedInUser} />

        {!targetUsername && (
          <div className="gt-state-card">
            <span className="gt-empty-icon" aria-hidden="true"><Award size={20} /></span>
            <h2>Track your GitHub badges</h2>
            <p>Sign in to see your own badge progress, or enter any GitHub username above to look up a public profile.</p>
            <a href="/api/auth/login" className="gt-btn gt-btn--primary">
              <GitHubIcon size={14} /> Sign in with GitHub
            </a>
          </div>
        )}

        {targetUsername && <BadgeDashboard username={targetUsername} isOwnProfile={isOwnProfile} />}

        <aside className="gt-panel gt-sponsor-card" aria-label="Support GitTrek">
          <span className="gt-sponsor-card-icon" aria-hidden="true"><Heart size={18} /></span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <strong>Want the Public Sponsor badge?</strong>
            <span>Sponsor GitTrek on GitHub. It keeps the tool free and earns you the achievement on your profile.</span>
          </div>
          <a href={SPONSOR_URL} target="_blank" rel="noopener noreferrer" className="gt-sponsor-btn" style={{ marginTop: 0 }}>
            <Heart size={14} aria-hidden="true" /> Sponsor
          </a>
        </aside>

        {!signedInUser && targetUsername && (
          <div className="gt-sticky-cta">
            <div>
              <strong>Which badges do you have?</strong>
              <span>Sign in to track your own GitHub achievements.</span>
            </div>
            <a href="/api/auth/login" className="gt-btn gt-btn--primary">
              <GitHubIcon size={14} /> Check my badges
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
