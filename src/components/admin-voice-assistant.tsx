"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Mic, MicOff, X } from "lucide-react";

type Cmd = { label: string; test: (t: string, raw: string) => boolean; run: (t: string, raw: string, nav: (u: string) => void) => void };

function normalize(s: string) {
  return (s || "")
    .toLowerCase()
    .replace(/ı/g, "i").replace(/İ/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractBarcode(t: string) {
  const m = t.match(/(\d{4,})/);
  return m ? m[1] : "";
}

const COMMANDS: Cmd[] = [
  { label: "Yeni urun", test: (t) => /(yeni|ekle)\s*urun|urun\s*(ekle|yeni)/.test(t), run: (_t, _r, nav) => nav("/webnezihadmin/urunler/yeni") },
  { label: "Urunleri ac", test: (t) => t === "urunler" || /^urunler(i)?\s*(ac|git|goster|listele)?$/.test(t), run: (_t, _r, nav) => nav("/webnezihadmin/urunler") },
  { label: "Siparisler", test: (t) => /siparis/.test(t), run: (_t, _r, nav) => nav("/webnezihadmin/siparisler") },
  { label: "Ayarlar", test: (t) => /ayarlar/.test(t), run: (_t, _r, nav) => nav("/webnezihadmin/ayarlar") },
  { label: "Markalar", test: (t) => /marka/.test(t) && !/barkod/.test(t), run: (_t, _r, nav) => nav("/webnezihadmin/markalar") },
  { label: "Reklamlar", test: (t) => /reklam/.test(t), run: (_t, _r, nav) => nav("/webnezihadmin/reklamlar") },
  { label: "Musteriler", test: (t) => /musteri/.test(t), run: (_t, _r, nav) => nav("/webnezihadmin/musteriler") },
  { label: "Dashboard", test: (t) => /dashboard|panel|ana\s*sayfa|anasayfa/.test(t), run: (_t, _r, nav) => nav("/webnezihadmin") },
  { label: "Barkodla urun ac", test: (t) => /barkod/.test(t), run: (t, _r, nav) => {
      const code = extractBarcode(t);
      if (code) nav(`/webnezihadmin/urunler?barkod=${encodeURIComponent(code)}`);
      else nav(`/webnezihadmin/urunler`);
    }
  },
];

const LS_CONT = "admin_voice_continuous";
const LS_OPEN = "admin_voice_open";

export function AdminVoiceAssistant() {
  const router = useRouter();
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [continuous, setContinuous] = useState(false);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [status, setStatus] = useState("Hazir");
  const recRef = useRef<any>(null);
  const continuousRef = useRef(false);
  const restartTimer = useRef<any>(null);
  const startingRef = useRef(false);
  const listeningRef = useRef(false);
  const wantListeningRef = useRef(false);

  useEffect(() => { continuousRef.current = continuous; try { localStorage.setItem(LS_CONT, continuous ? "1" : "0"); } catch {} }, [continuous]);
  useEffect(() => { try { localStorage.setItem(LS_OPEN, open ? "1" : "0"); } catch {} }, [open]);

  useEffect(() => {
    const w = window as any;
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    setSupported(!!SR);
    let savedCont = false;
    let savedOpen = false;
    try { savedCont = localStorage.getItem(LS_CONT) === "1"; savedOpen = localStorage.getItem(LS_OPEN) === "1"; } catch {}
    if (savedOpen) setOpen(true);
    if (savedCont) {
      setContinuous(true);
      continuousRef.current = true;
      wantListeningRef.current = true;
      // auto start after mount
      setTimeout(() => { if (SR) { setOpen(true); start(true); } }, 400);
    }
    return () => {
      wantListeningRef.current = false;
      continuousRef.current = false;
      try { clearTimeout(restartTimer.current); } catch {}
      try { if (recRef.current) { recRef.current.onend = null; recRef.current.onerror = null; recRef.current.stop(); } } catch {}
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stop = (keepOpen = true) => {
    wantListeningRef.current = false;
    continuousRef.current = false;
    setContinuous(false);
    try { localStorage.setItem(LS_CONT, "0"); } catch {}
    try { clearTimeout(restartTimer.current); } catch {}
    try { if (recRef.current) { recRef.current.onend = null; recRef.current.onerror = null; recRef.current.stop(); } } catch {}
    startingRef.current = false;
    listeningRef.current = false;
    setListening(false);
    if (!keepOpen) setOpen(false);
    setStatus("Durduruldu");
  };

  const runCommand = (raw: string) => {
    const n = normalize(raw);

    // DOM actions (sayfa icindeki formlar)
    if (/\bkaydet\b/.test(n) || /^kayit$/.test(n)) {
      const btn = Array.from(document.querySelectorAll("button")).find((b) => /kaydet/i.test((b.textContent || "").trim()));
      if (btn) { (btn as HTMLButtonElement).click(); setStatus("Komut: Kaydet"); return true; }
    }
    if (/\bstok\b/.test(n)) {
      const m = n.match(/(\d+)/);
      if (m) {
        const inp = (document.querySelector('input[name="stock"]') || Array.from(document.querySelectorAll("input")).find((i) => {
          const el = i as HTMLInputElement;
          const label = ((el.closest("label")?.textContent || "") + " " + (el.closest("div")?.querySelector("label")?.textContent || "")).toLowerCase();
          return label.includes("stok") || /stok/i.test(el.placeholder || "") || /stok/i.test(el.getAttribute("aria-label") || "");
        })) as HTMLInputElement | undefined;
        if (inp) { inp.focus(); inp.value = m[1]; inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true })); setStatus("Komut: Stok " + m[1]); return true; }
      }
    }
    if (/\bfiyat\b/.test(n)) {
      const m = n.match(/(\d+[\.,]?\d*)/);
      if (m) {
        const inp = (document.querySelector('input[name="price"]') || Array.from(document.querySelectorAll("input")).find((i) => {
          const el = i as HTMLInputElement;
          const label = ((el.closest("label")?.textContent || "") + " " + (el.closest("div")?.querySelector("label")?.textContent || "")).toLowerCase();
          return label.includes("fiyat") || label.includes("satis");
        })) as HTMLInputElement | undefined;
        if (inp) { inp.focus(); inp.value = m[1].replace(',', '.'); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true })); setStatus("Komut: Fiyat " + m[1]); return true; }
      }
    }

    // Ayar tablari
    const tabMap: Array<[RegExp,string,string,string[]]> = [
      [/kargo/, "kargo", "Kargo ayarlari", ["kargo"]],
      [/slayt|slider|hero/, "slaytlar", "Slayt ayarlari", ["slayt"]],
      [/piyasa|harem|altin|doviz|kur/, "haremaltin", "Harem Altin ayarlari", ["harem", "altin", "piyasa"]],
      [/yazdir|etiket/, "yazdirma", "Yazdirma ayarlari", ["yazdir", "pdf", "etiket"]],
      [/sosyal/, "sosyal", "Sosyal medya ayarlari", ["sosyal"]],
      [/yasal/, "yasal", "Yasal ayarlar", ["yasal"]],
      [/magaza|maaza/, "magaza", "Magaza ayarlari", ["magaza"]],
      [/vitrin/, "vitrin", "Vitrin ayarlari", ["vitrin"]],
      [/analiz|istatistik/, "analiz", "Analiz ayarlari", ["analiz"]],
      [/kayan.*serit|serit/, "kayanserit", "Kayan serit ayarlari", ["kayan", "serit"]],
      [/yurt.*disi|disi.*para|iban/, "yurtdisipara", "Yurt disi para ayarlari", ["yurt", "para"]],
    ];
    if (/ayar|sekme|tab/.test(n)) {
      for (const [re, tab, label, keys] of tabMap) {
        if (re.test(n)) {
          // sayfadaysak once butonu tikla
          const buttons = Array.from(document.querySelectorAll('button,[role="tab"],a')) as HTMLElement[];
          const btn = buttons.find((b) => {
            const t = normalize((b.textContent || "") + " " + (b.getAttribute("aria-label") || ""));
            return keys.some(k => t.includes(k));
          });
          if (btn) { btn.click(); setStatus("Komut: " + label); return true; }
          setStatus("Komut: " + label);
          router.push(`/webnezihadmin/ayarlar?tab=${tab}`);
          return true;
        }
      }
      setStatus("Komut: Ayarlar"); router.push("/webnezihadmin/ayarlar"); return true;
    }

    // Urun satir aksiyonlari: "hatice duzenle/sil/detay/yayinla/pasif/aktif"
    const actionMatch = n.match(/\b(duzenle|sil|detay|yayinla|yayindan kaldir|pasif yap|pasife al|aktif yap|aktife al)\b/);
    if (actionMatch) {
      const action = actionMatch[1];
      // isim = komut kelimeleri cikarilmis hali
      const stop = new Set(["ac","ara","bul","git","getir","goster","listele","urun","urunu","urunun","adi","adli","isminde","isimli","diye","olan","sayfasi","no","numarali","bunu","su","o","bir","bana","lutfen","mi","misin","ne","var","yok","acik","kapat","duzenle","sil","detay","yayinla","yayindan","kaldir","pasif","pasife","aktif","aktife","yap","al"]);
      const name = n.split(" ").filter(Boolean).filter(w => !stop.has(w)).join(" ").trim();

      const rows = Array.from(document.querySelectorAll("table tbody tr"));
      const pickRow = () => {
        if (!name) return rows[0] || null;
        return rows.find((r) => normalize((r.textContent || "")).includes(name)) || null;
      };
      const row = pickRow();
      if (row) {
        const want =
          /sil/.test(action) ? ["sil","delete"] :
          /duzenle|detay/.test(action) ? ["duzenle","edit","detay"] :
          /pasif|yayindan/.test(action) ? ["pasif","pasife al","yayindan kaldir"] :
          /aktif|yayinla/.test(action) ? ["aktif","aktife al","yayinla"] : [action];
        const buttons = Array.from(row.querySelectorAll("button,a")) as HTMLElement[];
        const btn = buttons.find((b) => {
          const t = normalize((b.textContent || "") + " " + (b.getAttribute("aria-label") || "") + " " + (b.getAttribute("title") || ""));
          return want.some(w => t.includes(w));
        });
        if (btn) {
          btn.click();
          setStatus("Komut: " + action + (name ? " -> " + name : ""));
          return true;
        }
        // duzenle butonu ikon ise aria-label ile bulunamadiysa ilk iki ikon butondan tahmin et
        if (/duzenle|detay/.test(action) && buttons.length > 0) {
          const iconBtns = buttons.filter(b => (b.textContent||'').trim()==='');
          if (iconBtns[0]) { iconBtns[0].click(); setStatus("Komut: duzenle" + (name?" -> "+name:"")); return true; }
        }
        if (/sil/.test(action) && buttons.length > 0) {
          const iconBtns = buttons.filter(b => (b.textContent||'').trim()==='');
          if (iconBtns[1]) { iconBtns[1].click(); setStatus("Komut: sil" + (name?" -> "+name:"")); return true; }
        }
        setStatus("Urun bulundu ama buton bulunamadi: " + (name || "ilk satir"));
        return true;
      } else {
        // sayfada yoksa once ara sonra kullanici tekrar der
        if (name) { setStatus("Once urun araniyor: " + name + " (sonra tekrar '" + name + " duzenle' de)"); router.push(`/webnezihadmin/urunler?q=${encodeURIComponent(name)}`); return true; }
      }
    }

    const cmd = COMMANDS.find((c) => c.test(n, raw));
    if (cmd) {
      setStatus("Komut: " + cmd.label);
      cmd.run(n, raw, (u) => { router.push(u); });
      return true;
    }

    // Genel fallback: "hatice urun ac", "HATICE ac", "hatice ara" veya sadece "hatice"
    const code = extractBarcode(n);
    if (code) { setStatus("Komut: Barkod ara -> " + code); router.push(`/webnezihadmin/urunler?barkod=${encodeURIComponent(code)}`); return true; }

    const stop = new Set(["ac","ara","bul","git","getir","goster","listele","urun","urunu","urunun","adi","adli","isminde","isimli","diye","olan","sayfasi","no","numarali","bunu","su","o","bir","bana","lutfen","mi","misin","ne","var","yok","acik","kapat"]);
    const words = n.split(" ").filter(Boolean).filter(w => !stop.has(w));
    const name = words.join(" ").trim();
    if (name && name.length >= 2) {
      // isim/kelime kaldiysa urunlerde ara (buyuk-kucuk fark etmez)
      setStatus("Komut: Urun ara -> " + name);
      router.push(`/webnezihadmin/urunler?q=${encodeURIComponent(name)}`);
      return true;
    }

    setStatus("Anlasilmadi: " + raw.trim());
    return false;
  };

  const start = (forceContinuous?: boolean) => {
    const w = window as any;
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) { setStatus("Tarayici desteklemiyor"); return; }
    if (startingRef.current || listeningRef.current) return;
    const cont = forceContinuous ?? continuousRef.current;
    continuousRef.current = cont;
    setContinuous(cont);
    wantListeningRef.current = true;
    try { clearTimeout(restartTimer.current); } catch {}
    try { if (recRef.current) { recRef.current.onend = null; recRef.current.onerror = null; recRef.current.stop(); } } catch {}

    const rec = new SR();
    rec.lang = "tr-TR";
    rec.interimResults = true;
    rec.continuous = true; // surekli modda daha stabil
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      startingRef.current = false;
      listeningRef.current = true;
      setListening(true);
      setStatus(continuousRef.current ? "Surekli dinliyor..." : "Dinliyorum...");
    };
    rec.onerror = (e: any) => {
      startingRef.current = false;
      listeningRef.current = false;
      setListening(false);
      const err = String(e?.error || "");
      if (err === "not-allowed" || err === "service-not-allowed") {
        wantListeningRef.current = false;
        continuousRef.current = false;
        setContinuous(false);
        try { localStorage.setItem(LS_CONT, "0"); } catch {}
        setStatus("Mikrofon izni gerekli");
        return;
      }
      // no-speech/aborted/network gibi hatalarda surekli modda sessizce yeniden basla
      if (wantListeningRef.current && continuousRef.current) {
        setStatus("Surekli dinliyor...");
        restartTimer.current = setTimeout(() => { if (wantListeningRef.current && continuousRef.current && !startingRef.current && !listeningRef.current) start(true); }, 800);
      } else {
        setStatus("Mikrofon hatasi");
      }
    };
    rec.onend = () => {
      startingRef.current = false;
      listeningRef.current = false;
      setListening(false);
      if (wantListeningRef.current && continuousRef.current) {
        // kullanici kapatmadigi surece yeniden baslat
        setStatus("Surekli dinliyor...");
        restartTimer.current = setTimeout(() => { if (wantListeningRef.current && continuousRef.current && !startingRef.current && !listeningRef.current) start(true); }, 700);
      } else {
        setStatus((s) => s.includes("Dinliyorum") ? "Hazir" : s);
      }
    };
    rec.onresult = (e: any) => {
      let final = "";
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const chunk = e.results[i][0]?.transcript || "";
        if (e.results[i].isFinal) final += chunk;
        else interim += chunk;
      }
      const shown = (final || interim).trim();
      if (shown) setText(shown);
      if (final) {
        runCommand(final.trim());
      }
    };

    recRef.current = rec;
    setOpen(true);
    try {
      startingRef.current = true;
      rec.start();
    } catch {
      startingRef.current = false;
      listeningRef.current = false;
      setListening(false);
      if (wantListeningRef.current && continuousRef.current) {
        restartTimer.current = setTimeout(() => { if (wantListeningRef.current && continuousRef.current) start(true); }, 1000);
      } else {
        setStatus("Mikrofon baslatilamadi");
      }
    }
  };

  if (!supported) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => { setOpen(true); if (!listening) { continuousRef.current = continuous; start(continuous); } }}
        title="Sesli asistan"
        aria-label="Sesli asistan"
        style={{ position: "fixed", right: 20, bottom: 20, width: 52, height: 52, borderRadius: 999, border: "none", background: listening ? "#16a34a" : "#0B4F8A", color: "#fff", boxShadow: "0 8px 24px rgba(11,79,138,0.28)", cursor: "pointer", zIndex: 1200, display: "inline-flex", alignItems: "center", justifyContent: "center" }}
      >
        <Mic size={22} />
      </button>

      {open && (
        <div style={{ position: "fixed", right: 20, bottom: 84, width: "min(380px, calc(100vw - 40px))", background: "#fff", border: "1px solid #D7DFE8", borderRadius: 14, boxShadow: "0 16px 40px rgba(15,23,42,0.18)", zIndex: 1200, overflow: "hidden" }}>
          <div style={{ padding: "12px 14px", background: listening ? "#16a34a" : "#0B4F8A", color: "#fff", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>Sesli Asistan (Admin)</div>
            <button type="button" onClick={() => { stop(true); setOpen(false); }} aria-label="Kapat" style={{ background: "transparent", border: "none", color: "#fff", cursor: "pointer", display: "inline-flex" }}><X size={18} /></button>
          </div>
          <div style={{ padding: 14, display: "grid", gap: 10 }}>
            <div style={{ fontSize: 13, color: "#334155" }}><strong>Durum:</strong> {status}</div>
            <div style={{ minHeight: 44, padding: "10px 12px", borderRadius: 10, background: "#F8FAFC", border: "1px solid #E2E8F0", fontSize: 13, color: "#0f172a" }}>{text || 'Ornek: "Urunleri ac", "Barkod 123 ac", "Hatice urununu ac"'}</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <button type="button" onClick={() => {
                if (listening || wantListeningRef.current) { stop(true); }
                else { const v = continuousRef.current; wantListeningRef.current = true; start(v); }
              }} style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 14px", borderRadius: 10, border: "1px solid #0B4F8A", background: listening ? "#fff" : "#0B4F8A", color: listening ? "#0B4F8A" : "#fff", fontWeight: 700, cursor: "pointer" }}>
                {listening ? <MicOff size={16} /> : <Mic size={16} />}{listening ? "Durdur" : "Dinle"}
              </button>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, color: "#334155" }}>
                <input type="checkbox" checked={continuous} onChange={(e) => {
                  const v = e.target.checked;
                  setContinuous(v);
                  continuousRef.current = v;
                  try { localStorage.setItem(LS_CONT, v ? "1" : "0"); } catch {}
                  if (v) { setOpen(true); wantListeningRef.current = true; start(true); }
                  else { stop(true); }
                }} />
                Surekli dinle (kapatana kadar)
              </label>
            </div>
            <div style={{ fontSize: 11, color: "#64748b", lineHeight: 1.5 }}>
              Komutlar: "Urunleri ac", "Yeni urun", "Barkod 123 ac", "Hatice urununu ac/ara", "Siparisler", "Ayarlar", "Markalar", "Musteriler", "Stok 50", "Kaydet". Surekli mod: siz kapatana kadar acik kalir.
            </div>
          </div>
        </div>
      )}
    </>
  );
}
