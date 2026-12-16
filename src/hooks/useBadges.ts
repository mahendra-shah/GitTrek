"use client";

import { useQuery } from "@tanstack/react-query";
import { badgeResultsFromUnifiedApi, type BadgeResult } from "@/lib/github/badges";
import type { UnifiedBadgeApiJson } from "@/lib/github/fetch-unified-badges";

/** Why a badge lookup failed, so the UI can show the right state instead of a generic error. */
export type BadgeErrorKind = "not_found" | "auth" | "rate" | "error";

export class BadgeFetchError extends Error {
  constructor(public kind: BadgeErrorKind) {
    super(kind);
  }
}

const HOUR = 60 * 60 * 1000;

export const badgesQueryKey = (username: string) => ["badges", username.toLowerCase()] as const;

async function fetchBadges(username: string): Promise<BadgeResult[]> {
  const res = await fetch(`/api/github/badges?username=${encodeURIComponent(username)}`);
  if (!res.ok) {
    const kind: BadgeErrorKind =
      res.status === 404 ? "not_found" : res.status === 401 ? "auth" : res.status === 429 ? "rate" : "error";
    throw new BadgeFetchError(kind);
  }
  return badgeResultsFromUnifiedApi((await res.json()) as UnifiedBadgeApiJson);
}

/**
 * Public badge progress for a GitHub user. Shared by the header XP bar and the Trophy room,
 * cached for an hour (and persisted to localStorage by the app's query persister).
 */
export function useBadges(username: string | null | undefined) {
  return useQuery<BadgeResult[], BadgeFetchError>({
    queryKey: badgesQueryKey(username ?? ""),
    queryFn: () => fetchBadges(username as string),
    enabled: !!username,
    staleTime: HOUR,
    gcTime: 24 * HOUR,
    // Retrying a 404/401 just burns API quota; only retry unexpected errors once.
    retry: (count, err) => err.kind === "error" && count < 1,
  });
}
