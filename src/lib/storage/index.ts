import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { getBackendMode } from "@/lib/env";
import { getDataDir } from "@/lib/db/local/connection";

const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB

interface SignatureRule {
  mime: string;
  ext: string;
  matches: (buf: Buffer) => boolean;
}

const ALLOWED_SIGNATURES: SignatureRule[] = [
  {
    mime: "image/jpeg",
    ext: "jpg",
    matches: (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  {
    mime: "image/png",
    ext: "png",
    matches: (b) => b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  },
  {
    mime: "image/webp",
    ext: "webp",
    matches: (b) => b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP",
  },
  {
    mime: "image/avif",
    ext: "avif",
    matches: (b) => b.length > 12 && b.toString("ascii", 4, 8) === "ftyp" && ["avif", "avis"].includes(b.toString("ascii", 8, 12)),
  },
];

export interface StoredImage {
  url: string;
  storagePath: string;
  mime: string;
}

export function getLocalUploadsDir(): string {
  return path.join(getDataDir(), "uploads");
}

/**
 * Validates file size, declared MIME and magic bytes (prevents SVG/HTML polyglot uploads).
 */
export async function validateAndStoreImage(file: File): Promise<StoredImage> {
  if (file.size <= 0) throw new Error("The selected file is empty.");
  if (file.size > MAX_FILE_BYTES) throw new Error("Images must be 8 MB or smaller.");

  const buffer = Buffer.from(await file.arrayBuffer());
  const rule = ALLOWED_SIGNATURES.find((r) => r.mime === file.type && r.matches(buffer));
  if (!rule) {
    throw new Error("Unsupported image file. Upload a genuine JPG, PNG, WebP or AVIF photograph (SVG is not permitted).");
  }

  const filename = `${randomUUID()}.${rule.ext}`;

  if (getBackendMode() === "supabase") {
    const { getSupabaseAdmin } = await import("@/lib/db/supabase/admin");
    const supabase = getSupabaseAdmin();
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "property-images";
    const year = new Date().getFullYear();
    const storagePath = `apartments/${year}/${filename}`;
    const { error } = await supabase.storage.from(bucket).upload(storagePath, buffer, {
      contentType: rule.mime,
      upsert: false,
      cacheControl: "31536000",
    });
    if (error) throw new Error(`Image upload failed: ${error.message}`);
    const { data } = supabase.storage.from(bucket).getPublicUrl(storagePath);
    return { url: data.publicUrl, storagePath, mime: rule.mime };
  }

  const uploadsDir = getLocalUploadsDir();
  await mkdir(uploadsDir, { recursive: true });
  await writeFile(path.join(uploadsDir, filename), buffer, { flag: "wx" });
  return { url: `/uploads/${filename}`, storagePath: filename, mime: rule.mime };
}

export async function deleteStoredImage(publicUrl: string): Promise<void> {
  if (publicUrl.startsWith("/uploads/")) {
    const filename = path.basename(publicUrl);
    if (!/^[a-f0-9-]+\.(jpg|png|webp|avif)$/.test(filename)) return;
    try {
      await unlink(path.join(getLocalUploadsDir(), filename));
    } catch {
      // File may already be removed; ignore.
    }
    return;
  }
  if (getBackendMode() === "supabase" && publicUrl.includes("/storage/v1/object/public/")) {
    try {
      const { getSupabaseAdmin } = await import("@/lib/db/supabase/admin");
      const bucket = process.env.SUPABASE_STORAGE_BUCKET || "property-images";
      const marker = `/storage/v1/object/public/${bucket}/`;
      const idx = publicUrl.indexOf(marker);
      if (idx >= 0) {
        const storagePath = decodeURIComponent(publicUrl.slice(idx + marker.length));
        await getSupabaseAdmin().storage.from(bucket).remove([storagePath]);
      }
    } catch (error) {
      console.error("[storage] Failed to delete Supabase object:", error);
    }
  }
}
