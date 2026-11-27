import { revalidatePath } from "next/cache";
import { getDb } from "@/db";

/**
 * Bumps a lightweight monotonic version token in SQLite and invalidates
 * Next.js server caches so open tabs and fresh navigations reflect changes immediately.
 */
export function bumpRealtimeVersion(): string {
  const version = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  try {
    const db = getDb();
    db.prepare(
      `INSERT INTO site_settings (key, value, updated_at) VALUES ('realtime_version', ?, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`
    ).run(version);
  } catch {
    // Ignore DB errors if called during static edge cases
  }
  try {
    revalidatePath("/", "layout");
  } catch {
    // revalidatePath may throw outside request context
  }
  return version;
}
