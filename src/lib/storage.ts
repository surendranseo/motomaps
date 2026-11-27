import fs from "node:fs";
import path from "node:path";

let storageInitialized = false;

export function getStorageRoot(): string | null {
  const root = process.env.STORAGE_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || "";
  return root.trim() ? path.resolve(root.trim()) : null;
}

export function getDataDir(): string {
  const root = getStorageRoot();
  return root ? path.join(root, "data") : path.resolve(process.cwd(), "data");
}

export function getUploadsRoot(): string {
  const root = getStorageRoot();
  return root ? path.join(root, "uploads") : path.resolve(process.cwd(), "public", "uploads");
}

function copyDirMissing(srcDir: string, destDir: string) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirMissing(srcPath, destPath);
    } else if (!fs.existsSync(destPath)) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

/**
 * On platforms with an external persistent volume (e.g. Railway Volumes),
 * initializes the empty volume on first boot from the repository's bundled DB and uploads.
 */
export function ensurePersistentStorageSeeded() {
  if (storageInitialized) return;
  storageInitialized = true;

  const dataDir = getDataDir();
  const uploadsDir = getUploadsRoot();
  fs.mkdirSync(dataDir, { recursive: true });
  fs.mkdirSync(uploadsDir, { recursive: true });

  if (!getStorageRoot()) return;

  const targetDb = path.join(dataDir, "motormap.db");
  const bundledDb = path.resolve(process.cwd(), "data", "motormap.db");
  if (!fs.existsSync(targetDb) && fs.existsSync(bundledDb)) {
    fs.copyFileSync(bundledDb, targetDb);
  }

  const bundledUploads = path.resolve(process.cwd(), "public", "uploads");
  copyDirMissing(bundledUploads, uploadsDir);
}
