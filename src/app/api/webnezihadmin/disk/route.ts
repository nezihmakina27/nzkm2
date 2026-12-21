import { NextResponse } from "next/server";
import { statfsSync, statSync, readdirSync } from "fs";
import path from "path";
import { requireAdmin } from "@/lib/auth";
import { startAutoBackup } from "@/lib/auto-backup";

export const dynamic = "force-dynamic";

function dirSize(p: string): number {
  try {
    let total = 0;
    for (const e of readdirSync(p, { withFileTypes: true })) {
      const full = path.join(p, e.name);
      if (e.isDirectory()) total += dirSize(full);
      else if (e.isFile()) total += statSync(full).size;
    }
    return total;
  } catch {
    return 0;
  }
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz işlem." }, { status: 401 });
  startAutoBackup();
  const root = process.cwd();
  let total = 0;
  let free = 0;
  try {
    const st: any = statfsSync(root);
    total = Number(st.blocks) * Number(st.bsize);
    free = Number(st.bavail) * Number(st.bsize);
  } catch {}
  const dbRel = (process.env.DATABASE_URL || "file:./prisma/dev.db").replace(/^file:/, "");
  const dbPath = path.isAbsolute(dbRel) ? dbRel : path.join(/*turbopackIgnore: true*/ root, dbRel);
  let dbSize = 0;
  try { dbSize = statSync(dbPath).size; } catch {}
  return NextResponse.json({
    total,
    free,
    used: total - free,
    dbSize,
    uploadsSize: dirSize(path.join(root, "public", "uploads")),
    nextSize: dirSize(path.join(root, ".next")),
  });
}
