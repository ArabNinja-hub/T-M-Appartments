/**
 * Builds a static brochure export of the public site into ./out for GitHub Pages.
 *
 * GitHub Pages has no Node runtime, database, Server Actions, or API routes.
 * This script temporarily moves server-only route directories out of src/app,
 * builds against a fresh isolated seed database, writes Pages metadata files,
 * and ALWAYS restores the full-stack routes in a finally block.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const appDir = path.join(root, "src", "app");
const stashRoot = path.join(root, ".pages-stash");
const stashAppDir = path.join(stashRoot, "app");

const repoSlug = process.env.GITHUB_REPOSITORY?.split("/")[1] || "T-M-Appartments";
const owner = (process.env.GITHUB_REPOSITORY_OWNER || "arabninja-hub").toLowerCase();
const basePath = (process.env.PAGES_BASE_PATH ?? `/${repoSlug}`).replace(/\/+$/, "");
const siteUrl = (
  process.env.PAGES_SITE_URL ||
  (basePath ? `https://${owner}.github.io${basePath}` : `https://${owner}.github.io`)
).replace(/\/+$/, "");

const STASH_RELATIVE_PATHS = [
  "admin",
  "api",
  "uploads",
  "robots.ts",
  "sitemap.ts",
  "(site)/[...catchAll]",
  "(site)/enquire/confirmation",
];

const STATIC_CONFIRMATION_PAGE = `import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export const metadata = {
  title: "Enquiry Handoff",
  robots: { index: false, follow: false },
};

export default function StaticConfirmationInfoPage() {
  return (
    <section className="py-20 sm:py-28">
      <Container className="max-w-2xl text-center">
        <p className="eyebrow text-brass-deep">Direct enquiry handoff</p>
        <h1 className="mt-4 font-serif text-4xl font-medium text-charcoal sm:text-5xl">
          Send your stay request directly to our team.
        </h1>
        <p className="mt-5 text-[15px] leading-relaxed text-stone">
          On this static preview host, enquiries are handed off straight to WhatsApp or email rather
          than stored in an online inbox with reference numbers. Start a new request below and
          we&apos;ll prepare your message for you.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/enquire" withArrow>Start a Booking Enquiry</ButtonLink>
          <ButtonLink href="/accommodation" variant="secondary">View Apartments</ButtonLink>
        </div>
      </Container>
    </section>
  );
}
`;

const moved = [];
let confirmationReplaced = false;

function restore() {
  if (confirmationReplaced) {
    rmSync(path.join(appDir, "(site)", "enquire", "confirmation"), { recursive: true, force: true });
    confirmationReplaced = false;
  }
  for (let i = moved.length - 1; i >= 0; i -= 1) {
    const { from, to } = moved[i];
    if (existsSync(from)) {
      mkdirSync(path.dirname(to), { recursive: true });
      renameSync(from, to);
    }
  }
  rmSync(stashRoot, { recursive: true, force: true });
}

try {
  rmSync(stashRoot, { recursive: true, force: true });
  mkdirSync(stashAppDir, { recursive: true });

  for (const rel of STASH_RELATIVE_PATHS) {
    const source = path.join(appDir, rel);
    const target = path.join(stashAppDir, rel);
    if (!existsSync(source)) continue;
    mkdirSync(path.dirname(target), { recursive: true });
    renameSync(source, target);
    moved.push({ from: target, to: source });
  }

  const staticConfirmationDir = path.join(appDir, "(site)", "enquire", "confirmation");
  mkdirSync(staticConfirmationDir, { recursive: true });
  writeFileSync(path.join(staticConfirmationDir, "page.tsx"), STATIC_CONFIRMATION_PAGE, "utf8");
  confirmationReplaced = true;

  const env = {
    ...process.env,
    GITHUB_PAGES: "1",
    PAGES_BASE_PATH: basePath || "/",
    NEXT_PUBLIC_SITE_URL: siteUrl,
    TM_DATA_DIR: path.join(stashRoot, "fresh-data"),
    TM_SQLITE_PATH: "",
    RATE_LIMIT_BYPASS_TOKEN: "",
    NEXT_PUBLIC_SUPABASE_URL: "",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
    SUPABASE_SERVICE_ROLE_KEY: "",
    RESEND_API_KEY: "",
  };

  console.log(`[build:pages] Exporting static site for ${siteUrl} (basePath: "${basePath}")`);
  const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
  const result = spawnSync(process.execPath, [nextBin, "build"], {
    cwd: root,
    env,
    stdio: "inherit",
  });
  if (result.status !== 0) {
    process.exitCode = result.status ?? 1;
  } else {
    const outDir = path.join(root, "out");
    writeFileSync(path.join(outDir, ".nojekyll"), "", "utf8");
    writeFileSync(
      path.join(outDir, "robots.txt"),
      `User-agent: *\nAllow: /\nDisallow: ${basePath}/enquire/confirmation\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      "utf8",
    );

    const accommodationOut = path.join(outDir, "accommodation");
    const apartmentSlugs = existsSync(accommodationOut)
      ? readdirSync(accommodationOut, { withFileTypes: true })
          .filter((entry) => entry.isDirectory())
          .map((entry) => entry.name)
          .sort()
      : [];
    const sitemapPaths = [
      "",
      "/accommodation",
      ...apartmentSlugs.map((slug) => `/accommodation/${slug}`),
      "/gallery",
      "/about",
      "/contact",
      "/enquire",
      "/privacy",
    ];
    const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapPaths
      .map((p) => `  <url><loc>${siteUrl}${p}/</loc></url>`)
      .join("\n")}\n</urlset>\n`;
    writeFileSync(path.join(outDir, "sitemap.xml"), sitemapXml, "utf8");
    console.log(`[build:pages] Static export written to ${outDir}`);
  }
} finally {
  restore();
}
