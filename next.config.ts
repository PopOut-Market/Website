import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";
import { shouldAllowIndexing } from "./lib/deploy-context";

/** Expo and Next use different public env prefixes; map Expo vars so the browser bundle can read Supabase settings from `.env`. */
const supabaseUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

// Inline the single public verification file at build time. Edge middleware has no filesystem.
const publicDir = join(__dirname, "public");
const baiduFile = readdirSync(publicDir).find((name) =>
  /^baidu_verify_codeva-[A-Za-z0-9_-]+\.html$/.test(name),
);

const nextConfig: NextConfig = {
  experimental: { globalNotFound: true },
  // Pin the Turbopack workspace root to this app. A stray package-lock.json in a
  // parent/home directory makes Next 16 infer the wrong root and fail to resolve
  // `tailwindcss` from the CSS `@import`. This forces the correct project root.
  turbopack: {
    root: __dirname,
  },
  env: {
    BAIDU_VERIFICATION_PATH: baiduFile ? "/" + baiduFile.slice(0, -5) : "",
    BAIDU_VERIFICATION_BODY: baiduFile ? readFileSync(join(publicDir, baiduFile), "utf8") : "",
    NEXT_PUBLIC_SUPABASE_URL: supabaseUrl,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: supabaseAnonKey,
  },
  // Allow phone/tablet access to Next dev resources over LAN.
  // Add your machine's current LAN IP when Next blocks /_next/* from that host (HMR, fonts).
  // `cloudflared tunnel --url http://127.0.0.1:3000` gives a random *.trycloudflare.com
  // host for phones on networks that keep devices apart; without it the page never hydrates.
  allowedDevOrigins: [
    "localhost",
    "127.0.0.1",
    "192.168.0.2",
    "192.168.0.75",
    "*.trycloudflare.com",
  ],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  // Baseline security headers (defense-in-depth). These do not change how pages
  // render for visitors or how crawlers read content. A full Content-Security-
  // Policy is intentionally deferred (needs testing against inline JSON-LD,
  // Supabase, and Leaflet tile hosts).
  async redirects() {
    const base = "/admin-super/dashboard";
    return Object.entries({
      users: "trust/users",
      appeals: "content/appeals",
      reports: "content/reports",
      moderation: "content/moderation",
      "reward-review": "content/review",
      "content-review": "content/review",
    }).map(([oldPath, newPath]) => ({
      source: base + "/" + oldPath,
      destination: base + "/" + newPath,
      permanent: false,
    }));
  },
  async headers() {
    return [
      {
        source: "/api/admin/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store" }],
      },
      // App-association files. Netlify sets these too (see netlify.toml, which
      // additionally exempts them from the apex -> www redirect); these entries
      // give `next dev` / `next start` the same Content-Type so the files can be
      // verified locally. `apple-app-site-association` has no extension, so
      // without this it is served as application/octet-stream and Apple rejects it.
      {
        source: "/.well-known/apple-app-site-association",
        headers: [{ key: "Content-Type", value: "application/json" }],
      },
      {
        source: "/.well-known/assetlinks.json",
        headers: [{ key: "Content-Type", value: "application/json" }],
      },
      {
        source: "/:path*",
        headers: [
          ...(shouldAllowIndexing() ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), browsing-topics=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

// Dedicated share-link previews use the mobile staging project.
if (
  process.env.CONTEXT === "deploy-preview" &&
  ["20", "21"].includes(process.env.REVIEW_ID ?? "")
) {
  const url = process.env.SHARE_SUPABASE_URL?.trim();
  const key = process.env.SHARE_SUPABASE_ANON_KEY?.trim();
  const site = process.env.DEPLOY_PRIME_URL;
  if (
    url !== "https://yywerlbmbhckfvfoyfif.supabase.co" ||
    !key ||
    site !==
      `https://deploy-preview-${process.env.REVIEW_ID}--glittery-queijadas-6dd48c.netlify.app`
  ) {
    throw new Error("Missing share preview staging configuration");
  }
  const claims = JSON.parse(Buffer.from(key.split(".")[1] || "", "base64url").toString());
  if (claims.role !== "anon" || claims.ref !== "yywerlbmbhckfvfoyfif") {
    throw new Error("Share preview requires the staging anonymous key");
  }
  nextConfig.env = {
    ...nextConfig.env,
    EXPO_PUBLIC_SUPABASE_URL: url,
    EXPO_PUBLIC_SUPABASE_ANON_KEY: key,
    NEXT_PUBLIC_SUPABASE_URL: url,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: key,
    NEXT_PUBLIC_SITE_URL: site,
  };
}
