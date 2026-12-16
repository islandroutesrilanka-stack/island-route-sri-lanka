import type { MetadataRoute } from "next";
import { siteUrl as base } from "@/lib/site";

/*
  Paths with no public value:
  - /admin is the dashboard, behind auth.
  - /api is server routes (cron, revalidation, admin JSON).
  - /review is the review form we send to past guests. It is also `noindex`.

  `/review$` matches the form and nothing else. A bare "/review" would also
  block /reviews, which 308s to /about#reviews and should stay followable.
  Google and Bing support `$`; a crawler that doesn't will simply not block
  /review, and the page's `noindex` still keeps it out of the index.
*/
const PRIVATE = ["/admin", "/admin/", "/api/", "/review$", "/review/"];

/*
  AI search and citation crawlers, named explicitly. A crawler obeys only the
  most specific group that matches it, so a named group must repeat the
  disallow list rather than inherit it from "*". Allowing these is a choice:
  it lets ChatGPT, Perplexity, Claude, Gemini and Copilot read the public
  pages and /llms.txt, and so quote our prices and routes accurately.
*/
const AI_CRAWLERS = [
  "OAI-SearchBot", // ChatGPT search index
  "ChatGPT-User", // ChatGPT fetching a page a user asked about
  "GPTBot", // OpenAI training
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Google-Extended", // Gemini (a robots token, not a crawler; AI Overviews follow Googlebot, covered by "*")
  "Applebot-Extended",
  "Bingbot", // Bing index, which also feeds Copilot and ChatGPT search
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      {
        userAgent: AI_CRAWLERS,
        allow: ["/", "/llms.txt", "/llms-full.txt"],
        disallow: PRIVATE,
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
