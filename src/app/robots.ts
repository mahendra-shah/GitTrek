import { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/llms";

/**
 * Social crawlers (Twitterbot, facebookexternalhit, LinkedInBot, etc.) must be able to fetch
 * /api/og/badge and /api/og/home to render link previews. Auth and the GitHub proxy stay private.
 */
const RULES = {
  allow: ["/", "/api/og/"],
  disallow: ["/api/auth/", "/api/github/"],
};

/**
 * AI search and assistant crawlers, listed explicitly so the intent is unambiguous.
 * "*" already allows them; a bot that has its own group ignores "*", so each group repeats RULES.
 */
const AI_CRAWLERS = [
  "GPTBot", // OpenAI training
  "OAI-SearchBot", // ChatGPT search index
  "ChatGPT-User", // ChatGPT fetching a page for a user
  "ClaudeBot", // Anthropic training
  "Claude-SearchBot", // Claude search index
  "Claude-User", // Claude fetching a page for a user
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended", // Gemini / Vertex grounding
  "Applebot-Extended",
  "Bingbot", // also feeds Copilot and ChatGPT search
  "DuckAssistBot",
  "CCBot", // Common Crawl, used by many open models
  "Bytespider",
  "meta-externalagent",
  "MistralAI-User",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", ...RULES },
      { userAgent: AI_CRAWLERS, ...RULES },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
