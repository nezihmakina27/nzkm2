import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Oyunlar | Nezih Makina",
  robots: { index: false, follow: false },
};

const GAMES = [
  { id: "galaxian", name: "Galaxian", desc: "Atari klasiği uzay savaşı", file: "/oyunlar/galaxian.html", color: "#7c3aed", emoji: "🚀" },
  { id: "river-raid", name: "River Raid", desc: "1982 Atari 2600 klasiği", file: "/oyunlar/river-raid.html", color: "#0ea5e9", emoji: "✈️" },
  { id: "pac-man", name: "Pac-Man Neon Pulse", desc: "Neon arcade macerası", file: "/oyunlar/pac-man.html", color: "#f59e0b", emoji: "👾" },
];

const EXTRAS = [
  { id: "bakim3d", name: "Bakım Modu (3D Galaxian)", desc: "Shıma Seıkı temalı bakım ekranı", file: "/oyunlar/bakim-modu-3d-galaxian.html", color: "#10b981", emoji: "🛠️" },
  { id: "bakim", name: "Bakım Modu", desc: "Bakım ekranı tasarımı", file: "/oyunlar/bakim-modu.html", color: "#3b82f6", emoji: "⚙️" },
];

export default function OyunlarPage() {
  return (
    <main style={{ minHeight: "100vh", background: "#0b1220", color: "#fff", fontFamily: "Inter, system-ui, sans-serif", padding: "28px 16px 48px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 28 }}>
          <div>
            <p style={{ margin: 0, fontSize: 12, letterSpacing: ".2em", color: "#7dd3fc", fontWeight: 700, textTransform: "uppercase" }}>Nezih Makina</p>
            <h1 style={{ margin: "8px 0 6px", fontSize: "clamp(28px, 6vw, 40px)", fontWeight: 800, lineHeight: 1.1 }}>Oyunlar</h1>
            <p style={{ margin: 0, color: "#94a3b8", fontSize: 15, lineHeight: 1.6 }}>Beklerken oyna. Telefondan ve bilgisayardan açılır.</p>
          </div>
          <Link href="/" style={{ color: "#bae6fd", textDecoration: "none", fontSize: 14, border: "1px solid rgba(148,163,184,.25)", padding: "10px 14px", borderRadius: 10, whiteSpace: "nowrap" }}>← Siteye dön</Link>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
          {GAMES.map((g) => (
            <a key={g.id} href={g.file} style={{ textDecoration: "none", color: "inherit", background: "rgba(255,255,255,.04)", border: "1px solid rgba(148,163,184,.18)", borderRadius: 18, padding: 20, display: "flex", flexDirection: "column", minHeight: 180 }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: g.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, marginBottom: 14, boxShadow: `0 10px 24px ${g.color}55` }}>{g.emoji}</div>
              <h2 style={{ margin: "0 0 6px", fontSize: 22, fontWeight: 800 }}>{g.name}</h2>
              <p style={{ margin: "0 0 16px", color: "#94a3b8", fontSize: 14, lineHeight: 1.5, flex: 1 }}>{g.desc}</p>
              <span style={{ display: "inline-flex", alignSelf: "flex-start", padding: "11px 18px", borderRadius: 10, background: g.color, color: "#fff", fontWeight: 700, fontSize: 14 }}>Oyna</span>
            </a>
          ))}
        </div>

        <h2 style={{ margin: "34px 0 14px", fontSize: 20, fontWeight: 800 }}>Ek Sayfalar</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
          {EXTRAS.map((g) => (
            <a key={g.id} href={g.file} style={{ textDecoration: "none", color: "inherit", background: "rgba(255,255,255,.04)", border: "1px solid rgba(148,163,184,.18)", borderRadius: 18, padding: 20, display: "flex", flexDirection: "column" }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: g.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, marginBottom: 14 }}>{g.emoji}</div>
              <h3 style={{ margin: "0 0 6px", fontSize: 18, fontWeight: 800 }}>{g.name}</h3>
              <p style={{ margin: "0 0 16px", color: "#94a3b8", fontSize: 14, lineHeight: 1.5, flex: 1 }}>{g.desc}</p>
              <span style={{ display: "inline-flex", alignSelf: "flex-start", padding: "10px 16px", borderRadius: 10, background: "rgba(255,255,255,.1)", color: "#fff", fontWeight: 700, fontSize: 13 }}>Aç</span>
            </a>
          ))}
        </div>
      </div>
    </main>
  );
}
