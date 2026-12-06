/**
 * Custom next/image loader for static exports hosted under a subpath
 * (e.g. GitHub Pages project sites at https://<owner>.github.io/<repo>/).
 * Remote URLs (e.g. Supabase Storage) pass through unchanged.
 */
export default function subpathImageLoader({ src }: { src: string; width: number; quality?: number }): string {
  const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");
  if (basePath && src.startsWith("/") && !src.startsWith(`${basePath}/`)) {
    return `${basePath}${src}`;
  }
  return src;
}
