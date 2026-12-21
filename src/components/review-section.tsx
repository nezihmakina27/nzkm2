"use client";

import { useState } from "react";
import { Star } from "lucide-react";

type R = { id: string; name: string; rating: number; comment: string; createdAt: string };

export function ReviewSection({ productId, initialReviews }: { productId: string; initialReviews: R[] }) {
  const [reviews] = useState(initialReviews);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");
  const [msg, setMsg] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setMsg("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, name, rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Bir hata oluştu.");
      setStatus("ok");
      setMsg("Yorumunuz alındı. Onaylandıktan sonra görünecektir.");
      setName(""); setComment(""); setRating(5);
    } catch (err: any) {
      setStatus("err");
      setMsg(err.message || "Bir hata oluştu.");
    }
  };

  return (
    <section className="reviews">
      <div className="reviews-head">
        <div>
          <h2 className="reviews-title">Ürün değerlendirmeleri</h2>
        </div>
        <p className="reviews-count">{reviews.length} onaylı yorum</p>
      </div>

      <div className="reviews-grid">
        <div className="reviews-list">
          {reviews.length > 0 ? reviews.map((r) => (
            <article key={r.id} className="review-card">
              <div className="review-top">
                <div className="review-stars" aria-label={`${r.rating} / 5`}>
                  {[1,2,3,4,5].map((n) => <Star key={n} size={14} fill={n <= r.rating ? "#A97A28" : "none"} color={n <= r.rating ? "#A97A28" : "#C8C9C5"} />)}
                </div>
                <span className="review-date">{new Date(r.createdAt).toLocaleDateString("tr-TR")}</span>
              </div>
              <p className="review-name">{r.name}</p>
              <p className="review-comment">{r.comment}</p>
            </article>
          )) : (
            <div className="empty-state">
              <h3>Henüz onaylı yorum yok</h3>
              <p>Bu ürün için ilk değerlendirmeyi siz bırakabilirsiniz. Yorumunuz kontrol sonrası yayınlanır.</p>
            </div>
          )}
        </div>

        <div className="review-form-wrap">
          <h3 className="review-form-title">Yorum bırak</h3>
          <p className="review-form-lead">Deneyiminizi paylaşın. Yorumlar yönetici onayından sonra görünür.</p>
          <form onSubmit={submit}>
            <div className="field">
              <label className="field-label" htmlFor="r-name">Adınız</label>
              <input id="r-name" className="field-input" value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} placeholder="Ad Soyad" />
            </div>
            <div className="field">
              <span className="field-label">Puan</span>
              <div className="rating-pick" role="radiogroup" aria-label="Puan">
                {[1,2,3,4,5].map((n) => (
                  <button key={n} type="button" className={`rating-btn ${rating >= n ? "on" : ""}`} onClick={() => setRating(n)} aria-label={`${n} yıldız`} aria-pressed={rating === n}>
                    <Star size={18} fill={rating >= n ? "#A97A28" : "none"} color={rating >= n ? "#A97A28" : "#8A8D87"} />
                  </button>
                ))}
              </div>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="r-comment">Yorumunuz</label>
              <textarea id="r-comment" className="field-textarea" value={comment} onChange={(e) => setComment(e.target.value)} required minLength={5} maxLength={800} placeholder="Ürün hakkında deneyiminizi yazın" />
            </div>
            {msg && <p className={`form-msg ${status === "err" ? "err" : "ok"}`} role="status">{msg}</p>}
            <button type="submit" className="btn btn-primary" disabled={status === "loading"}>
              {status === "loading" ? "Gönderiliyor..." : "Yorumu gönder"}
            </button>
          </form>
        </div>
      </div>

      <style>{`
        .reviews { padding: 40px 0 72px; border-top: 1px solid var(--line); }
        .reviews-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; flex-wrap: wrap; margin-bottom: 28px; }
        .reviews-title { margin: 12px 0 0; font-size: clamp(24px, 3vw, 34px); line-height: 1.2; font-weight: 600; letter-spacing: -0.02em; color: var(--ink); }
        .reviews-count { margin: 0; font-size: 13px; color: var(--ink-3); font-family: var(--font-mono), monospace; }
        .reviews-grid { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.7fr); gap: 40px; align-items: start; }
        .reviews-list { display: flex; flex-direction: column; gap: 16px; }
        .review-card { padding: 20px; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); }
        .review-top { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 10px; }
        .review-stars { display: flex; gap: 2px; }
        .review-date { font-size: 12px; color: var(--ink-3); }
        .review-name { margin: 0; font-size: 14px; font-weight: 600; color: var(--ink); }
        .review-comment { margin: 8px 0 0; font-size: 14px; line-height: 1.75; color: var(--ink-2); }
        .review-form-wrap { padding: 24px; background: var(--bg-alt); border: 1px solid var(--line); border-radius: var(--radius-lg); }
        .review-form-title { margin: 0; font-size: 20px; font-weight: 600; color: var(--ink); }
        .review-form-lead { margin: 8px 0 20px; font-size: 14px; line-height: 1.7; color: var(--ink-2); }
        .rating-pick { display: flex; gap: 4px; }
        .rating-btn { width: 36px; height: 36px; display: inline-flex; align-items: center; justify-content: center; border-radius: 4px; }
        .rating-btn:hover { background: rgba(24,25,24,0.04); }
        .form-msg { margin: 0 0 14px; font-size: 14px; line-height: 1.6; }
        .form-msg.ok { color: var(--accent); }
        .form-msg.err { color: var(--danger); }
        @media (max-width: 980px) { .reviews-grid { grid-template-columns: 1fr; } }
      `}</style>
    </section>
  );
}
