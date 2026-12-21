import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { requireAdmin } from "@/lib/auth";
import { sniffImageExt } from "@/lib/image-sniff";

export const runtime = "nodejs";

const ALLOWED = new Set(["jpg", "jpeg", "png", "gif", "webp", "bmp", "avif"]);

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });

  try {
    const form = await req.formData();
    const file = form.get("file") as File | null;
    if (!file) return NextResponse.json({ error: "Dosya yok." }, { status: 400 });
    if (!file.type.startsWith("image/")) return NextResponse.json({ error: "Sadece gorsel yuklenebilir." }, { status: 400 });
    if (file.size > 50 * 1024 * 1024) return NextResponse.json({ error: "Dosya 50MB'dan kucuk olmali." }, { status: 400 });

    const bytes = Buffer.from(await file.arrayBuffer());
    const ext = sniffImageExt(bytes);
    if (!ext || !ALLOWED.has(ext)) return NextResponse.json({ error: "Gecerli bir gorsel dosyasi degil (JPG/PNG/GIF/WEBP/BMP/AVIF)." }, { status: 400 });

    // Tahmin edilemez dosya adi (orijinal ad sızdırılmaz)
    const id = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}`;
    const originalName = `${id}.${ext === "jpeg" ? "jpg" : ext}`;

    const originalsDir = path.join(process.cwd(), "public", "uploads", "originals");
    const webDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(originalsDir, { recursive: true });
    await mkdir(webDir, { recursive: true });

    await writeFile(path.join(originalsDir, originalName), bytes);

    let webName = originalName;
    try {
      const sharp = (await import("sharp")).default;
      webName = `${id}.webp`;
      await sharp(bytes)
        .rotate()
        .resize({ width: 3840, height: 3840, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 95, effort: 5, smartSubsample: true })
        .toFile(path.join(webDir, webName));
    } catch {
      await writeFile(path.join(webDir, originalName), bytes);
      webName = originalName;
    }

    return NextResponse.json({
      ok: true,
      imageUrl: `/uploads/${webName}`,
      originalUrl: `/uploads/originals/${originalName}`,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Yukleme basarisiz." }, { status: 500 });
  }
}
