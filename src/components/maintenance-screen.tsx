type Props = { message?: string; until?: string };

export function MaintenanceScreen({ message, until }: Props) {
  const untilText = (() => {
    if (!until) return "";
    const d = new Date(until);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleString("tr-TR");
  })();

  return (
    <div className="nm-maintenance" role="status" aria-live="polite">
      <header className="nm-sl-top"><div className="nm-sl-topline" /></header>
      <main className="nm-sl-main">
        <div className="nm-sl-brand">
          <h1 className="nm-sl-title">NEZİH MAKİNA</h1>
          <div className="nm-sl-rule" />
          <p className="nm-sl-sub">TRİKO TEKSTİL SAN. VE TİC. LTD. ŞTİ.</p>
        </div>

        <div className="nm-maint-icon" aria-hidden="true">
          <span className="nm-maint-gear" />
          <span className="nm-maint-gear nm-maint-gear-sm" />
        </div>

        <p className="nm-maint-badge">Bakım Modu</p>
        <p className="nm-maint-msg">{message || "Sitemiz şu anda bakımda. Kısa süre içinde tekrar yayında olacağız."}</p>
        {untilText ? <p className="nm-maint-until">Planlanan açılış: <strong>{untilText}</strong></p> : null}
        <a href="/webnezihadmin" className="nm-maint-admin">Yönetici girişi</a>
      </main>
      <footer className="nm-sl-foot">
        <div className="nm-sl-partners">
          <span>SHIMA SEIKI</span><span className="nm-sl-dot">•</span>
          <span>STOLL</span><span className="nm-sl-dot">•</span>
          <span>GROZ-BECKERT</span><span className="nm-sl-dot">•</span>
          <span>SUGIURA</span><span className="nm-sl-dot">•</span>
          <span>KERN-LIEBERS</span>
        </div>
      </footer>
      <style>{`
        .nm-maintenance{position:fixed;inset:0;z-index:100000;display:flex;flex-direction:column;justify-content:space-between;min-height:100vh;overflow:hidden;background:linear-gradient(145deg,#0b2659 0%,#1a3258 100%);color:#fff;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;-webkit-font-smoothing:antialiased;}
        .nm-sl-top{width:100%;height:72px;display:flex;align-items:center;justify-content:center;padding:0 24px;}
        .nm-sl-topline{width:32px;height:1px;background:rgba(255,255,255,0.15);}
        .nm-sl-main{width:100%;max-width:42rem;margin:0 auto;padding:0 24px;display:flex;flex-direction:column;align-items:center;text-align:center;}
        .nm-sl-brand{margin-bottom:36px;}
        .nm-sl-title{margin:0;font-size:clamp(30px,6vw,60px);font-weight:300;letter-spacing:0.34em;line-height:1.15;text-transform:uppercase;color:#fff;padding-left:0.34em;}
        .nm-sl-rule{width:64px;height:1px;background:#007dc0;margin:20px auto;opacity:.8;}
        .nm-sl-sub{margin:0;font-size:clamp(10px,1.6vw,12px);font-weight:500;letter-spacing:0.28em;text-transform:uppercase;color:rgba(255,255,255,0.75);padding-left:0.28em;}
        .nm-maint-icon{position:relative;width:72px;height:72px;margin:6px 0 18px;}
        .nm-maint-gear{position:absolute;inset:0;margin:auto;width:52px;height:52px;border:3px solid rgba(0,125,192,0.45);border-radius:50%;box-sizing:border-box;animation:nmgear 6s linear infinite;}
        .nm-maint-gear::before,.nm-maint-gear::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(0,125,192,0.45);}
        .nm-maint-gear::before{width:74px;height:10px;border-radius:2px;}
        .nm-maint-gear::after{width:10px;height:74px;border-radius:2px;}
        .nm-maint-gear-sm{width:30px;height:30px;left:auto;right:-2px;top:auto;bottom:-2px;margin:0;border-width:2px;animation-direction:reverse;animation-duration:4s;opacity:.8;}
        .nm-maint-gear-sm::before{width:42px;height:7px;}
        .nm-maint-gear-sm::after{width:7px;height:42px;}
        @keyframes nmgear{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        .nm-maint-badge{margin:0 0 10px;font-size:12px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#7DD3FC;}
        .nm-maint-msg{margin:0;max-width:560px;font-size:18px;line-height:1.7;color:rgba(255,255,255,0.92);}
        .nm-maint-until{margin:16px 0 0;font-size:14px;color:rgba(255,255,255,0.72);}
        .nm-maint-until strong{color:#fff;font-weight:600;}
        .nm-sl-foot{width:100%;padding:32px 24px 40px;display:flex;align-items:center;justify-content:center;}
        .nm-sl-partners{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 14px;font-size:10px;font-weight:500;letter-spacing:.2em;color:rgba(255,255,255,0.35);text-transform:uppercase;text-align:center;}
        .nm-sl-dot{color:rgba(0,125,192,0.5);}
        @media (max-width:640px){.nm-maint-msg{font-size:16px;}.nm-sl-top{height:56px;}}
      `}</style>
    </div>
  );
}
