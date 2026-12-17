import type { NextConfig } from "next";

/** Host of the Cloudflare R2 bucket's public URL. Same fallback as src/lib/imageHost.ts. */
const r2Host = (() => {
  try {
    return new URL(
      process.env.NEXT_PUBLIC_R2_PUBLIC_URL || "https://img.somnathdwarkatourpackage.com"
    ).hostname;
  } catch {
    return "";
  }
})();

const nextConfig: NextConfig = {
  // Compress assets using Gzip / Brotli
  compress: true,
  // One trailing-slash convention; Next 301s the non-slash variant (SOP §3).
  trailingSlash: true,
  // The slash redirect itself runs in src/proxy.ts (Next's same two rules), so
  // the Claude connector can answer at /mcp without a slash: MCP clients strip
  // it from the connector URL and do not follow redirects.
  skipTrailingSlashRedirect: true,
  // /sitemap.xml, /sitemap and /guides read every published CMS doc at build;
  // with all workers hitting MongoDB at once they pass Next's 60s default.
  staticPageGenerationTimeout: 180,
  // Tree-shake icon barrels to their per-icon modules so the home page ships
  // (and hydrates) less JS — Script Evaluation is the top main-thread cost.
  experimental: {
    optimizePackageImports: ["lucide-react", "react-icons", "date-fns"],
    // Build workers. Unset = Next's default (CPU count - 1). Set NEXT_BUILD_CPUS
    // (e.g. 2) on a machine low on memory: each worker renders pages in parallel
    // and a full set can run out of memory ("Zone Allocation failed").
    cpus: Number(process.env.NEXT_BUILD_CPUS) || undefined,
    // Not inlineCss: the sitewide stylesheet is ~360 KB raw / 45 KB gzipped and
    // Next inlines it twice (a <style> tag + the RSC payload), which grew the
    // home HTML by ~700 KB and cost more than the request it saves.
  },
  images: {
    // WebP only. AVIF encoding is several times heavier on CPU and threads, and
    // on Hostinger the optimizer's encoders count against the plan's process
    // limit. R2 photos skip the optimizer altogether (src/components/shared/Img.tsx).
    formats: ["image/webp"],
    // Required allowlist in Next 16. 75 is the default; 60 is for the
    // above-the-fold home cards (ChooseYourJourney) that load with the hero.
    qualities: [60, 75],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days cache for optimized images
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      // Cloudflare R2. Img serves these unoptimized; listing them keeps a plain
      // next/image pointed at R2 working too.
      ...(r2Host ? [{ protocol: "https" as const, hostname: r2Host }] : []),
      {
        protocol: "https",
        hostname: "**.r2.dev",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "**.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "images.openai.com",
      },
      {
        protocol: "https",
        hostname: "**.toiimg.com",
      },
      {
        protocol: "https",
        hostname: "i.redd.it",
      },
      {
        protocol: "https",
        hostname: "www.adotrip.com",
      },
      {
        protocol: "https",
        hostname: "www.revv.co.in",
      },
    ],
  },
  async rewrites() {
    return [
      // OAuth discovery for the /mcp/ connector (claude.ai): the standard
      // well-known addresses are served by src/app/mcp/oauth (see
      // src/lib/mcp/oauth.ts). /.well-known/ paths are exempt from the
      // trailing-slash redirect, so both spellings are listed.
      { source: "/.well-known/oauth-protected-resource", destination: "/mcp/oauth/resource/" },
      { source: "/.well-known/oauth-protected-resource/:path*", destination: "/mcp/oauth/resource/" },
      { source: "/.well-known/oauth-authorization-server", destination: "/mcp/oauth/metadata/" },
      { source: "/.well-known/oauth-authorization-server/:path*", destination: "/mcp/oauth/metadata/" },
    ];
  },
  async redirects() {
    // 301 legacy paths to the SOP canonical URL scheme (SOP §3).
    return [
      {
        source: "/tour-packages",
        destination: "/somnath-dwarka-tour-package/",
        permanent: true,
      },
      {
        source: "/tour-packages/:duration/:slug",
        destination: "/somnath-dwarka-tour-package/:slug/",
        permanent: true,
      },
      { source: "/somnath-tour-package", destination: "/somnath/", permanent: true },
      { source: "/somnath-tour-package/:path*", destination: "/somnath/:path*/", permanent: true },
      { source: "/dwarka-tour-package", destination: "/dwarka/", permanent: true },
      { source: "/dwarka-tour-package/:path*", destination: "/dwarka/:path*/", permanent: true },
      { source: "/blog", destination: "/guides/", permanent: true },
      { source: "/blog/:slug", destination: "/guides/:slug/", permanent: true },
      { source: "/services", destination: "/somnath-dwarka-taxi-service/", permanent: true },
      // Legacy 404 URLs reported in Ubersuggest audit (with :path* to match slash & non-slash variants)
      { source: "/best-places-to-visit-in-dwarka/:path*", destination: "/dwarka/places/", permanent: true },
      { source: "/best-diu-tourist-attractions-for-nature-history-lovers/:path*", destination: "/diu/", permanent: true },
      { source: "/guides/how-to-reach/:path*", destination: "/dwarka/how-to-reach-dwarka/", permanent: true },
      { source: "/guides/places-to-visit/:path*", destination: "/somnath/places/", permanent: true },
      { source: "/somnath/places-to-visit/:path*", destination: "/somnath/places/", permanent: true },
      { source: "/gujarat/:path*", destination: "/gujarat-tour-packages/", permanent: true },
      { source: "/kutch/:path*", destination: "/kutch-tour-package/", permanent: true },
      { source: "/sasan-gir/:path*", destination: "/gir/", permanent: true },
      { source: "/sasan gir/:path*", destination: "/gir/", permanent: true },
      // The 2–5 day plans under /plan/itinerary/ moved to their package pages
      // (lib/links.ts itineraryRedirect); the folder itself has no page.
      { source: "/plan/itinerary", destination: "/plan/", permanent: true },
      // Old /tours/ product URLs (linked from older guides) land on the package.
      { source: "/tours/2-days-dwarka-tour-package/:path*", destination: "/somnath-dwarka-tour-package/2-days-1-night/", permanent: true },
      { source: "/tours/7-days-saurashtra-darshan-tour/:path*", destination: "/gujarat-tour-packages/saurashtra-darshan/", permanent: true },
      // Cab routes moved under the taxi hub to match the URL map, which defines
      // no root-level -taxi URL. Old root paths 301 to their nested canonical.
      // [^/]+ is load-bearing: `.*-taxi` would also match the nested path and
      // redirect it onto itself.
      {
        source: "/:route([^/]+-taxi)",
        destination: "/somnath-dwarka-taxi-service/:route/",
        permanent: true,
      },
    ];
  },
  async headers() {
    const isStaging = process.env.NEXT_PUBLIC_SITE_ENV === "staging";
    const securityHeaders = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains; preload",
      },
    ];
    // Staging noindex header (SOP §15) — belt-and-braces with robots.ts.
    if (isStaging) {
      securityHeaders.push({ key: "X-Robots-Tag", value: "noindex, nofollow" });
    }
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
