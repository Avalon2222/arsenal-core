import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self' https://api.web3forms.com${dev ? " ws:" : ""}`,
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
].join("; ");

/**
 * Pages are checked with the server on every visit and files under /_next never change, both by default.
 * These few sit in between: their addresses stay the same when they are replaced, so a browser keeps
 * them for a while and then fetches the new one behind the old one.
 */
const DAY = 24 * 60 * 60;
const keepFor = (days: number) => [{ key: "Cache-Control", value: `public, max-age=${days * DAY}, stale-while-revalidate=${30 * DAY}` }];

const config: NextConfig = {
  poweredByHeader: false,
  // The local development database is loaded at runtime, never bundled into the serverless functions.
  serverExternalPackages: ["@electric-sql/pglite"],
  reactStrictMode: true,
  images: { formats: ["image/avif", "image/webp"] },
  // The share image and favicon are drawn at build time with fonts from assets/og.
  outputFileTracingIncludes: { "/**": ["./assets/og/*"] },
  outputFileTracingExcludes: { "*": ["./node_modules/@electric-sql/pglite/**"] },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
        ],
      },
      { source: "/:folder(video|brands)/:file*", headers: keepFor(7) },
      { source: "/unduh/:file*", headers: keepFor(1) },
      { source: "/:icon(icon|apple-icon|favicon\\.ico|manifest\\.webmanifest)", headers: keepFor(1) },
    ];
  },
  async rewrites() {
    return [{ source: "/favicon.ico", destination: "/icon" }];
  },
};

export default config;
