import { MetadataRoute } from "next";

const SITE_URL = "https://www.tierloom.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // ── Main crawlers ────────────────────────────────────────────────────
      {
        userAgent: ["Googlebot", "Bingbot", "Slurp", "DuckDuckBot", "Baiduspider", "YandexBot"],
        allow: "/",
        disallow: [
          "/api/",
          "/dashboard/",
          "/settings/",
          "/workspace/",
          "/admin/",
          "/_next/",
          "/private/",
        ],
      },
      // ── GPTBot (OpenAI / ChatGPT) — allow for AI referral traffic ────────
      {
        userAgent: "GPTBot",
        allow: ["/", "/brands", "/creators", "/pricing", "/about", "/blog", "/features"],
        disallow: ["/api/", "/dashboard/", "/settings/", "/admin/", "workspace/"],
      },
      // ── Google-Extended (Gemini, AI Overviews) ───────────────────────────
      {
        userAgent: "Google-Extended",
        allow: ["/", "/brands", "/creators", "/pricing", "/about", "/blog"],
        disallow: ["/api/", "/dashboard/", "/settings/"],
      },
      // ── Claude / Anthropic ───────────────────────────────────────────────
      {
        userAgent: "ClaudeBot",
        allow: ["/", "/brands", "/creators", "/pricing", "/about", "/blog"],
        disallow: ["/api/", "/dashboard/", "/settings/", "/admin/", "workspace/"],
      },
      // ── All other bots — general allow ──────────────────────────────────
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/dashboard/",
          "/settings/",
          "/admin/",
          "workspace/",
          "/_next/",
          "/private/",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}