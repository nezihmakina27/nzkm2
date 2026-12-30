import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

function stamp() {
  const now = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}-${p(now.getHours())}${p(now.getMinutes())}`;
}

function csvEscape(v: unknown): string {
  const s = v === null || v === undefined ? "" : String(v);
  if (/[",\r\n;]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function parseDateRange(searchParams: URLSearchParams) {
  const mode = (searchParams.get("dateMode") || "all").toLowerCase() === "range" ? "range" : "all";
  const fromStr = (searchParams.get("from") || "").trim();
  const toStr = (searchParams.get("to") || "").trim();
  if (mode !== "range" || (!fromStr && !toStr)) {
    return { mode: "all" as const, from: "", to: "", fromDate: null as Date | null, toDate: null as Date | null, suffix: "tum-zamanlar" };
  }
  const fromDate = fromStr ? new Date(`${fromStr}T00:00:00.000`) : null;
  const toDate = toStr ? new Date(`${toStr}T23:59:59.999`) : null;
  const validFrom = fromDate && !Number.isNaN(fromDate.getTime()) ? fromDate : null;
  const validTo = toDate && !Number.isNaN(toDate.getTime()) ? toDate : null;
  if (!validFrom && !validTo) {
    return { mode: "all" as const, from: "", to: "", fromDate: null, toDate: null, suffix: "tum-zamanlar" };
  }
  const suffix = `${fromStr || "baslangic"}_${toStr || "bugun"}`;
  return { mode: "range" as const, from: fromStr, to: toStr, fromDate: validFrom, toDate: validTo, suffix };
}

function buildDateWhere(field: string, fromDate: Date | null, toDate: Date | null) {
  if (!fromDate && !toDate) return undefined;
  return {
    [field]: {
      ...(fromDate ? { gte: fromDate } : {}),
      ...(toDate ? { lte: toDate } : {}),
    },
  };
}

function parseCsvLine(line: string, sep: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQ) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') inQ = false;
      else cur += ch;
    } else if (ch === '"') {
      inQ = true;
    } else if (ch === sep) {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const scope = (searchParams.get("scope") || "full").toLowerCase();
  const format = (searchParams.get("format") || "json").toLowerCase();
  const range = parseDateRange(searchParams);
  const ts = stamp();
  const createdWhere = buildDateWhere("createdAt", range.fromDate, range.toDate);
  const expenseDateWhere = buildDateWhere("date", range.fromDate, range.toDate);
  const rangeMeta = { mode: range.mode, from: range.from || null, to: range.to || null };

  try {
    if (scope === "db") {
      const dbPath = path.join(process.cwd(), "prisma", "dev.db");
      const buf = await readFile(dbPath);
      return new NextResponse(buf, {
        status: 200,
        headers: {
          "Content-Type": "application/octet-stream",
          "Content-Disposition": `attachment; filename="nezih-veritabani-${ts}.db"`,
          "Cache-Control": "no-store",
        },
      });
    }

    if (scope === "stock") {
      const products = await prisma.product.findMany({
        where: createdWhere,
        include: { category: { select: { id: true, name: true, slug: true } } },
        orderBy: [{ catalogOrder: "asc" }, { name: "asc" }],
      });
      const stockRows = products.map((p) => ({
        id: p.id,
        sku: p.sku,
        name: p.name,
        brand: p.brand || "",
        category: p.category?.name || "",
        stock: p.stock,
        lowStockLimit: p.lowStockLimit,
        stockType: p.stockType,
        price: p.price,
        costPrice: p.costPrice,
        currency: p.currency,
        priceOriginal: p.priceOriginal,
        costOriginal: p.costOriginal,
        active: p.active,
        barcodes: p.barcodes,
      }));

      if (format === "csv") {
        const headers = [
          "SKU", "Ürün Adı", "Marka", "Kategori", "Stok", "Kritik Stok",
          "Birim", "Satış Fiyatı (TL)", "Maliyet (TL)", "Para Birimi",
          "Döviz Satış", "Döviz Maliyet", "Aktif",
        ];
        const lines = [
          headers.join(";"),
          ...stockRows.map((r) => [
            r.sku, r.name, r.brand, r.category, r.stock, r.lowStockLimit,
            r.stockType, r.price, r.costPrice, r.currency,
            r.priceOriginal, r.costOriginal, r.active ? "Evet" : "Hayır",
          ].map(csvEscape).join(";")),
        ];
        const bom = "\uFEFF" + lines.join("\r\n");
        return new NextResponse(bom, {
          status: 200,
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="yedek-stok-${range.suffix}-${ts}.csv"`,
            "Cache-Control": "no-store",
          },
        });
      }

      const payload = { version: 1, scope: "stock", dateRange: rangeMeta, exportedAt: new Date().toISOString(), count: stockRows.length, stock: stockRows };
      return new NextResponse(JSON.stringify(payload, null, 2), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Disposition": `attachment; filename="yedek-stok-${range.suffix}-${ts}.json"`,
          "Cache-Control": "no-store",
        },
      });
    }

    if (scope === "products") {
      const [categories, products] = await Promise.all([
        prisma.category.findMany({ orderBy: { order: "asc" } }),
        prisma.product.findMany({ where: createdWhere, orderBy: [{ catalogOrder: "asc" }, { createdAt: "desc" }] }),
      ]);
      const payload = {
        version: 1,
        scope: "products",
        dateRange: rangeMeta,
        exportedAt: new Date().toISOString(),
        counts: { categories: categories.length, products: products.length },
        categories,
        products,
      };
      return new NextResponse(JSON.stringify(payload, null, 2), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Disposition": `attachment; filename="yedek-urunler-${range.suffix}-${ts}.json"`,
          "Cache-Control": "no-store",
        },
      });
    }

    if (scope === "settings") {
      const rows = await prisma.setting.findMany({
        where: buildDateWhere("updatedAt", range.fromDate, range.toDate),
        orderBy: { key: "asc" },
      });
      const settingsMap: Record<string, string> = {};
      for (const r of rows) settingsMap[r.key] = r.value;
      const payload = {
        version: 1,
        scope: "settings",
        dateRange: rangeMeta,
        exportedAt: new Date().toISOString(),
        count: rows.length,
        settings: settingsMap,
      };
      return new NextResponse(JSON.stringify(payload, null, 2), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Disposition": `attachment; filename="yedek-ayarlar-${range.suffix}-${ts}.json"`,
          "Cache-Control": "no-store",
        },
      });
    }

    if (scope === "orders") {
      const [customers, orders, coupons] = await Promise.all([
        prisma.customer.findMany({ where: createdWhere, orderBy: { createdAt: "desc" } }),
        prisma.order.findMany({ where: createdWhere, include: { items: true, logs: true }, orderBy: { createdAt: "desc" } }),
        prisma.coupon.findMany({ where: createdWhere, orderBy: { createdAt: "desc" } }),
      ]);
      const payload = {
        version: 1,
        scope: "orders",
        dateRange: rangeMeta,
        exportedAt: new Date().toISOString(),
        counts: { customers: customers.length, orders: orders.length, coupons: coupons.length },
        customers,
        orders,
        coupons,
      };
      return new NextResponse(JSON.stringify(payload, null, 2), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Disposition": `attachment; filename="yedek-siparis-musteri-${range.suffix}-${ts}.json"`,
          "Cache-Control": "no-store",
        },
      });
    }

    if (scope === "finance") {
      const expenses = await prisma.expense.findMany({ where: expenseDateWhere, orderBy: { date: "desc" } });
      const payload = {
        version: 1,
        scope: "finance",
        dateRange: rangeMeta,
        exportedAt: new Date().toISOString(),
        count: expenses.length,
        expenses,
      };
      return new NextResponse(JSON.stringify(payload, null, 2), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Disposition": `attachment; filename="yedek-gelir-gider-${range.suffix}-${ts}.json"`,
          "Cache-Control": "no-store",
        },
      });
    }

    // Default: full backup (JSON)
    const [categories, products, customers, orders, coupons, reviews, expenses, settingRows, brands, ads, supportTickets] = await Promise.all([
      prisma.category.findMany({ orderBy: { order: "asc" } }),
      prisma.product.findMany({ where: createdWhere, orderBy: [{ catalogOrder: "asc" }, { createdAt: "desc" }] }),
      prisma.customer.findMany({ where: createdWhere, orderBy: { createdAt: "desc" } }),
      prisma.order.findMany({ where: createdWhere, include: { items: true, logs: true }, orderBy: { createdAt: "desc" } }),
      prisma.coupon.findMany({ where: createdWhere, orderBy: { createdAt: "desc" } }),
      prisma.review.findMany({ where: createdWhere, orderBy: { createdAt: "desc" } }),
      prisma.expense.findMany({ where: expenseDateWhere, orderBy: { date: "desc" } }),
      prisma.setting.findMany({ orderBy: { key: "asc" } }),
      prisma.brand.findMany({ orderBy: { order: "asc" } }),
      prisma.ad.findMany({ where: createdWhere, orderBy: { createdAt: "desc" } }),
      prisma.supportTicket.findMany({ where: createdWhere, orderBy: { createdAt: "desc" } }),
    ]);

    const settings: Record<string, string> = {};
    for (const r of settingRows) settings[r.key] = r.value;

    const payload = {
      version: 1,
      scope: "full",
      dateRange: rangeMeta,
      exportedAt: new Date().toISOString(),
      counts: {
        categories: categories.length,
        products: products.length,
        customers: customers.length,
        orders: orders.length,
        coupons: coupons.length,
        reviews: reviews.length,
        expenses: expenses.length,
        settings: settingRows.length,
        brands: brands.length,
        ads: ads.length,
        supportTickets: supportTickets.length,
      },
      categories,
      products,
      customers,
      orders,
      coupons,
      reviews,
      expenses,
      settings,
      brands,
      ads,
      supportTickets,
    };

    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="yedek-tam-sistem-${range.suffix}-${ts}.json"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Yedek oluşturulamadı" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const targetScope = (searchParams.get("scope") || "auto").toLowerCase();
  const format = (searchParams.get("format") || "json").toLowerCase();

  try {
    // CSV stock import
    if (format === "csv" || (req.headers.get("content-type") || "").includes("text/csv")) {
      const rawText = (await req.text()).replace(/^\uFEFF/, "");
      const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) {
        return NextResponse.json({ error: "CSV dosyasında içe aktarılacak satır bulunamadı." }, { status: 400 });
      }
      const sep = lines[0].includes(";") ? ";" : ",";
      const headers = parseCsvLine(lines[0], sep).map((h) => h.toLowerCase());
      const skuIdx = headers.findIndex((h) => h.includes("sku"));
      const stockIdx = headers.findIndex((h) => h === "stok" || h === "stock");
      const lowIdx = headers.findIndex((h) => h.includes("kritik") || h.includes("lowstock"));
      const priceIdx = headers.findIndex((h) => h.includes("satış") || h === "price");
      const costIdx = headers.findIndex((h) => h.includes("maliyet") || h === "costprice");
      if (skuIdx < 0 || stockIdx < 0) {
        return NextResponse.json({ error: "CSV başlıklarında SKU ve Stok sütunları bulunamadı." }, { status: 400 });
      }
      let updated = 0;
      for (let i = 1; i < lines.length; i++) {
        const cols = parseCsvLine(lines[i], sep);
        const sku = cols[skuIdx];
        const stockVal = Number(String(cols[stockIdx] || "").replace(",", "."));
        if (!sku || !Number.isFinite(stockVal)) continue;
        const data: Record<string, any> = { stock: Math.max(0, Math.round(stockVal)) };
        if (lowIdx >= 0 && cols[lowIdx] !== "") {
          const v = Number(String(cols[lowIdx]).replace(",", "."));
          if (Number.isFinite(v)) data.lowStockLimit = Math.max(0, Math.round(v));
        }
        if (priceIdx >= 0 && cols[priceIdx] !== "") {
          const v = Number(String(cols[priceIdx]).replace(",", "."));
          if (Number.isFinite(v) && v >= 0) data.price = v;
        }
        if (costIdx >= 0 && cols[costIdx] !== "") {
          const v = Number(String(cols[costIdx]).replace(",", "."));
          if (Number.isFinite(v) && v >= 0) data.costPrice = v;
        }
        const r = await prisma.product.updateMany({ where: { sku }, data });
        updated += r.count;
      }
      return NextResponse.json({ ok: true, message: `CSV içe aktarıldı: ${updated} ürün stoğu güncellendi.` });
    }

    const body = await req.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Geçersiz yedek dosyası." }, { status: 400 });
    }

    const allow = (section: string) => targetScope === "auto" || targetScope === "full" || targetScope === section;
    const restored: string[] = [];

    // 1. Categories
    if ((allow("products") || allow("categories")) && Array.isArray(body.categories) && body.categories.length > 0) {
      let count = 0;
      for (const c of body.categories) {
        if (!c?.slug || !c?.name) continue;
        await prisma.category.upsert({
          where: { slug: String(c.slug) },
          update: {
            name: String(c.name),
            description: c.description ?? null,
            icon: c.icon ?? null,
            image: c.image ?? null,
            order: Number(c.order) || 0,
          },
          create: {
            ...(c.id ? { id: String(c.id) } : {}),
            name: String(c.name),
            slug: String(c.slug),
            description: c.description ?? null,
            icon: c.icon ?? null,
            image: c.image ?? null,
            order: Number(c.order) || 0,
          },
        });
        count++;
      }
      // Second pass for parentId
      for (const c of body.categories) {
        if (c?.slug && c?.parentId) {
          const parentExists = await prisma.category.findUnique({ where: { id: String(c.parentId) }, select: { id: true } });
          if (parentExists) {
            await prisma.category.update({ where: { slug: String(c.slug) }, data: { parentId: parentExists.id } }).catch(() => {});
          }
        }
      }
      restored.push(`${count} kategori`);
    }

    // 2. Products
    if (allow("products") && Array.isArray(body.products) && body.products.length > 0) {
      let fallbackCat = await prisma.category.findFirst({ select: { id: true } });
      if (!fallbackCat) {
        fallbackCat = await prisma.category.create({ data: { name: "Genel", slug: "genel" }, select: { id: true } });
      }
      let count = 0;
      for (const p of body.products) {
        if (!p?.sku || !p?.slug || !p?.name) continue;
        let catId = fallbackCat.id;
        if (p.categoryId) {
          const found = await prisma.category.findUnique({ where: { id: String(p.categoryId) }, select: { id: true } });
          if (found) catId = found.id;
        }
        const data = {
          name: String(p.name),
          slug: String(p.slug),
          description: String(p.description || ""),
          price: Number(p.price) || 0,
          discountPercent: Number(p.discountPercent) || 0,
          costPrice: Number(p.costPrice) || 0,
          currency: String(p.currency || "USD"),
          priceOriginal: Number(p.priceOriginal) || 0,
          costOriginal: Number(p.costOriginal) || 0,
          stock: Math.max(0, Math.round(Number(p.stock) || 0)),
          lowStockLimit: Math.max(0, Math.round(Number(p.lowStockLimit) || 5)),
          brand: p.brand ?? null,
          featured: Boolean(p.featured),
          active: p.active !== undefined ? Boolean(p.active) : true,
          imageUrl: p.imageUrl ?? null,
          originalUrl: p.originalUrl ?? null,
          images: p.images ?? null,
          badgesJson: typeof p.badgesJson === "string" ? p.badgesJson : "[]",
          taxRate: Number(p.taxRate) || 0,
          stockType: String(p.stockType || "Adet"),
          catalogOrder: Number(p.catalogOrder) || 0,
          barcodes: typeof p.barcodes === "string" ? p.barcodes : "[]",
          categoryId: catId,
        };
        await prisma.product.upsert({
          where: { sku: String(p.sku) },
          update: data,
          create: { ...(p.id ? { id: String(p.id) } : {}), sku: String(p.sku), ...data },
        });
        count++;
      }
      restored.push(`${count} ürün`);
    }

    // 3. Stock (dedicated stock array)
    if (allow("stock") && Array.isArray(body.stock) && body.stock.length > 0) {
      let updated = 0;
      for (const item of body.stock) {
        const sku = typeof item?.sku === "string" ? item.sku : "";
        const id = typeof item?.id === "string" ? item.id : "";
        const stock = Number(item?.stock);
        if (!Number.isFinite(stock)) continue;
        const where = id ? { id } : sku ? { sku } : null;
        if (!where) continue;
        const patch: Record<string, any> = { stock: Math.max(0, Math.round(stock)) };
        if (Number.isFinite(Number(item?.lowStockLimit))) patch.lowStockLimit = Math.max(0, Math.round(Number(item.lowStockLimit)));
        if (Number.isFinite(Number(item?.price))) patch.price = Number(item.price);
        if (Number.isFinite(Number(item?.costPrice))) patch.costPrice = Number(item.costPrice);
        if (Number.isFinite(Number(item?.priceOriginal))) patch.priceOriginal = Number(item.priceOriginal);
        if (Number.isFinite(Number(item?.costOriginal))) patch.costOriginal = Number(item.costOriginal);
        const res = await prisma.product.updateMany({ where, data: patch });
        updated += res.count;
      }
      restored.push(`${updated} ürün stoğu`);
    }

    // 4. Settings
    if (allow("settings") && body.settings && typeof body.settings === "object" && !Array.isArray(body.settings)) {
      const entries = Object.entries(body.settings as Record<string, unknown>);
      let count = 0;
      for (const [key, val] of entries) {
        if (!key || typeof val !== "string") continue;
        await prisma.setting.upsert({
          where: { key },
          update: { value: val },
          create: { key, value: val },
        });
        count++;
      }
      restored.push(`${count} ayar`);
    }

    // 5. Customers
    if (allow("orders") && Array.isArray(body.customers) && body.customers.length > 0) {
      let count = 0;
      for (const c of body.customers) {
        if (!c?.phone || !c?.name) continue;
        const data = {
          name: String(c.name),
          email: c.email ?? null,
          company: c.company ?? null,
          address: c.address ?? null,
          city: c.city ?? null,
          district: c.district ?? null,
          iban: c.iban ?? null,
          cariBalance: Number(c.cariBalance) || 0,
          notes: c.notes ?? null,
        };
        await prisma.customer.upsert({
          where: { phone: String(c.phone) },
          update: data,
          create: { ...(c.id ? { id: String(c.id) } : {}), phone: String(c.phone), ...data },
        });
        count++;
      }
      restored.push(`${count} müşteri`);
    }

    // 6. Coupons
    if (allow("orders") && Array.isArray(body.coupons) && body.coupons.length > 0) {
      let count = 0;
      for (const cp of body.coupons) {
        if (!cp?.code) continue;
        const data = {
          type: String(cp.type || "percent"),
          value: Number(cp.value) || 0,
          minTotal: Number(cp.minTotal) || 0,
          active: cp.active !== undefined ? Boolean(cp.active) : true,
          usageLimit: cp.usageLimit !== null && cp.usageLimit !== undefined ? Number(cp.usageLimit) : null,
          usedCount: Number(cp.usedCount) || 0,
          expiresAt: cp.expiresAt ? new Date(cp.expiresAt) : null,
        };
        await prisma.coupon.upsert({
          where: { code: String(cp.code) },
          update: data,
          create: { ...(cp.id ? { id: String(cp.id) } : {}), code: String(cp.code), ...data },
        });
        count++;
      }
      restored.push(`${count} kupon`);
    }

    // 7. Orders
    if (allow("orders") && Array.isArray(body.orders) && body.orders.length > 0) {
      let count = 0;
      for (const o of body.orders) {
        if (!o?.orderNo || !o?.customerName || !o?.phone) continue;
        const existing = await prisma.order.findUnique({ where: { orderNo: String(o.orderNo) }, select: { id: true } });
        let customerId: string | null = null;
        if (o.customerId) {
          const cf = await prisma.customer.findUnique({ where: { id: String(o.customerId) }, select: { id: true } });
          if (cf) customerId = cf.id;
        }
        const baseData = {
          customerId,
          customerName: String(o.customerName),
          phone: String(o.phone),
          address: o.address ?? null,
          city: o.city ?? null,
          district: o.district ?? null,
          note: o.note ?? null,
          status: String(o.status || "beklemede"),
          subtotal: Number(o.subtotal) || 0,
          discountAmount: Number(o.discountAmount) || 0,
          couponCode: o.couponCode ?? null,
          total: Number(o.total) || 0,
          costTotal: Number(o.costTotal) || 0,
          dueAt: o.dueAt ? new Date(o.dueAt) : null,
          usdRate: Number(o.usdRate) || 0,
          eurRate: Number(o.eurRate) || 0,
        };
        if (existing) {
          await prisma.order.update({ where: { id: existing.id }, data: baseData });
        } else {
          const validItems: any[] = [];
          if (Array.isArray(o.items)) {
            for (const it of o.items) {
              if (!it?.productId) continue;
              const pf = await prisma.product.findUnique({ where: { id: String(it.productId) }, select: { id: true } });
              if (!pf) continue;
              validItems.push({
                productId: pf.id,
                name: String(it.name || ""),
                sku: String(it.sku || ""),
                price: Number(it.price) || 0,
                costPrice: Number(it.costPrice) || 0,
                quantity: Math.max(1, Math.round(Number(it.quantity) || 1)),
              });
            }
          }
          await prisma.order.create({
            data: {
              ...(o.id ? { id: String(o.id) } : {}),
              orderNo: String(o.orderNo),
              ...baseData,
              ...(o.createdAt ? { createdAt: new Date(o.createdAt) } : {}),
              ...(validItems.length ? { items: { create: validItems } } : {}),
              ...(Array.isArray(o.logs) && o.logs.length
                ? { logs: { create: o.logs.map((l: any) => ({ status: String(l.status || "beklemede"), note: l.note ?? null })) } }
                : {}),
            },
          });
        }
        count++;
      }
      restored.push(`${count} sipariş`);
    }

    // 8. Expenses (Gelir / Gider)
    if (allow("finance") && Array.isArray(body.expenses) && body.expenses.length > 0) {
      let count = 0;
      for (const ex of body.expenses) {
        if (!ex?.title) continue;
        const data = {
          title: String(ex.title),
          amount: Number(ex.amount) || 0,
          category: String(ex.category || "genel"),
          type: String(ex.type || "gider"),
          note: ex.note ?? null,
          date: ex.date ? new Date(ex.date) : new Date(),
        };
        if (ex.id) {
          await prisma.expense.upsert({
            where: { id: String(ex.id) },
            update: data,
            create: { id: String(ex.id), ...data },
          });
        } else {
          await prisma.expense.create({ data });
        }
        count++;
      }
      restored.push(`${count} gelir/gider`);
    }

    // 9. Brands
    if (allow("full") && Array.isArray(body.brands) && body.brands.length > 0) {
      let count = 0;
      for (const b of body.brands) {
        if (!b?.name) continue;
        const data = {
          logo: b.logo ?? null,
          icon: String(b.icon || ""),
          phone: b.phone ?? null,
          email: b.email ?? null,
          address: b.address ?? null,
          website: b.website ?? null,
          notes: b.notes ?? null,
          order: Number(b.order) || 0,
        };
        await prisma.brand.upsert({
          where: { name: String(b.name) },
          update: data,
          create: { ...(b.id ? { id: String(b.id) } : {}), name: String(b.name), ...data },
        });
        count++;
      }
      restored.push(`${count} marka`);
    }

    if (restored.length === 0) {
      return NextResponse.json({ error: "Bu dosyada seçilen bölüm için içe aktarılabilir veri bulunamadı." }, { status: 400 });
    }

    return NextResponse.json({ ok: true, message: `İçe aktarıldı: ${restored.join(", ")}` });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "İçe aktarma başarısız." }, { status: 500 });
  }
}
