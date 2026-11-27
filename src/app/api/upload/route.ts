import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";
import { getCurrentUser } from "@/lib/auth";
import { ensurePersistentStorageSeeded, getUploadsRoot } from "@/lib/storage";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/jpg"]);
const ALLOWED_FOLDERS = new Set(["vehicles", "dealers", "businesses", "districts", "blog"]);

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please log in to upload images." }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") || "vehicles");
    const folder = ALLOWED_FOLDERS.has(folderRaw) ? folderRaw : "vehicles";

    if (folder === "districts" && user.role !== "admin") {
      return NextResponse.json({ error: "Only administrators can upload district landmark images." }, { status: 403 });
    }

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: "Unsupported format. Upload JPG, PNG, or WebP images only." }, { status: 400 });
    }

    if (file.size > 6 * 1024 * 1024) {
      return NextResponse.json({ error: "Image exceeds 6 MB limit." }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const inputBuffer = Buffer.from(arrayBuffer);

    ensurePersistentStorageSeeded();
    const uploadDir = path.join(getUploadsRoot(), folder);
    fs.mkdirSync(uploadDir, { recursive: true });

    const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.webp`;
    const destPath = path.join(uploadDir, filename);

    const dims = folder === "districts" ? { width: 1280, height: 720 } : { width: 1200, height: 900 };
    await sharp(inputBuffer)
      .rotate()
      .resize(dims.width, dims.height, { fit: folder === "districts" ? "cover" : "inside", withoutEnlargement: true })
      .webp({ quality: 84 })
      .toFile(destPath);

    return NextResponse.json({
      filePath: `/uploads/${folder}/${filename}`,
      width: dims.width,
      height: dims.height,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Image upload failed." }, { status: 500 });
  }
}
