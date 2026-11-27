import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { ensurePersistentStorageSeeded, getUploadsRoot } from "@/lib/storage";

const MIME_BY_EXT: Record<string, string> = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".gif": "image/gif",
};

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: segments } = await context.params;
    const cleanSegments = (segments || []).filter(Boolean);
    if (cleanSegments.length === 0 || cleanSegments.some((s) => s === ".." || s.includes("\\"))) {
      return NextResponse.json({ error: "Invalid file path" }, { status: 400 });
    }

    ensurePersistentStorageSeeded();
    const uploadsRoot = getUploadsRoot();
    const targetPath = path.resolve(uploadsRoot, ...cleanSegments);
    if (!targetPath.startsWith(uploadsRoot + path.sep)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const buffer = await fs.readFile(targetPath);
    const ext = path.extname(targetPath).toLowerCase();
    const contentType = MIME_BY_EXT[ext] || "application/octet-stream";

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "Uploaded file not found" }, { status: 404 });
  }
}
