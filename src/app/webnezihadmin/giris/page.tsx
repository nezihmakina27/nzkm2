"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminGirisPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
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
        <p className="eyebrow" style={{ marginTop: 28 }}>Yönetim paneli</p>
        <h1 className="login-title">Panele giriş</h1>
        <p className="login-lead">Ürün, sipariş, müşteri ve kar-zarar takibini buradan yönetin.</p>

        <form onSubmit={submit} className="login-form">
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
        <Link href="/" className="login-back">Siteye dön</Link>
      </div>
      <style>{`
        .login-page { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: var(--bg); }
        .login-card { width: min(100%, 460px); padding: 36px; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-lg); box-shadow: var(--shadow); }
        .login-brand { display: inline-flex; flex-direction: column; line-height: 1; text-decoration: none; }
        .login-brand-main { font-size: 22px; font-weight: 600; letter-spacing: 0.14em; color: var(--ink); }
        .login-brand-sub { font-size: 10px; font-weight: 500; letter-spacing: 0.28em; color: var(--ink-3); margin-top: 6px; font-family: var(--font-mono), monospace; }
        .login-title { margin: 12px 0 0; font-size: 34px; line-height: 1.1; font-weight: 600; letter-spacing: -0.02em; color: var(--ink); }
        .login-lead { margin: 12px 0 24px; font-size: 15px; line-height: 1.7; color: var(--ink-2); }
        .login-btn { width: 100%; justify-content: center; margin-top: 8px; }
        .login-err { margin: 0 0 14px; color: var(--danger); font-size: 14px; }
        .login-back { display: inline-block; margin-top: 16px; font-size: 14px; color: var(--accent); font-weight: 500; }
      `}</style>
    </main>
  );
}
