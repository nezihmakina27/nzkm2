import { AdminShell } from "@/components/admin-shell";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { formatPrice, formatDate } from "@/lib/utils";
import { getSettings } from "@/lib/settings";
import { redirect } from "next/navigation";
import { Package, ShoppingBag, Users, AlertTriangle, ArrowRight, Plus, Boxes, TrendingUp, TrendingDown, BarChart3 } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

async function getStats() {
  try {
    const [products, orders, customers, revenue, lowStock, recentOrders, statusGroups, expenses, topProducts, tickets, allOrders] = await Promise.all([
      prisma.product.count(),
      prisma.order.count(),
      prisma.customer.count(),
      prisma.order.aggregate({ _sum: { total: true, costTotal: true }, where: { status: { not: "iptal" } } }),
      prisma.product.findMany({ where: { active: true, stock: { lte: 5 } }, orderBy: { stock: "asc" }, take: 6, include: { category: { include: { parent: true } } } }),
      prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { _count: { select: { items: true } } } }),
      prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.expense.findMany({ orderBy: { date: "desc" }, take: 6 }),
      prisma.orderItem.groupBy({ by: ["productId", "name", "sku"], _sum: { quantity: true, price: true }, orderBy: { _sum: { quantity: "desc" } }, take: 5 }),
      prisma.supportTicket.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
      prisma.order.findMany({ where: { status: { not: "iptal" } }, select: { createdAt: true, total: true, costTotal: true } }),
    ]);

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthOrders = await prisma.order.findMany({ where: { status: { not: "iptal" }, createdAt: { gte: monthStart } }, select: { total: true, costTotal: true } });
    const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
    const prevMonthAgg = await prisma.order.aggregate({ _sum: { total: true }, where: { status: { not: "iptal" }, createdAt: { gte: prevStart, lte: prevEnd } } });
    const monthRevenue = monthOrders.reduce((a, o) => a + o.total, 0);
    const prevMonthRevenue = prevMonthAgg._sum.total || 0;
    const expenseAgg = await prisma.expense.aggregate({ _sum: { amount: true } });
    const expenseTotal = (expenseAgg._sum.amount || 0);
    const expenseIncomeAgg = await prisma.expense.aggregate({ _sum: { amount: true }, where: { type: "gelir" } });
    const expenseOutAgg = await prisma.expense.aggregate({ _sum: { amount: true }, where: { type: "gider" } });
    const netExpenses = (expenseOutAgg._sum.amount || 0) - (expenseIncomeAgg._sum.amount || 0);

    const statusCounts: Record<string, number> = {};
    for (const s of statusGroups) statusCounts[s.status] = s._count._all;

    return {
      products, orders, customers,
      revenue: revenue._sum.total || 0,
      cost: revenue._sum.costTotal || 0,
      profit: (revenue._sum.total || 0) - (revenue._sum.costTotal || 0) - netExpenses,
      lowStock, recentOrders, statusCounts, monthRevenue, prevMonthRevenue, expenses, netExpenses, expenseTotal, topProducts, tickets, allOrders,
    };
  } catch {
    return { products: 0, orders: 0, customers: 0, revenue: 0, cost: 0, profit: 0, lowStock: [] as any[], recentOrders: [] as any[], statusCounts: {} as Record<string, number>, monthRevenue: 0, prevMonthRevenue: 0, expenses: [] as any[], netExpenses: 0, expenseTotal: 0, topProducts: [] as any[], tickets: [] as any[], allOrders: [] as any[] };
  }
}

export default async function AdminPage() {
  const session = await requireAdmin();
  if (!session) redirect("/webnezihadmin/giris");
  const stats = await getStats();
  const settings = await getSettings();
  const lowStockThreshold = 5;
  const pendingOrders = stats.statusCounts["beklemede"] || 0;
  const completedOrders = stats.statusCounts["tamamlandi"] || 0;
  const cancelledOrders = stats.statusCounts["iptal"] || 0;
  const openTickets = stats.tickets.filter((t: any) => t.status === "acik" || t.status === "open").length;

  let monthly: { month: string; revenue: number; cost: number; expense: number; profit: number }[] = [];
  try {
    const now = new Date();
    const monthKeys: string[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthKeys.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
    }
    const expenseByMonth = new Map<string, number>();
    const allExpenses = await prisma.expense.findMany({ select: { amount: true, date: true, type: true } });
    for (const e of allExpenses) {
      const d = new Date(e.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const sign = e.type === "gelir" ? -1 : 1;
      expenseByMonth.set(key, (expenseByMonth.get(key) || 0) + sign * e.amount);
    }
    const orderByMonth = new Map<string, { revenue: number; cost: number }>();
    for (const o of stats.allOrders as any[]) {
      const d = new Date(o.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const cur = orderByMonth.get(key) || { revenue: 0, cost: 0 };
      cur.revenue += o.total; cur.cost += o.costTotal;
      orderByMonth.set(key, cur);
    }
    monthly = monthKeys.map((key) => {
      const [y, m] = key.split("-").map(Number);
      const label = new Date(y, m - 1, 1).toLocaleDateString("tr-TR", { month: "short" });
      const o = orderByMonth.get(key) || { revenue: 0, cost: 0 };
      const expense = expenseByMonth.get(key) || 0;
      return { month: label, revenue: o.revenue, cost: o.cost, expense, profit: o.revenue - o.cost - expense };
    });
  } catch {
    monthly = [];
  }

  const maxVal = Math.max(1, ...monthly.flatMap((m) => [m.revenue, m.cost, Math.abs(m.profit)]));
  const bestMonth = monthly.length ? monthly.reduce((a, b) => (b.revenue > a.revenue ? b : a), monthly[0]) : null;
  const totalRevenue6 = monthly.reduce((a, m) => a + m.revenue, 0);
  const totalProfit6 = monthly.reduce((a, m) => a + m.profit, 0);

  return (
    <AdminShell adminName={session.name}>
      <div className="dash-head">
        <div>
          <p className="eyebrow">Genel bakış · {new Date().toLocaleDateString("tr-TR", { day: "2-digit", month: "long", year: "numeric" })}</p>
          <h1 className="ad-title">Dashboard</h1>
          <p className="ad-lead">Sipariş, stok ve müşteri durumunu tek ekrandan takip edin.</p>
        </div>
        <div className="ad-head-actions">
          <Link href="/webnezihadmin/urunler" className="btn btn-primary btn-sm"><Plus size={15} /> Ürün ekle</Link>
        </div>
      </div>

      <div className="mini-grid">
        <Link href="/webnezihadmin/siparisler" className="mini-card mini-card--blue mini-card-link">
          <div className="mini-ic"><ShoppingBag size={22} /></div>
          <div className="mini-card-body">
            <p className="mini-label">Toplam sipariş</p>
            <p className="mini-value">{stats.orders}</p>
            <p className="mini-note"><span className="mini-dot dot-warn" />{pendingOrders} beklemede <span className="mini-sep">·</span> {completedOrders} tamamlandı <span className="mini-sep">·</span> {cancelledOrders} iptal</p>
          </div>
        </Link>
        <Link href={stats.lowStock.length > 0 ? "/webnezihadmin/urunler?stok=low" : "/webnezihadmin/urunler"} className="mini-card mini-card--green mini-card-link">
          <div className="mini-ic"><Package size={22} /></div>
          <div className="mini-card-body">
            <p className="mini-label">Ürün sayısı</p>
            <p className="mini-value">{stats.products}</p>
            <p className="mini-note"><span className={`mini-dot ${stats.lowStock.length > 0 ? "dot-danger" : "dot-ok"}`} />{stats.lowStock.length} ürün düşük stokta {stats.lowStock.length > 0 ? <span style={{marginLeft:6, fontWeight:700, textDecoration:'underline'}}>Stokları aç →</span> : null}</p>
          </div>
        </Link>

      </div>

      <div className="dash-main">
        <div className="ad-panel quick-panel">
          <div className="ad-panel-head"><h2 className="ad-panel-title">Hızlı işlemler</h2></div>
          <div className="quick-actions">
            <Link href="/webnezihadmin/urunler" className="quick-action"><Package size={17} /><span>Ürün ekle / düzenle</span><ArrowRight size={15} className="qa-arr" /></Link>
            <Link href="/webnezihadmin/kategoriler" className="quick-action"><Boxes size={17} /><span>Kategori yönet</span><ArrowRight size={15} className="qa-arr" /></Link>
          </div>
        </div>
      </div>

      <div className="ad-panels" style={{ gridTemplateColumns: '1fr' }}>
        <div className="ad-panel">
          <div className="ad-panel-head"><h2 className="ad-panel-title">En çok satanlar</h2></div>
          {stats.topProducts.length === 0 ? (
            <div className="ad-empty">Henüz satış verisi yok.</div>
          ) : (
            <div className="expense-list">
              {stats.topProducts.map((p: any, i: number) => (
                <div key={p.productId} className="expense-item">
                  <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                    <span className="rank">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <p className="expense-title">{p.name}</p>
                      <p className="expense-meta">{p.sku} · {p._sum.quantity || 0} adet</p>
                    </div>
                  </div>
                  <p className="expense-amount" style={{ color: "#1E5B47" }}>{formatPrice(p._sum.price || 0)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <style>{`
        .dash-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; flex-wrap: wrap; margin-bottom: 24px; }
        .mini-grid { grid-template-columns: repeat(2, minmax(0,1fr)); gap: 20px; margin-bottom: 24px; }
        .mini-card { position: relative; background: #FFFFFF; border: 1px solid #D9E5F2; border-radius: 18px; padding: 22px 22px 20px; display: flex; gap: 16px; align-items: flex-start; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.04); overflow: hidden; }
        .mini-card-link { text-decoration: none; cursor: pointer; transition: transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease; }
        .mini-card-link:hover { transform: translateY(-2px); box-shadow: 0 12px 28px rgba(15, 23, 42, 0.08); border-color: #9FC0E6; }
        .row-link:hover td { background: #F6FAFF; }
        .mini-card::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 4px; background: linear-gradient(90deg, #005099, #4F8FCB); }
        .mini-card--green::before { background: linear-gradient(90deg, #2D572E, #7FA36A); }
        .mini-card--gold::before { background: linear-gradient(90deg, #A97A28, #D7B06A); }
        .mini-ic { width: 52px; height: 52px; border-radius: 14px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; border: 1px solid transparent; box-shadow: inset 0 1px 0 rgba(255,255,255,0.7); }
        .mini-card--blue .mini-ic { background: linear-gradient(180deg, #EEF5FD 0%, #DCEBFA 100%); color: #005099; border-color: #C9DBEE; }
        .mini-card--green .mini-ic { background: linear-gradient(180deg, #F1F7EE 0%, #E3ECD9 100%); color: #2D572E; border-color: #D2DEC2; }
        .mini-card--gold .mini-ic { background: linear-gradient(180deg, #FBF6EA 0%, #F3E8C9 100%); color: #A06A1A; border-color: #ECDCA8; }
        .mini-card-body { min-width: 0; flex: 1; }
        .mini-label { margin: 0; font-size: 13px; color: #4B5563; font-weight: 600; letter-spacing: 0.01em; }
        .mini-value { margin: 8px 0 0; font-size: 38px; font-weight: 700; color: #111827; line-height: 1; letter-spacing: -0.03em; }
        .mini-note { margin: 10px 0 0; font-size: 12px; color: #4B5563; line-height: 1.7; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
        .mini-dot { width: 7px; height: 7px; border-radius: 999px; display: inline-block; flex-shrink: 0; }
        .dot-warn { background: #D39B2A; }
        .dot-ok { background: #2D7A4F; }
        .dot-danger { background: #D9534F; }
        .mini-sep { color: #9CA3AF; }
        .dash-main { display: grid; grid-template-columns: 1fr; gap: 18px; margin-bottom: 18px; align-items: stretch; }
        .panel-sub { margin: 4px 0 0; font-size: 12px; color: #4B5563; }

        .chart-panel { overflow: hidden; }
        .chart-head { align-items: flex-start; gap: 16px; flex-wrap: wrap; }
        .chart-kicker { margin: 0 0 8px; display: inline-flex; align-items: center; gap: 8px; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #005099; }
        .chart-legend { display: flex; gap: 14px; flex-wrap: wrap; align-items: center; }
        .legend-item { display: inline-flex; align-items: center; gap: 8px; font-size: 12px; color: #374151; font-weight: 500; }
        .legend-item i { width: 10px; height: 10px; border-radius: 999px; display: inline-block; }

        .chart-summary { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 12px; padding: 18px 22px 0; }
        .chart-summary-item { background: #F8FAFC; border: 1px solid #E5E7EB; border-radius: 12px; padding: 14px 16px; }
        .chart-summary-label { display: block; font-size: 12px; color: #4B5563; margin-bottom: 6px; }
        .chart-summary-value { display: block; font-size: 22px; line-height: 1.1; color: #111827; letter-spacing: -0.02em; }

        .chart-wrap { display: grid; grid-template-columns: repeat(6, minmax(0,1fr)); gap: 14px; padding: 24px 22px 20px; align-items: end; min-height: 320px; }
        .chart-col { min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 10px; }
        .chart-bars { width: 100%; height: 220px; display: flex; align-items: flex-end; justify-content: center; gap: 8px; padding: 0 6px; background: linear-gradient(180deg, rgba(0,80,153,0.04) 0%, rgba(0,80,153,0.00) 100%); border-radius: 14px; border-bottom: 1px solid #D9E2EC; }
        .chart-bar { width: 18px; border-radius: 8px 8px 2px 2px; min-height: 4px; transition: height 250ms ease; }
        .chart-bar.revenue { background: linear-gradient(180deg, #0B63B5 0%, #005099 100%); box-shadow: 0 6px 14px rgba(0,80,153,0.18); }
        .chart-bar.cost { background: linear-gradient(180deg, #B7D0E6 0%, #93B7D8 100%); }
        .chart-bar.profit { background: linear-gradient(180deg, #3E7A4A 0%, #2D572E 100%); }
        .chart-bar.profit.neg { background: linear-gradient(180deg, #D96C5C 0%, #B84A3A 100%); }
        .chart-month { font-size: 12px; font-weight: 600; color: #111827; text-transform: capitalize; }
        .chart-profit { font-size: 11px; font-weight: 600; white-space: nowrap; }

        .quick-panel { display: flex; flex-direction: column; }
        .quick-actions { padding: 16px; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; align-content: start; }
        .quick-action { display: flex; align-items: center; gap: 12px; padding: 16px 16px; border-radius: 12px; color: #1F2937; font-size: 14px; text-decoration: none; border: 1px solid #E5E7EB; background: #FCFCFA; min-width: 0; }
        .quick-action:hover { background: #F8FAFC; border-color: #C7D7EA; color: #111827; }
        .quick-action > svg:first-child { width: 34px; height: 34px; padding: 8px; background: #EEF5FB; border: 1px solid #D7E6F5; border-radius: 8px; flex-shrink: 0; color: #005099; }
        .qa-arr { margin-left: auto; color: #6B7280; }
        .qa-count { display: inline-flex; align-items: center; justify-content: center; min-width: 18px; height: 18px; padding: 0 5px; margin-left: 6px; border-radius: 999px; background: #EEF5FB; color: #005099; font-size: 10.5px; font-weight: 700; }

        .expense-list { padding: 6px 0; }
        .expense-item { display: flex; justify-content: space-between; gap: 20px; padding: 16px 22px; border-bottom: 1px solid #E5E7EB; align-items: flex-start; }
        .expense-item:last-child { border-bottom: none; }
        .expense-title { margin: 0; font-size: 14px; color: #111827; font-weight: 600; line-height: 1.45; }
        .expense-meta { margin: 4px 0 0; font-size: 12px; color: #4B5563; line-height: 1.5; }
        .expense-amount { margin: 0; font-size: 14px; font-weight: 700; white-space: nowrap; }
        .warn-pill { display: inline-flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 600; color: #B84A3A; }
        .warn-pill.warn { color: #A06A1A; }
        .rank { font-family: var(--font-mono), monospace; font-size: 12px; color: #8A6A2F; min-width: 20px; padding-top: 2px; }

        @media (max-width: 1200px) { .dash-main { grid-template-columns: 1fr; } }
        @media (max-width: 800px) { .chart-summary { grid-template-columns: 1fr; } .chart-wrap { grid-template-columns: repeat(3, minmax(0,1fr)); min-height: 260px; } }
        @media (max-width: 560px) { .chart-wrap { grid-template-columns: repeat(2, minmax(0,1fr)); } .chart-bars { height: 180px; } }
      `}</style>
    </AdminShell>
  );
}


