"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AdminVoiceAssistant } from "@/components/admin-voice-assistant";
import { LayoutDashboard, Package, Tags, ShoppingBag, Users, LogOut, KeyRound, ExternalLink, Search, Bell, Settings, Factory, Megaphone, Boxes } from "lucide-react";

const nav = [
  { href: "/webnezihadmin", label: "Dashboard", icon: LayoutDashboard, note: "Genel bakış" },
  { href: "/webnezihadmin/siparisler", label: "Siparişler", icon: ShoppingBag, note: "Takip & durum" },
  { href: "/webnezihadmin/urunler", label: "Ürünler", icon: Package, note: "Katalog & stok" },
  { href: "/webnezihadmin/stok", label: "Stok", icon: Boxes, note: "Fiyat & stok düzenle" },
  { href: "/webnezihadmin/markalar", label: "Markalar", icon: Factory, note: "Üretici listesi" },
  { href: "/webnezihadmin/reklamlar", label: "Reklamlar", icon: Megaphone, note: "Vitrin duyuruları" },
  { href: "/webnezihadmin/musteriler", label: "Sipariş Veren Müşteriler", icon: Users, note: "Müşteri kayıtları" },
  { href: "/webnezihadmin/ayarlar", label: "Ayarlar", icon: Settings, note: "Mağaza & görünüm" },
];


const FIXED = [
  { name: "Shıma Yedek Parçaları", slug: "shima-yedek-parcalari" },
  { name: "Shıma Makinaları", slug: "shima-makinalari" },
  { name: "Stoll Yedek Parçaları", slug: "stoll-yedek-parcalari" },
  { name: "Stoll Makinaları", slug: "stoll-makinalari" },
];

function AdminCatalogTree() {
  const [open, setOpen] = useState(true);
  const [openCat, setOpenCat] = useState<string | null>(null);
  const [cats, setCats] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const load = () => fetch("/api/categories").then(r=>r.ok?r.json():[]).then(d=>setCats(Array.isArray(d)?d:[])).catch(()=>{});
  useEffect(()=>{ load(); }, []);
  const add = async (parentId: string) => {
    const v = name.trim(); if(!v) return;
    setBusy(true);
    const res = await fetch('/api/categories', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ name: v, parentId }) });
    setBusy(false);
    if(res.ok){ setName(''); load(); }
  };

  return (
    <div style={{display:'flex',flexDirection:'column',gap:6}}>
      <button
        type="button"
        className="admin-cat-btn"
        onClick={() => setOpen((v) => !v)}
        style={{width:'100%',textAlign:'left',padding:'10px 12px',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.12)',borderRadius:8,color:'#fff',fontWeight:700,fontSize:13,cursor:'pointer',display:'flex',justifyContent:'space-between',gap:8}}
      >
        <span>Kategoriler</span>
        <span style={{opacity:.8,fontSize:12}}>{open ? '-' : '+'}</span>
      </button>
      {open && (
        <div style={{display:'flex',flexDirection:'column',gap:4,paddingLeft:2}}>
          {FIXED.map((f) => {
            const cat = cats.find((c:any)=>c.slug===f.slug);
            const children = cat ? cats.filter((c:any)=>c.parentId===cat.id) : [];
            const isOpen = openCat === f.slug;
            return (
              <div key={f.slug} style={{border:'1px solid rgba(255,255,255,0.08)',borderRadius:8,overflow:'hidden',background:isOpen?'rgba(255,255,255,0.05)':'transparent'}}>
                <button
                  type="button"
                  className="admin-cat-item-btn"
                  onClick={() => setOpenCat(isOpen ? null : f.slug)}
                  style={{width:'100%',textAlign:'left',padding:'9px 12px',background:'transparent',border:'none',color:'#fff',fontSize:13,fontWeight:600,cursor:'pointer',display:'flex',justifyContent:'space-between',gap:8}}
                >
                  <span>{f.name}</span>
                  <span style={{opacity:.75,fontSize:11}}>{isOpen ? '-' : '+'}</span>
                </button>
                {isOpen && (
                  <div style={{padding:'0 8px 8px'}}>
                    <div style={{display:'flex',flexDirection:'column',gap:4,marginBottom:8}}>
                      {children.length===0 && <div style={{fontSize:12,color:'rgba(255,255,255,.72)',padding:'4px 2px'}}>Henüz makina yok</div>}
                      {children.map((m:any)=> (
                        <div key={m.id} style={{fontSize:12,color:'#fff',padding:'7px 8px',borderRadius:7,background:'rgba(255,255,255,0.08)',display:'flex',alignItems:'center',justifyContent:'space-between',gap:8}}>
                          <span style={{minWidth:0,overflow:'hidden',textOverflow:'ellipsis'}}>{m.name}</span>
                          <div style={{display:'flex',gap:4,flexShrink:0}}>
                            <button type="button" title="Düzenle" onClick={async()=>{ const nn = prompt('Makina adını düzenle:', m.name); if(!nn || !nn.trim() || nn.trim()===m.name) return; const r = await fetch('/api/categories/'+m.id,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:nn.trim(),slug:m.slug,parentId:m.parentId,order:m.order,description:m.description||'',icon:m.icon||'',image:m.image||''})}); if(r.ok) load(); else alert('Düzenlenemedi'); }} style={{width:24,height:24,borderRadius:6,border:'1px solid rgba(255,255,255,0.18)',background:'transparent',color:'#fff',cursor:'pointer',fontSize:11}}>D</button>
                            <button type="button" title="Sil" onClick={async()=>{ if(!confirm(m.name+' silinsin mi?')) return; const r = await fetch('/api/categories/'+m.id,{method:'DELETE'}); if(r.ok) load(); else { const d=await r.json().catch(()=>({})); alert(d.error||'Silinemedi'); } }} style={{width:24,height:24,borderRadius:6,border:'1px solid rgba(255,120,120,0.35)',background:'transparent',color:'#ffb4b4',cursor:'pointer',fontSize:11}}>X</button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div style={{display:'flex',gap:6}}>
                      <input value={openCat===f.slug?name:''} onChange={(e)=>setName(e.target.value)} placeholder="Makina adı" style={{flex:1,minWidth:0,height:32,borderRadius:8,border:'1px solid rgba(255,255,255,0.18)',background:'rgba(255,255,255,0.08)',color:'#fff',padding:'0 8px',fontSize:12}} />
                      <button type="button" disabled={busy || !name.trim() || !cat} onClick={()=>cat && add(cat.id)} style={{height:32,padding:'0 10px',borderRadius:8,border:'none',background:'#fff',color:'#005099',fontWeight:700,fontSize:12,cursor:'pointer'}}>Ekle</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      <style>{`
        .admin-cat-btn:hover{ background:#2F7DD6 !important; border-color:#5AA7FF !important; }
        .admin-cat-item-btn:hover{ background:#2F7DD6 !important; color:#FFFFFF !important; }
      `}</style>
    </div>
  );
}
export function AdminShell({ children, adminName }: { children: React.ReactNode; adminName: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [counts, setCounts] = useState<{pendingOrders:number;openTickets:number}>({pendingOrders:0,openTickets:0});
  const [notifGranted, setNotifGranted] = useState(false);
  const prevCountsRef = useRef<{pendingOrders:number;openTickets:number} | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [refreshSec, setRefreshSec] = useState(5);
  const [refreshIn, setRefreshIn] = useState(5);
  useEffect(() => { setMobileOpen(false); }, [pathname]);
  useEffect(() => {
    if (!autoRefresh) { setRefreshIn(refreshSec || 5); return; }
    const sec = Math.max(2, Number(refreshSec) || 5);
    setRefreshIn(sec);
    const i = setInterval(() => {
      setRefreshIn((n) => {
        if (n <= 1) { window.location.reload(); return sec; }
        return n - 1;
      });
    }, 1000);
    return () => clearInterval(i);
  }, [autoRefresh, refreshSec]);
  useEffect(() => {
    let alive = true;
    if (typeof Notification !== "undefined") setNotifGranted(Notification.permission === "granted");
    const load = () => fetch('/api/webnezihadmin/counts').then(r=>r.ok?r.json():null).then(d=>{
      if(!alive || !d) return;
      const next = {pendingOrders:Number(d.pendingOrders)||0, openTickets:Number(d.openTickets)||0};
      const prev = prevCountsRef.current;
      if (prev && typeof Notification !== "undefined" && Notification.permission === "granted") {
        try {
          if (next.pendingOrders > prev.pendingOrders) new Notification("Yeni sipariş var", { body: `${next.pendingOrders} bekleyen sipariş` });
          if (next.openTickets > prev.openTickets) new Notification("Yeni destek talebi", { body: `${next.openTickets} açık destek talebi` });
        } catch {}
      }
      prevCountsRef.current = next;
      setCounts(next);
    }).catch(()=>{});
    load();
    const t = setInterval(load, 30000);
    return () => { alive = false; clearInterval(t); };
  }, []);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/webnezihadmin/giris");
    router.refresh();
  };

  const revokeAllSessions = async () => {
    if (!window.confirm("Tüm cihazlardaki oturumlar kapatılsın mı? Bu cihazdan da çıkış yapılacak.")) return;
    if (!window.confirm("Tüm cihazlardaki oturumlar kapatılsın mı? Bu cihazdan da çıkış yapılacak.")) return;
    router.push("/webnezihadmin/giris");
    router.refresh();
  };

  const current = nav.find((n) => n.href === "/webnezihadmin" ? pathname === "/webnezihadmin" : pathname.startsWith(n.href));

  return (
    <div className={"admin" + (mobileOpen ? " admin-mobile-open" : "")}>
      <aside className="admin-side">
        <div className="admin-side-inner">
        <div className="admin-brand" style={{ padding: 0, margin: "-28px -18px 14px -18px", justifyContent: "center", borderBottom: "none" }}>
          <div className="admin-brand-mark" aria-hidden="true" style={{ width: "100%", display: "block" }}>
            <img src="/uploads/admin-logo-wa.jpg?v=1" alt="Nezih Makina" style={{ width: "100%", height: "auto", display: "block" }} />
          </div>
        </div>

        <div className="admin-nav-group">
          <p className="admin-nav-group-title">Hızlı İşlemler</p>
          <AdminCatalogTree />
        </div>

        <div className="admin-nav-group">
          <p className="admin-nav-group-title">Yönetim</p>
          <nav className="admin-nav" aria-label="Panel menüsü">
            {nav.map((item) => {
              const Icon = item.icon;
              const active = item.href === "/webnezihadmin" ? pathname === "/webnezihadmin" : pathname.startsWith(item.href);
              return (
                <Link key={item.href} href={item.href} className={`admin-nav-link ${active ? "active" : ""}`}>
                  <span className="admin-nav-icon"><Icon size={17} aria-hidden="true" /></span>
                  <span className="admin-nav-text">
                    <span className="admin-nav-label">
                      {item.label}
                      {item.href === "/webnezihadmin/siparisler" && counts.pendingOrders > 0 && <span className="nav-badge">{counts.pendingOrders}</span>}
                    </span>
                    <span className="admin-nav-note">{item.note}</span>
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="admin-side-bottom">
          <Link href="/" className="admin-nav-link" target="_blank">
            <span className="admin-nav-icon"><ExternalLink size={17} aria-hidden="true" /></span>
            <span className="admin-nav-text"><span className="admin-nav-label">Siteyi Aç</span><span className="admin-nav-note">Vitrini görüntüle</span></span>
          </Link>
          <button type="button" className="admin-nav-link" onClick={revokeAllSessions}>
            <span className="admin-nav-icon"><KeyRound size={17} aria-hidden="true" /></span>
            <span className="admin-nav-text"><span className="admin-nav-label">Oturumları Kapat</span><span className="admin-nav-note">Tüm cihazlardan çıkış</span></span>
          </button>
          <button type="button" className="admin-nav-link admin-logout" onClick={logout}>
            <span className="admin-nav-icon"><LogOut size={17} aria-hidden="true" /></span>
            <span className="admin-nav-text"><span className="admin-nav-label">Çıkış</span><span className="admin-nav-note">Oturumu kapat</span></span>
          </button>
        </div>
        </div>
      </aside>

      {mobileOpen ? <button type="button" className="admin-mobile-overlay" aria-label="Men?y? kapat" onClick={() => setMobileOpen(false)} /> : null}
      <div className="admin-main">
        <div className="admin-mobile-bar">
          <button type="button" className="admin-mobile-toggle" onClick={() => setMobileOpen((v) => !v)} aria-label="Men?y? a?/kapat" aria-expanded={mobileOpen}>
            <span />
            <span />
            <span />
          </button>
          <span className="admin-mobile-title">Nezih Makina Y?netim</span>
        </div>
        <style data-admin-mobile-fallback-style="1" dangerouslySetInnerHTML={{__html: `
          .admin-mobile-bar{display:none}
          .admin-mobile-overlay{display:none}
          @media (max-width:900px){
            .admin-mobile-bar{display:flex!important;align-items:center;gap:12px;padding:12px 16px;background:#141514;color:#fff;position:sticky;top:0;z-index:1100;border-bottom:1px solid #232423}
            .admin-mobile-toggle{width:42px;height:42px;border:1px solid rgba(255,255,255,0.18);background:rgba(255,255,255,0.04);border-radius:10px;display:inline-flex;flex-direction:column;justify-content:center;align-items:center;gap:4px;cursor:pointer;padding:0;flex-shrink:0}
            .admin-mobile-toggle span{width:18px;height:2px;background:#fff;border-radius:2px;display:block}
            .admin-mobile-title{font-size:14px;font-weight:700;letter-spacing:0.02em;color:#F3F2EE}
            .admin-mobile-overlay{display:block!important;position:fixed;inset:0;background:rgba(0,0,0,0.38);border:0;z-index:1150}
            .admin-side{position:fixed!important;top:0;left:0;bottom:0;width:min(86vw,320px)!important;z-index:1200;transform:translateX(-105%);transition:transform 180ms ease;box-shadow:none}
            .admin.admin-mobile-open .admin-side{transform:translateX(0)!important;box-shadow:8px 0 30px rgba(0,0,0,0.28)}
            .admin-side-inner{position:relative!important;height:100vh!important;max-height:100vh!important;overflow-y:auto!important}
            .admin-main{min-width:0!important;width:100%!important}
          }
        `}} />
        <div className="admin-brand-banner" style={{padding:'16px 22px', borderBottom:'1px solid #005099', background:'#005099', display:'flex', justifyContent:'center'}}>
          <div style={{display:'inline-flex', alignItems:'center', justifyContent:'center', padding:'14px 28px', border:'1px solid #005099', borderRadius:'10px', background:'#005099', color:'#FFFFFF', fontWeight:800, fontSize:'20px', letterSpacing:'0.6px', textAlign:'center'}}>
            NEZİH MAKİNA TRİKO TEKSTİL SAN. TİC.LTD. ŞTİ.
          </div>
        </div>
        <div className="admin-content">{children}</div>
        <AdminVoiceAssistant />
      </div>
    </div>
  );
}

