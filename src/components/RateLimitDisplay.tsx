"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

type RateLimitInfo = {
  limit: number;
  remaining: number;
  reset: number;
  source?: "user" | "bot";
};

type RateLimitResponse = {
  activeSearchLimit?: RateLimitInfo;
  resources?: {
    search?: RateLimitInfo;
    graphql?: RateLimitInfo;
  };
};

export function RateLimitDisplay() {
  const { data } = useQuery<RateLimitResponse | null>({
    queryKey: ["rateLimit"],
    queryFn: async () => {
      const res = await fetch("/api/github/rate-limit");
      if (!res.ok) return null;
      return res.json();
    },
    // Poll every 90 s — the only source of truth, no longer overwritten by search results
    staleTime: 90 * 1000,
    refetchInterval: 90 * 1000,
  });

  const rl: RateLimitInfo | undefined = data?.activeSearchLimit ?? data?.resources?.search;

  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    if (!rl?.reset) return;

    const tick = () => {
      const s = Math.max(0, Math.round(rl.reset - Date.now() / 1000));
      setTimeLeft(s);
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [rl?.reset]);

  const [isHovered, setIsHovered] = useState(false);

  if (!rl) return null;

  const isLow = rl.remaining < rl.limit * 0.2;
  const isUser = rl.source === "user";

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div
      style={{ position: "relative", display: "flex", alignItems: "center" }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
    >
      <button
        type="button"
        aria-describedby={isHovered ? "gt-rl-tip" : undefined}
        className="gt-mono"
        style={{
          display: "inline-flex", alignItems: "center", gap: 7, height: 30,
          background: "var(--gt-header-rl-bg)", border: "1px solid var(--gt-header-rl-border)",
          borderRadius: 999, padding: "0 11px", fontSize: 12, cursor: "help",
          color: "var(--gt-header-rl-text)", fontVariantNumeric: "tabular-nums",
        }}
      >
        <span style={{
          width: 7, height: 7, borderRadius: "50%", flexShrink: 0,
          background: isLow ? "var(--gt-primary)" : "var(--gt-safe-text)",
        }} />
        <span>
          <strong style={{ fontWeight: 600, color: isLow ? "var(--gt-primary-text)" : "var(--gt-text)" }}>
            {rl.remaining.toLocaleString()}
          </strong>
          {isUser ? "/hr" : " searches"}
        </span>
        {timeLeft !== null && rl.remaining < rl.limit && timeLeft > 0 && (
          <span style={{ color: "var(--gt-text-subtle)" }}>· {formatTime(timeLeft)}</span>
        )}
      </button>

      {isHovered && (
        <div id="gt-rl-tip" role="tooltip" style={{
          position: "absolute", top: "100%", right: 0, marginTop: 10,
          width: 290, padding: "14px 16px", background: "var(--gt-card)",
          border: "1px solid var(--gt-border-strong)", borderRadius: 12,
          boxShadow: "var(--gt-shadow-pop)",
          fontSize: 12, color: "var(--gt-text-muted)",
          zIndex: 9999, pointerEvents: "none", lineHeight: 1.55,
          animation: "gt-fade-in 0.15s ease-out"
        }}>
          <strong style={{ color: "var(--gt-text)", display: "block", marginBottom: 6, fontSize: 13 }}>
            {isUser ? "Your GitHub API quota" : "Guest search quota"}
          </strong>
          {isUser ? (
            <>
              You have <strong>{rl.remaining.toLocaleString()}</strong> of {rl.limit.toLocaleString()} GraphQL requests left this hour.
            </>
          ) : (
            <>
              <strong>{rl.remaining}</strong> of {rl.limit} shared guest searches remain.
              <div style={{ marginTop: 8, padding: "8px 10px", background: "var(--gt-surface)", borderRadius: 8 }}>
                Sign in with GitHub for your own 5,000 requests/hr.
              </div>
            </>
          )}
          {timeLeft !== null && timeLeft > 0 && (
            <div style={{ marginTop: 8 }}>
              Resets in <span className="gt-mono" style={{ color: "var(--gt-primary-text)", fontWeight: 600 }}>{formatTime(timeLeft)}</span>.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
