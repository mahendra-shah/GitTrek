"use client";

import { useEffect, useRef, useState } from "react";
import { type BadgeResult, type ShareableCardData, TIER_LABELS } from "@/lib/github/badges";
import { ShareBadgeModal } from "./ShareBadgeModal";

type Props = {
  badge: BadgeResult;
  loopUrl?: string | null;
  username: string;
  isHighlighted?: boolean;
  shareCardData: ShareableCardData;
};

const ACTION_LABEL: Partial<Record<BadgeResult["key"], string>> = {
  pullShark: "⚔️ Find quests",
  galaxyBrain: "🧠 Answer Q&A",
  starstruck: "🌟 Explore projects",
  yolo: "⚔️ Find quests",
  publicSponsor: "♥ Sponsor GitTrek to unlock",
};

function tierText(badge: BadgeResult): string {
  const { config, tierResult } = badge;
  if (config.trackable === "none") return "Hidden · not trackable";
  if (tierResult.tier === 0) return "Locked";
  if (config.tiers.length === 1) return "Unlocked";
  const label = TIER_LABELS[tierResult.tier];
  return tierResult.isMaxed ? `${label} · max tier` : `${label} · tier ${tierResult.tier} of ${config.tiers.length}`;
}

/** One GitHub achievement shown as a medal in the Trophy room. */
export function TrophyCard({ badge, loopUrl, username, isHighlighted, shareCardData }: Props) {
  const [shareOpen, setShareOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const { config, tierResult, key } = badge;
  const { tier, tierLabel, current, nextThreshold, needed, percentToNext, isMaxed } = tierResult;
  const trackable = config.trackable !== "none";
  const multiTier = config.tiers.length > 1;
  const isSponsor = key === "publicSponsor";
  const nextLabel = tier < 4 ? TIER_LABELS[tier + 1] : null;

  useEffect(() => {
    if (!isHighlighted) return;
    const t = setTimeout(() => ref.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 400);
    return () => clearTimeout(t);
  }, [isHighlighted]);

  const cls = [
    "gt-tro",
    !trackable && "gt-tro--locked",
    isSponsor && tier === 0 && "gt-tro--sponsor",
    isHighlighted && "gt-tro--highlight",
  ].filter(Boolean).join(" ");

  return (
    <article ref={ref} className={cls} aria-label={`${config.label}: ${tierText(badge)}`}>
      <div className="gt-tro-h">
        <span className={`gt-medal gt-medal--${trackable ? tier : 0}`} aria-hidden="true">
          {config.image && !imgFailed
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={config.image} alt="" loading="lazy" onError={() => setImgFailed(true)} />
            : config.emoji}
        </span>
        <div style={{ minWidth: 0 }}>
          <h3>{config.label}</h3>
          <span className={`gt-tier gt-px gt-tier--${trackable ? tier : 0}`}>{tierText(badge).toUpperCase()}</span>
        </div>
      </div>

      {trackable && multiTier && (
        <div className="gt-pips" aria-hidden="true">
          {config.tiers.map((_, i) => <i key={i} className={i < tier ? "on" : ""} />)}
        </div>
      )}

      {trackable ? (
        <div className="gt-tro-prog">
          <span>
            <b>{current.toLocaleString()}</b>
            {nextThreshold !== null && <> / {nextThreshold.toLocaleString()}</>} {config.contributionNoun}
          </span>
          {isMaxed
            ? <span style={{ color: "var(--gt-gold-text)" }}>Complete ✓</span>
            : nextLabel && <span>{needed.toLocaleString()} to {multiTier || tier > 0 ? nextLabel : "unlock"}</span>}
        </div>
      ) : (
        <p>{config.description}</p>
      )}

      {trackable && !isMaxed && multiTier && (
        <span className="gt-xpbar" role="progressbar" aria-valuenow={percentToNext} aria-valuemin={0} aria-valuemax={100} aria-label={`${percentToNext}% to ${nextLabel}`}>
          <i style={{ width: `${percentToNext}%` }} />
        </span>
      )}

      {(trackable && ((loopUrl && !isMaxed) || tier > 0)) && (
        <div className="gt-tro-acts">
          {loopUrl && !isMaxed && (
            <a
              href={loopUrl}
              {...(loopUrl.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={`gt-btn gt-btn--sm ${isSponsor ? "gt-btn--pink" : "gt-btn--primary"}`}
            >
              {ACTION_LABEL[key] ?? "⚔️ Find quests"}
            </a>
          )}
          {tier > 0 && (
            <button
              type="button"
              className="gt-btn gt-btn--secondary gt-btn--sm"
              onClick={() => setShareOpen(true)}
              aria-label={`Share ${config.label} badge`}
            >
              Share
            </button>
          )}
        </div>
      )}

      {config.caveat && (
        <details>
          <summary>What affects this calculation?</summary>
          <p>{config.caveat}</p>
        </details>
      )}

      {tier > 0 && (
        <ShareBadgeModal
          isOpen={shareOpen}
          onClose={() => setShareOpen(false)}
          badge={{
            key,
            label: config.label,
            tierLabel,
            tier,
            percent: percentToNext,
            current,
            next: nextThreshold,
            needed,
            emoji: config.emoji,
            image: config.image,
          }}
          username={username}
          shareCardData={shareCardData}
        />
      )}
    </article>
  );
}

export function TrophyCardSkeleton() {
  return (
    <div className="gt-tro" aria-hidden="true">
      <div className="gt-tro-h">
        <div className="gt-skel" style={{ width: 58, height: 58, borderRadius: "50%" }} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
          <div className="gt-skel" style={{ width: "55%", height: 14 }} />
          <div className="gt-skel" style={{ width: "35%", height: 10 }} />
        </div>
      </div>
      <div className="gt-skel" style={{ height: 6 }} />
      <div className="gt-skel" style={{ width: "70%", height: 12 }} />
    </div>
  );
}
