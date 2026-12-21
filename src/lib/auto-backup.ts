import { mkdir, readdir, stat, unlink, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "./prisma";

let started = false;

async function dumpAll() {
  return {
    exportedAt: new Date().toISOString(),
    note: "Otomatik yedek (yönetici hesapları hariç)",
    settings: await prisma.setting.findMany(),
    categories: await prisma.category.findMany(),
    products: await prisma.product.findMany(),
    customers: await prisma.customer.findMany(),
    orders: await prisma.order.findMany(),
    orderItems: await prisma.orderItem.findMany(),
    orderStatusLogs: await prisma.orderStatusLog.findMany(),
    coupons: await prisma.coupon.findMany(),
    reviews: await prisma.review.findMany(),
    expenses: await prisma.expense.findMany(),
    brands: await prisma.brand.findMany(),
    ads: await prisma.ad.findMany(),
    supportTickets: await prisma.supportTicket.findMany(),
  };
}

async function run() {
  try {
    const dir = path.join(process.cwd(), "backups");
    await mkdir(dir, { recursive: true });
    const files = (await readdir(dir)).filter((f) => f.startsWith("auto-") && f.endsWith(".json")).sort();
    let due = true;
    if (files.length) {
      const st = await stat(path.join(dir, files[files.length - 1]));
      due = Date.now() - st.mtimeMs > 7 * 24 * 3600 * 1000;
    }
    if (!due) return;
    const data = await dumpAll();
    const name = `auto-${new Date().toISOString().slice(0, 10)}.json`;
    await writeFile(path.join(dir, name), JSON.stringify(data));
    const all = (await readdir(dir)).filter((f) => f.startsWith("auto-") && f.endsWith(".json")).sort();
    while (all.length > 4) {
      const f = all.shift()!;
      await unlink(path.join(dir, f)).catch(() => {});
    }
  } catch {}
}

export function startAutoBackup() {
  if (started) return;
  started = true;
  void run();
  const id = setInterval(() => void run(), 6 * 3600 * 1000);
  (id as unknown as { unref?: () => void }).unref?.();
}
