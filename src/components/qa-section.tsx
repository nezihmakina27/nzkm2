"use client";

import { useState } from "react";
import { HelpCircle, MessageSquare } from "lucide-react";

type Q = { id: string; name: string; comment: string; answer: string | null; createdAt: string };

export function QaSection({ productId, initial }: { productId: string; initial: Q[] }) {
  const [items] = useState(initial);
  const [name, setName] = useState("");
  const [question, setQuestion] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");
  const [msg, setMsg] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading"); setMsg("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, name, comment: question, type: "soru" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gönderilemedi.");
      setStatus("ok");
      setMsg("Sorunuz alındı. Yanıtlandığında burada görünecek.");
      setName(""); setQuestion("");
    } catch (e: any) {
      setStatus("err");
      setMsg(e.message || "Bir hata oluştu.");
    }
  };

  return (
    <section className="qa">
      <div className="qa-head">
        <div>
          <h2 className="qa-title">Ürün hakkında sorular</h2>
        </div>
        <p className="qa-count">{items.length} yanıtlanmış soru</p>
      </div>

      <div className="qa-grid">
        <div className="qa-list">
          {items.length > 0 ? items.map((q) => (
            <article key={q.id} className="qa-item">
              <div className="qa-q">
                <span className="qa-badge">S</span>
                <div>
                  <p className="qa-text">{q.comment}</p>
                  <p className="qa-meta">{q.name} · {new Date(q.createdAt).toLocaleDateString("tr-TR")}</p>
                </div>
              </div>
              {q.answer && (
                <div className="qa-a">
                  <span className="qa-badge qa-badge-a">C</span>
                  <div>
                    <p className="qa-text">{q.answer}</p>
                    <p className="qa-meta">Nezih Makina</p>
                  </div>
                </div>
              )}
            </article>
          )) : (
            <div className="empty-state">
              <h3>Henüz soru yok</h3>
              <p>Bu ürün hakkında ilk soruyu siz sorun. Yanıtlandığında burada yayınlanır.</p>
            </div>
          )}
        </div>

        <form className="qa-form" onSubmit={submit}>
          <h3 className="qa-form-title"><HelpCircle size={16} /> Soru sor</h3>
          <p className="qa-form-lead">Makina modelinizi yazarsanız uyum konusunda daha net yanıt veririz.</p>
          <div className="field">
            <label className="field-label" htmlFor="qa-name">Adınız</label>
            <input id="qa-name" className="field-input" value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="qa-q">Sorunuz</label>
            <textarea id="qa-q" className="field-textarea" value={question} onChange={(e) => setQuestion(e.target.value)} required minLength={5} maxLength={800} placeholder="Örn. Bu rulman X-200 modeline uyar mı?" />
          </div>
          {msg && <p className={`form-msg ${status === "err" ? "err" : "ok"}`} role="status">{msg}</p>}
          <button type="submit" className="btn btn-primary" disabled={status === "loading"}>
            <MessageSquare size={15} /> {status === "loading" ? "Gönderiliyor..." : "Soruyu gönder"}
          </button>
        </form>
      </div>

      <style>{`
        .qa { padding: 40px 0 72px; border-top: 1px solid var(--line); }
        .qa-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; flex-wrap: wrap; margin-bottom: 28px; }
        .qa-title { margin: 12px 0 0; font-size: clamp(24px, 3vw, 34px); line-height: 1.2; font-weight: 600; letter-spacing: -0.02em; color: var(--ink); }
        .qa-count { margin: 0; font-size: 13px; color: var(--ink-3); font-family: var(--font-mono), monospace; }
        .qa-grid { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.7fr); gap: 40px; align-items: start; }
        .qa-list { display: flex; flex-direction: column; gap: 14px; }
        .qa-item { padding: 18px; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); }
        .qa-q, .qa-a { display: flex; gap: 12px; align-items: flex-start; }
        .qa-a { margin-top: 12px; padding-top: 12px; border-top: 1px dashed var(--line); }
        .qa-badge { width: 22px; height: 22px; border-radius: 50%; background: var(--bg-alt); color: var(--ink-2); display: inline-flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600; flex-shrink: 0; font-family: var(--font-mono), monospace; }
        .qa-badge-a { background: var(--accent-pale); color: var(--accent-text, var(--accent)); }
        .qa-text { margin: 2px 0 0; font-size: 14px; line-height: 1.7; color: var(--ink-2); }
        .qa-meta { margin: 6px 0 0; font-size: 12px; color: var(--ink-3); }
        .qa-form { padding: 24px; background: var(--bg-alt); border: 1px solid var(--line); border-radius: var(--radius-lg); }
        .qa-form-title { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 18px; font-weight: 600; color: var(--ink); }
        .qa-form-lead { margin: 8px 0 20px; font-size: 14px; line-height: 1.7; color: var(--ink-2); }
        .form-msg { margin: 0 0 14px; font-size: 14px; line-height: 1.6; }
        .form-msg.ok { color: var(--accent); }
        .form-msg.err { color: var(--danger); }
        @media (max-width: 980px) { .qa-grid { grid-template-columns: 1fr; } }
      `}</style>
    </section>
  );
}
