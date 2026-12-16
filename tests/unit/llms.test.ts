import { describe, it, expect } from "vitest";

import { GET as getLlms } from "../../src/app/llms.txt/route";
import { GET as getLlmsFull } from "../../src/app/llms-full.txt/route";
import robots from "../../src/app/robots";
import sitemap from "../../src/app/sitemap";
import { SITE_URL } from "../../src/lib/llms";
import { parseSearchParams } from "../../src/features/search/hooks/useUrlSync";
import { BADGE_CONFIG } from "../../src/lib/github/badges";

describe("llms.txt", () => {
  it("serves plain text with the llmstxt.org structure", async () => {
    const res = getLlms();
    expect(res.headers.get("content-type")).toContain("text/plain");
    const body = await res.text();
    expect(body.startsWith("# GitTrek\n")).toBe(true);
    expect(body).toMatch(/\n> .+/); // one-line summary blockquote
    for (const path of ["/about", "/guide", "/badges", "/llms-full.txt", "/sitemap.xml"]) {
      expect(body).toContain(`${SITE_URL}${path}`);
    }
  });

  it("full version extends the short one", async () => {
    const short = await getLlms().text();
    const full = await getLlmsFull().text();
    expect(full.startsWith(short)).toBe(true);
    expect(full.length).toBeGreaterThan(short.length);
  });

  it("states which badges are not trackable instead of claiming them", async () => {
    const full = await getLlmsFull().text();
    expect(full).toMatch(/Not trackable: Quickdraw and Pair Extraordinaire/);
    const tracked = full.split("Not trackable")[0];
    expect(tracked).not.toMatch(/- Quickdraw|- Pair Extraordinaire/);
  });

  it("badge thresholds match the app's badge definitions", async () => {
    const full = await getLlmsFull().text();
    const fmt = (n: number) => n.toLocaleString("en-US");
    for (const id of ["pullShark", "galaxyBrain", "starstruck"]) {
      const def = (BADGE_CONFIG as unknown as Record<string, { tiers: readonly number[] }>)[id];
      expect(def, `badge ${id} exists`).toBeDefined();
      expect(full).toContain(def.tiers.map(fmt).join(", "));
    }
  });

  it("every documented deep-link parameter is understood by the URL parser", async () => {
    const full = await getLlmsFull().text();
    const rows = [...full.matchAll(/^\| `([^|]+)` \|/gm)].flatMap((m) => m[1].split("`, `"));
    const params = rows.filter((r) => r !== "Parameter");
    expect(params.length).toBeGreaterThan(10);

    const query = new URLSearchParams({
      text: "x", languages: "Go", labels: "bug", age: "7", minStars: "10", maxStars: "20",
      minForks: "1", maxForks: "2", pushed: "3", org: "vercel", onlyOrgs: "true",
      noAssignee: "false", zeroComments: "true", active: "true", pairing: "true", discussions: "true",
    });
    const documented = new Set(params);
    for (const key of query.keys()) expect(documented.has(key), `${key} documented`).toBe(true);
    for (const key of documented) expect(query.has(key), `${key} is a real parameter`).toBe(true);
    expect(() => parseSearchParams(query)).not.toThrow();
  });
});

describe("robots and sitemap", () => {
  it("applies the same private-route rules to AI crawlers as to everyone", () => {
    const { rules, sitemap: map } = robots();
    const groups = Array.isArray(rules) ? rules : [rules];
    expect(map).toBe(`${SITE_URL}/sitemap.xml`);
    expect(groups.length).toBeGreaterThanOrEqual(2);
    for (const g of groups) {
      expect(g.allow).toContain("/");
      expect(g.disallow).toEqual(expect.arrayContaining(["/api/auth/", "/api/github/"]));
    }
    const agents = groups.flatMap((g) => g.userAgent ?? []);
    for (const bot of ["GPTBot", "OAI-SearchBot", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended", "Bingbot"]) {
      expect(agents).toContain(bot);
    }
  });

  it("sitemap lists the public pages with stable dates", () => {
    const first = sitemap();
    const urls = first.map((e) => e.url);
    expect(urls).toEqual(expect.arrayContaining([SITE_URL, `${SITE_URL}/about`, `${SITE_URL}/guide`, `${SITE_URL}/badges`]));
    const again = sitemap();
    expect(again.map((e) => String(e.lastModified))).toEqual(first.map((e) => String(e.lastModified)));
  });
});
