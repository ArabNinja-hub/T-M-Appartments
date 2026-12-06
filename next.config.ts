import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "1";
const rawBasePath = (process.env.PAGES_BASE_PATH ?? "/T-M-Appartments").trim();
const pagesBasePath = rawBasePath === "/" ? "" : rawBasePath.replace(/\/+$/, "");

const remoteImagePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [
  {
    protocol: "https",
    hostname: "*.supabase.co",
    pathname: "/storage/v1/object/public/**",
  },
];

const nextConfig: NextConfig = {
  // Allow Arena's proxied live-preview origins (*.e2b.app) for dev assets & Server Actions.
  allowedDevOrigins: ["*.e2b.app"],

  // Static brochure export for GitHub Pages (see scripts/build-pages.mjs).
  // Full-stack Node/Supabase deployments leave GITHUB_PAGES unset.
  ...(isGithubPages
    ? {
        output: "export" as const,
        trailingSlash: true,
        ...(pagesBasePath ? { basePath: pagesBasePath } : {}),
      }
    : {}),

  env: {
    NEXT_PUBLIC_STATIC_SITE: isGithubPages ? "1" : "0",
    NEXT_PUBLIC_BASE_PATH: isGithubPages ? pagesBasePath : "",
  },

  images: isGithubPages
    ? {
        // Custom loader satisfies static export AND prefixes local /images/* with basePath
        // (do not add unoptimized: true — Next ignores custom loaders when unoptimized is set).
        loader: "custom",
        loaderFile: "./src/lib/image-loader.ts",
        remotePatterns: remoteImagePatterns,
      }
    : {
        formats: ["image/avif", "image/webp"],
        remotePatterns: remoteImagePatterns,
      },

  ...(isGithubPages
    ? {}
    : {
        async headers() {
          return [
            {
              source: "/(.*)",
              headers: [
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
                { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
              ],
            },
            {
              source: "/admin/:path*",
              headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
            },
          ];
        },
      }),
};

export default nextConfig;
