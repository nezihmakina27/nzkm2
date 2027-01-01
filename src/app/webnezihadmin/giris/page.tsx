"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminGirisPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"token" | "password">("token");
  const [token, setToken] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submitToken = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (!token.trim()) { setErr("Lütfen yönetici token / anahtarını girin."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/device-authorize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: token.trim(), directLogin: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Token ile giriş başarısız.");
      router.push("/webnezihadmin");
      router.refresh();
    } catch (e: any) {
      setErr(e.message || "Giriş yapılamadı.");
    } finally {
      setLoading(false);
    }
  };

  const submitPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(""); setLoading(true);
    try {
      const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Giriş başarısız.");
      router.push("/webnezihadmin");
      router.refresh();
    } catch (e: any) {
      setErr(e.message);
    } finally { setLoading(false); }
  };

  return (
    <main className="login-page">
      <div className="login-card">
        <Link href="/" className="login-brand">
          <span className="login-brand-main">NEZİH</span>
          <span className="login-brand-sub">MAKİNA</span>
        </Link>
        <p className="eyebrow" style={{ marginTop: 24 }}>Yönetim paneli</p>
        <h1 className="login-title">Panele giriş</h1>
        <p className="login-lead">Yönetici token anahtarınızı yapıştırarak tek tıkla doğrudan panele girebilirsiniz.</p>

        <div className="login-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "token"}
            className={`login-tab ${mode === "token" ? "active" : ""}`}
            onClick={() => { setMode("token"); setErr(""); }}
          >
            Token ile Giriş
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "password"}
            className={`login-tab ${mode === "password" ? "active" : ""}`}
            onClick={() => { setMode("password"); setErr(""); }}
          >
            E-posta &amp; Şifre
          </button>
        </div>

        {mode === "token" ? (
          <form onSubmit={submitToken} className="login-form">
            <div className="field">
              <label className="field-label" htmlFor="adminToken">Yönetici Token / Cihaz Anahtarı</label>
              <div className="token-wrap">
                <input
                  id="adminToken"
                  className="field-input token-inp"
                  type={showToken ? "text" : "password"}
                  placeholder="Token anahtarını veya yetki linkini yapıştırın..."
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  required
                  autoComplete="off"
                />
                <button
                  type="button"
                  className="token-eye"
                  onClick={() => setShowToken((v) => !v)}
                  title={showToken ? "Gizle" : "Göster"}
                >
                  {showToken ? "Gizle" : "Göster"}
                </button>
              </div>
              <p className="token-hint">Hem direkt anahtarı hem de tam yetki linkini (`?key=...`) yapıştırabilirsiniz.</p>
            </div>
            {err && <p className="login-err" role="alert">{err}</p>}
            <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
              {loading ? "Doğrulanıyor..." : "Token ile Panele Gir"}
            </button>
          </form>
        ) : (
          <form onSubmit={submitPassword} className="login-form">
            <div className="field">
              <label className="field-label" htmlFor="email">E-posta</label>
              <input id="email" className="field-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="password">Şifre</label>
              <input id="password" className="field-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
            </div>
            {err && <p className="login-err" role="alert">{err}</p>}
            <button type="submit" className="btn btn-primary login-btn" disabled={loading}>{loading ? "Giriş yapılıyor..." : "Giriş yap"}</button>
          </form>
        )}
      </div>
      <style>{`
        .login-page { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: var(--bg); }
        .login-card { width: min(100%, 460px); padding: 36px; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-lg); box-shadow: var(--shadow); }
        .login-brand { display: inline-flex; flex-direction: column; line-height: 1; text-decoration: none; }
        .login-brand-main { font-size: 22px; font-weight: 600; letter-spacing: 0.14em; color: var(--ink); }
        .login-brand-sub { font-size: 10px; font-weight: 500; letter-spacing: 0.28em; color: var(--ink-3); margin-top: 6px; font-family: var(--font-mono), monospace; }
        .login-title { margin: 12px 0 0; font-size: 32px; line-height: 1.1; font-weight: 600; letter-spacing: -0.02em; color: var(--ink); }
        .login-lead { margin: 10px 0 20px; font-size: 14px; line-height: 1.65; color: var(--ink-2); }
        .login-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; padding: 4px; background: rgba(15,23,42,0.06); border-radius: 10px; margin-bottom: 20px; }
        .login-tab { height: 38px; border: 0; border-radius: 8px; background: transparent; color: var(--ink-2); font-size: 13px; font-weight: 600; cursor: pointer; transition: all .15s; }
        .login-tab.active { background: #fff; color: #003366; box-shadow: 0 2px 8px rgba(15,23,42,0.08); }
        .token-wrap { position: relative; display: flex; align-items: center; }
        .token-inp { padding-right: 68px !important; font-family: var(--font-mono), monospace; font-size: 13px; }
        .token-eye { position: absolute; right: 8px; border: 1px solid var(--line); background: #fff; color: var(--ink-2); border-radius: 6px; padding: 5px 9px; font-size: 11.5px; font-weight: 600; cursor: pointer; }
        .token-hint { margin: 6px 0 0; font-size: 12px; color: var(--ink-3); }
        .login-btn { width: 100%; justify-content: center; margin-top: 8px; }
        .login-err { margin: 0 0 14px; color: var(--danger); font-size: 14px; font-weight: 500; }
      `}</style>
    </main>
  );
}
