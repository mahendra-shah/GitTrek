/** Shared JSX for homepage OG / Twitter cards (Satori). Night palette + the GitTrek mark. */
import { logoMarkSvg } from "@/lib/logo";

const CARDS = [
  { repo: "acme/design-system", title: "Add keyboard shortcuts to the command palette", pill: "● Open · no PRs", rarity: "RARE", pillBg: "rgba(74,222,128,0.12)", pillBorder: "rgba(74,222,128,0.35)", pillColor: "#4ADE80" },
  { repo: "orbit-labs/cli", title: "Support YAML config files", pill: "Contested · 2 rivals", rarity: "EPIC", pillBg: "rgba(251,113,133,0.12)", pillBorder: "rgba(251,113,133,0.35)", pillColor: "#FB7185" },
  { repo: "northwind/api", title: "Fix flaky retry test on Windows", pill: "In progress · draft PR", rarity: "COMMON", pillBg: "rgba(251,191,36,0.12)", pillBorder: "rgba(251,191,36,0.35)", pillColor: "#FCD34D" },
];

export function HomeOgImage() {
  return (
    <div
      style={{
        display: "flex",
        width: 1200,
        height: 630,
        background: "#0E0B1F",
        fontFamily: '"Inter", "Helvetica Neue", Arial, sans-serif',
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          right: -120,
          top: -140,
          width: 640,
          height: 640,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(139,92,246,0.45) 0%, transparent 65%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -100,
          bottom: -160,
          width: 480,
          height: 480,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(253,224,71,0.18) 0%, transparent 65%)",
        }}
      />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingLeft: 56,
          paddingRight: 32,
          width: 560,
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 28 }}>
          {logoMarkSvg(60)}
          <span style={{ fontSize: 44, fontWeight: 800, color: "#ffffff", letterSpacing: "-0.03em" }}>
            Git<span style={{ color: "#FDE047" }}>Trek</span>
          </span>
        </div>
        <div
          style={{
            fontSize: 40,
            fontWeight: 800,
            color: "#ECE9FF",
            lineHeight: 1.12,
            letterSpacing: "-0.02em",
            marginBottom: 16,
          }}
        >
          {"Don't get sniped on GitHub issues."}
        </div>
        <div
          style={{
            fontSize: 22,
            fontWeight: 500,
            color: "rgba(184,178,224,0.9)",
            lineHeight: 1.45,
            maxWidth: 480,
          }}
        >
          Turn open issues into quests, check each for rival PRs, and level up your real GitHub badges.
        </div>
        <div
          style={{
            marginTop: 28,
            fontSize: 15,
            fontWeight: 700,
            color: "#FDE047",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          Quest board · Trophy room · Free & open source
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 14,
          flex: 1,
          paddingRight: 48,
          paddingLeft: 16,
        }}
      >
        {CARDS.map((card) => (
          <div
            key={card.title}
            style={{
              display: "flex",
              flexDirection: "column",
              padding: "14px 18px",
              borderRadius: 14,
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1, minWidth: 0 }}>
                <span style={{ fontSize: 12, color: "rgba(184,178,224,0.7)", fontWeight: 600 }}>
                  {card.repo} · {card.rarity}
                </span>
                <span style={{ fontSize: 17, fontWeight: 700, color: "#ECE9FF" }}>{card.title}</span>
              </div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  padding: "5px 10px",
                  borderRadius: 8,
                  background: card.pillBg,
                  border: `1px solid ${card.pillBorder}`,
                  color: card.pillColor,
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                {card.pill}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
