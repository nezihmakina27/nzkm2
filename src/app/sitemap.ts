import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://nezihmakina27.com").replace(/\/$/, "");
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { path: "", changeFrequency: "daily" as const, priority: 1 },
    { path: "/urunler", changeFrequency: "daily" as const, priority: 0.9 },
    { path: "/shima", changeFrequency: "weekly" as const, priority: 0.9 },
    { path: "/stoll", changeFrequency: "weekly" as const, priority: 0.9 },
    { path: "/makina-yikama-bakim", changeFrequency: "weekly" as const, priority: 0.9 },
    { path: "/hakkimizda", changeFrequency: "monthly" as const, priority: 0.7 },
    { path: "/iletisim", changeFrequency: "monthly" as const, priority: 0.7 },
    { path: "/sss", changeFrequency: "monthly" as const, priority: 0.5 },
    { path: "/destek", changeFrequency: "monthly" as const, priority: 0.5 },
    { path: "/siparis-takip", changeFrequency: "monthly" as const, priority: 0.4 },
  ].map((r) => ({
    url: `${base}${r.path || "/"}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  try {
    const [products, categories] = await Promise.all([
      prisma.product.findMany({
        where: { active: true },
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
        take: 1000,
      }),
      prisma.category.findMany({
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
        take: 500,
      }),
    ]);

    const productRoutes: MetadataRoute.Sitemap = products
      .filter((p) => p.slug)
      .map((p) => ({
        url: `${base}/urunler/${p.slug}`,
        lastModified: p.updatedAt || now,
        changeFrequency: "weekly",
        priority: 0.8,
      }));

    const categoryRoutes: MetadataRoute.Sitemap = categories
      .filter((c) => c.slug)
      .map((c) => ({
        url: `${base}/urunler?category=${encodeURIComponent(c.slug)}`,
        lastModified: c.updatedAt || now,
        changeFrequency: "weekly",
        priority: 0.6,
      }));

    return [...staticRoutes, ...categoryRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}
