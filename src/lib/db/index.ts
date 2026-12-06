import { getBackendMode } from "@/lib/env";
import type { DataRepository } from "./types";

let localInstance: DataRepository | null = null;
let supabaseInstance: DataRepository | null = null;

/**
 * Returns the active repository.
 * - When all three Supabase keys are configured -> Supabase (Postgres + RLS).
 * - Otherwise -> local SQLite (node:sqlite) persisted under data/local.db.
 */
export async function getRepository(): Promise<DataRepository> {
  if (getBackendMode() === "supabase") {
    if (!supabaseInstance) {
      const { SupabaseRepository } = await import("./supabase/repository");
      supabaseInstance = new SupabaseRepository();
    }
    return supabaseInstance;
  }
  if (!localInstance) {
    const { LocalRepository } = await import("./local/repository");
    localInstance = new LocalRepository();
  }
  return localInstance;
}
