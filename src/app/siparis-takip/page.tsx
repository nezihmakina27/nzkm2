"use client";

import { useState } from "react";
import Link from "next/link";
import { PackageSearch, Search } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { formatPrice } from "@/lib/utils";
import { useStoreSettings } from "@/lib/use-store-settings";
import { useLang } from "@/components/lang-provider";
import { LANG_META, type DictKey } from "@/lib/i18n";

const STEPS: { key: string; tKey: DictKey }[] = [
  { key: "beklemede", tKey: "stepReceived" },
  { key: "onaylandi", tKey: "stepApproved" },
  { key: "hazirlaniyor", tKey: "stepPreparing" },
  { key: "kargoda", tKey: "stepShipped" },
  { key: "tamamlandi", tKey: "stepDelivered" },
];

type Result = {
  orderNo: string; status: string; createdAt: string; dueAt: string | null; total: number;
  items: { name: string; sku: string; quantity: number }[];
  logs: { status: string; note: string | null; createdAt: string }[];
};

export default function SiparisTakipPage() {
  const { texts } = useStoreSettings();
  const { lang, t } = useLang();
  const trackTitleText = lang === "tr" ? texts.trackTitle : t("trackTitle");
  const trackLeadText = lang === "tr" ? texts.trackLead : t("trackLead");
  const trackButtonText = lang === "tr" ? texts.trackButton : t("trackButton");
  const [orderNo, setOrderNo] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(""); setResult(null); setLoading(true);
    try {
      const res = await fetch("/api/orders/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderNo, phone }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("trackFailed"));
      setResult(data);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  const stepIndex = result ? (result.status === "iptal" ? -1 : Math.max(0, STEPS.findIndex((s) => s.key === result.status))) : 0;

  return (
    <>
      <SiteHeader />
      <main className="page-top">
        <div className="container track-wrap">
          <div className="breadcrumb"><Link href="/">{t("home")}</Link><span className="sep">/</span><span>{t("orderTracking")}</span></div>
          <div className="track-head">
            <h1 className="section-title">{trackTitleText}</h1>
            <p className="section-lead">{trackLeadText}</p>
          </div>

          <form className="track-form" onSubmit={submit}>
            <div className="field"><label className="field-label" htmlFor="t-no">{t("orderNoLabel")}</label><input id="t-no" className="field-input" value={orderNo} onChange={(e) => setOrderNo(e.target.value.toUpperCase())} placeholder="NM-261209-AB12C" required /></div>
            <div className="field"><label className="field-label" htmlFor="t-phone">{t("phoneLabel")}</label><input id="t-phone" className="field-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="05XX XXX XX XX" required /></div>
            <button type="submit" className="btn btn-primary track-btn" disabled={loading}><Search size={16} /> {loading ? t("searching") : trackButtonText}</button>
          </form>
          {err && <p className="track-err" role="alert">{err}</p>}

          {result && (
            <div className="track-result">
              <div className="track-result-head">
                <div>
                  <p className="track-no">{result.orderNo}</p>
                  <p className="track-date">{t("issuedLabel")}: {new Date(result.createdAt).toLocaleString(LANG_META[lang].locale)}{result.dueAt ? ` · ${t("dueLabel")}: ${new Date(result.dueAt).toLocaleDateString(LANG_META[lang].locale)}` : ""}</p>
                </div>
                <p className="track-total">{formatPrice(result.total, LANG_META[lang].locale)}</p>
              </div>

              {result.status === "iptal" ? (
                <p className="track-cancel">{t("cancelledText")}</p>
              ) : (
                <ol className="track-steps">
                  {STEPS.map((s, idx) => (
                    <li key={s.key} className={`track-step ${idx < stepIndex ? "done" : ""} ${idx === stepIndex ? "current" : ""}`}>
                      <span className="track-dot" aria-hidden="true">{idx <= stepIndex ? "✓" : idx + 1}</span>
                      <span className="track-step-label">{t(s.tKey)}</span>
                    </li>
                  ))}
                </ol>
              )}

              <div className="track-grid">
                <div className="track-block">
                  <p className="track-block-title">{t("products")}</p>
                  {result.items.map((i, idx) => (
                    <div key={idx} className="track-item"><span>{i.name} <span className="track-sku">({i.sku})</span></span><span>× {i.quantity}</span></div>
                  ))}
                </div>
                <div className="track-block">
                  <p className="track-block-title">{t("historyTitle")}</p>
                  {result.logs.map((l, idx) => (
                    <div key={idx} className="track-log"><span className="track-log-dot" aria-hidden="true" /><span className="track-log-status">{l.status}</span><span className="track-log-date">{new Date(l.createdAt).toLocaleString(LANG_META[lang].locale)}</span></div>
                  ))}
                </div>
              </div>

              <div className="track-help">
                <PackageSearch size={18} aria-hidden="true" />
              </div>
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
      <style dangerouslySetInnerHTML={{ __html: `
        .track-wrap { max-width: 880px; padding-bottom: 72px; }
        .track-head { margin-bottom: 28px; padding-bottom: 28px; border-bottom: 1px solid var(--line); }
        .track-form { display: grid; grid-template-columns: minmax(0,1.2fr) minmax(0,0.9fr) auto; gap: 14px; align-items: end; }
        .track-form .field { margin-bottom: 0; }
        .track-btn { min-height: 46px; }
        .track-err { margin: 14px 0 0; color: var(--danger); font-size: 14px; }
        .track-result { margin-top: 24px; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-lg); padding: 24px; }
        .track-result-head { display: flex; justify-content: space-between; gap: 16px; align-items: flex-start; flex-wrap: wrap; padding-bottom: 18px; border-bottom: 1px solid var(--line); }
        .track-no { margin: 0; font-family: var(--font-mono), monospace; font-size: 18px; font-weight: 600; color: var(--ink); }
        .track-date { margin: 6px 0 0; font-size: 13px; color: var(--ink-3); }
        .track-total { margin: 0; font-size: 20px; font-weight: 600; color: var(--ink); }
        .track-cancel { margin: 18px 0 0; padding: 12px 14px; background: var(--danger-pale); color: var(--danger); border-radius: 6px; font-size: 14px; }
        .track-steps { list-style: none; margin: 22px 0 0; padding: 0; display: grid; grid-template-columns: repeat(5, minmax(0,1fr)); gap: 8px; }
        .track-step { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; position: relative; }
        .track-step::before { content: ""; position: absolute; top: 13px; left: 26px; right: 0; height: 2px; background: var(--line); }
        .track-step:last-child::before { display: none; }
        .track-step.done::before { background: var(--accent); }
        .track-dot { width: 28px; height: 28px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: var(--bg-alt); color: var(--ink-3); font-size: 12px; font-weight: 600; border: 1px solid var(--line-strong); position: relative; z-index: 1; font-family: var(--font-mono), monospace; }
        .track-step.done .track-dot { background: var(--accent); color: var(--btn-ink, var(--bg)); border-color: var(--accent); }
        .track-step.current .track-dot { background: var(--surface); color: var(--accent); border: 2px solid var(--accent); }
        .track-step-label { font-size: 12px; color: var(--ink-3); line-height: 1.4; }
        .track-step.current .track-step-label { color: var(--ink); font-weight: 600; }
        .track-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 24px; }
        .track-block { border: 1px solid var(--line); border-radius: var(--radius); padding: 16px; }
        .track-block-title { margin: 0 0 10px; font-family: var(--font-mono), monospace; font-size: 10px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--ink-3); }
        .track-item { display: flex; justify-content: space-between; gap: 12px; padding: 7px 0; border-bottom: 1px solid var(--line); font-size: 13.5px; color: var(--ink-2); }
        .track-item:last-child { border-bottom: none; }
        .track-sku { color: var(--ink-3); font-family: var(--font-mono), monospace; font-size: 11px; }
        .track-log { display: flex; gap: 8px; align-items: baseline; padding: 5px 0; font-size: 12.5px; flex-wrap: wrap; }
        .track-log-dot { width: 6px; height: 6px; border-radius: 99px; background: var(--accent); flex-shrink: 0; }
        .track-log-status { color: var(--ink); font-weight: 500; }
        .track-log-date { color: var(--ink-3); font-size: 12px; }
        .track-help { display: flex; gap: 10px; align-items: center; margin-top: 20px; padding: 12px 14px; background: var(--bg-alt); border-radius: 6px; color: var(--ink-2); font-size: 13px; }
        .track-help p { margin: 0; }
        .track-help a { color: var(--accent); font-weight: 500; }
        @media (max-width: 800px) { .track-form { grid-template-columns: 1fr; } .track-grid { grid-template-columns: 1fr; } }
        @media (max-width: 560px) { .track-steps { grid-template-columns: 1fr; } .track-step { flex-direction: row; align-items: center; } .track-step::before { display: none; } }
      ` }} />
    </>
  );
}
