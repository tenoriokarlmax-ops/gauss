/* intro.js — Gauss splash: loading screen (My Melody) → welcome screen with sparkles.
   Drop-in, self-contained: no frameworks, no image files.
   Use:  <script src="intro.js"></script>  as the FIRST thing inside <body> in index.html. */
(() => {
  /* ===== TWEAK ME ===== */
  const CFG = {
    loadingMs: 3000,      // how long the loading screen shows
    welcomeAutoMs: 6000,  // auto-dismiss the welcome screen after this long (0 = wait for the button)
    sparkles: 140,        // twinkling stars on the welcome screen (fewer on phones)
    burst: 40,            // sparkles that shoot out from the center on entry
    fadeMs: 600,          // fade duration for both screens
    oncePerSession: false // true = show only the first time per browser session
  };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  try { if (CFG.oncePerSession && sessionStorage.getItem("gauss-intro")) return; } catch (e) {}

  /* ===== My Melody–style mascot (inline SVG, same look as the help bubble) ===== */
  const melody = (cls) => `<svg class="${cls}" viewBox="0 0 120 120" aria-hidden="true">
    <ellipse cx="38" cy="24" rx="11" ry="26" transform="rotate(-10 38 24)" fill="#f29bb9"/><ellipse cx="38" cy="26" rx="5" ry="17" transform="rotate(-10 38 26)" fill="#fbd3e1"/>
    <ellipse cx="82" cy="24" rx="11" ry="26" transform="rotate(10 82 24)" fill="#f29bb9"/><ellipse cx="82" cy="26" rx="5" ry="17" transform="rotate(10 82 26)" fill="#fbd3e1"/>
    <circle cx="60" cy="68" r="44" fill="#f6a9c4"/><ellipse cx="60" cy="74" rx="31" ry="26" fill="#fff6f8"/>
    <circle cx="47" cy="72" r="3.4" fill="#2a2027"/><circle cx="73" cy="72" r="3.4" fill="#2a2027"/>
    <ellipse cx="60" cy="79" rx="4" ry="2.8" fill="#f08aa8"/><circle cx="38" cy="82" r="5" fill="#f9bfd1"/><circle cx="82" cy="82" r="5" fill="#f9bfd1"/>
    <g transform="translate(88 40) rotate(15)" fill="#b0245c"><path d="M0 0C-6-13-24-11-20 0C-24 11-6 13 0 0ZM0 0C6-13 24-11 20 0C24 11 6 13 0 0Z"/><circle r="4" fill="#fbe6ee"/></g></svg>`;

  /* ===== Styles (uses your theme variables; fallbacks make it work standalone) ===== */
  const css = `
  html.gi-lock,html.gi-lock body{overflow:hidden}
  .gi-layer{position:fixed;inset:0;z-index:2000;display:grid;place-items:center;text-align:center;padding:24px;
    transition:opacity ${CFG.fadeMs}ms ease,visibility ${CFG.fadeMs}ms ease;font-family:var(--serif,"Fraunces",Georgia,serif);color:var(--ink,#2a2027)}
  .gi-layer.gi-hide{opacity:0;visibility:hidden;pointer-events:none}
  #gi-loader{background:linear-gradient(160deg,var(--blush,#fbe6ee),var(--blush-2,#f6cfdd) 60%,#f3b9cf)}
  #gi-welcome{background:radial-gradient(circle at 50% 45%,#fff 0%,var(--blush,#fbe6ee) 35%,var(--blush-2,#f6cfdd) 75%,#eba8c2 100%)}
  #gi-sparkles{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .gi-box{position:relative;display:grid;justify-items:center;gap:14px}
  .gi-mel{width:clamp(120px,32vw,170px);height:auto;animation:gi-bounce 1.2s ease-in-out infinite;transform-origin:50% 100%}
  .gi-shadow{width:90px;height:12px;border-radius:50%;background:rgba(176,36,92,.18);animation:gi-shadow 1.2s ease-in-out infinite}
  .gi-dots{display:flex;gap:8px}.gi-dots i{width:11px;height:11px;border-radius:50%;background:var(--rose,#b0245c);animation:gi-pulse 1s ease-in-out infinite}
  .gi-dots i:nth-child(2){animation-delay:.15s}.gi-dots i:nth-child(3){animation-delay:.3s}
  .gi-load-text{margin:0;font-size:18px;font-weight:600;color:var(--rose-dark,#8e1b4a);letter-spacing:.02em}
  .gi-mini{width:clamp(70px,18vw,96px);height:auto}
  .gi-title{margin:0;font-size:clamp(44px,12vw,84px);line-height:1.05;font-weight:600;color:var(--rose,#b0245c);text-shadow:0 4px 18px rgba(255,255,255,.9)}
  .gi-sub{margin:0;max-width:30ch;font-size:clamp(16px,4vw,21px);color:var(--ink,#2a2027)}
  .gi-btn{margin-top:8px;min-height:50px;padding:0 34px;border:0;border-radius:999px;background:var(--rose,#b0245c);color:#fff;font:700 17px var(--sans,"Figtree",system-ui,sans-serif);cursor:pointer;box-shadow:0 8px 22px rgba(176,36,92,.35)}
  .gi-btn:hover{background:var(--rose-dark,#8e1b4a)}
  .gi-pop{opacity:0}
  .gi-go .gi-pop{animation:gi-pop .75s cubic-bezier(.34,1.56,.64,1) both;animation-delay:var(--d,0s)}  /* springy scale-in, staggered */
  @keyframes gi-bounce{0%,100%{transform:translateY(0) scale(1,1)}50%{transform:translateY(-16px) scale(.97,1.04)}}
  @keyframes gi-shadow{0%,100%{transform:scaleX(1);opacity:1}50%{transform:scaleX(.7);opacity:.55}}
  @keyframes gi-pulse{0%,100%{transform:scale(.6);opacity:.4}50%{transform:scale(1.15);opacity:1}}
  @keyframes gi-pop{0%{opacity:0;transform:scale(.3) translateY(20px)}100%{opacity:1;transform:none}}
  @media (prefers-reduced-motion:reduce){.gi-layer{transition:none}.gi-mel,.gi-shadow,.gi-dots i{animation:none}.gi-pop{opacity:1!important;animation:none!important}}`;

  /* ===== Build the two layers ===== */
  const start = () => {
    const root = document.documentElement;
    const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    root.classList.add("gi-lock");
    const loader = Object.assign(document.createElement("div"), { id: "gi-loader", className: "gi-layer", role: "status",
      innerHTML: `<div class="gi-box">${melody("gi-mel")}<div class="gi-shadow"></div><div class="gi-dots" aria-hidden="true"><i></i><i></i><i></i></div><p class="gi-load-text">Loading…</p></div>` });
    const welcome = Object.assign(document.createElement("div"), { id: "gi-welcome", className: "gi-layer gi-hide", role: "dialog",
      innerHTML: `<canvas id="gi-sparkles" aria-hidden="true"></canvas><div class="gi-box">
        <div class="gi-pop" style="--d:.1s">${melody("gi-mini")}</div>
        <h1 class="gi-title gi-pop" style="--d:.3s" id="gi-h">Welcome!</h1>
        <p class="gi-sub gi-pop" style="--d:.6s">Gauss — reduce any system, balance any equation</p>
        <button type="button" class="gi-btn gi-pop" style="--d:.9s" id="gi-enter">Let’s go</button></div>` });
    welcome.setAttribute("aria-modal", "true"); welcome.setAttribute("aria-labelledby", "gi-h");
    document.body.prepend(welcome, loader);

    /* ===== Sparkles (canvas) ===== */
    const cv = welcome.querySelector("canvas"), ctx = cv.getContext("2d");
    const COLORS = ["#b0245c", "#ffffff", "#ffd36e", "#f08aa8", "#ffffff"];
    let W = 0, H = 0, stars = [], bursts = [], raf = 0, running = false, last = 0;
    const star = (x, y, r) => { ctx.beginPath(); ctx.moveTo(x, y - r);                       // four-point star
      [[x + r, y], [x, y + r], [x - r, y], [x, y - r]].forEach(([px, py]) => ctx.quadraticCurveTo(x, y, px, py)); ctx.fill(); };
    const size = () => { const d = devicePixelRatio || 1; W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.round(CFG.sparkles * (W < 600 ? 0.6 : 1));
      stars = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 3 + Math.random() * 9, p: Math.random() * 6.28, s: 1 + Math.random() * 2.5, c: COLORS[(Math.random() * COLORS.length) | 0] })); };
    const burstNow = () => { for (let i = 0; i < CFG.burst; i++) { const a = Math.random() * 6.28, v = 120 + Math.random() * 380;
      bursts.push({ x: W / 2, y: H / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 4 + Math.random() * 9, life: 1.1 + Math.random() * 1, t: 0, c: COLORS[(Math.random() * COLORS.length) | 0] }); } };
    const draw = (now) => { const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; ctx.clearRect(0, 0, W, H);
      stars.forEach((s) => { ctx.fillStyle = s.c; ctx.globalAlpha = reduced ? 0.55 : 0.2 + 0.8 * (0.5 + 0.5 * Math.sin((now / 1000) * s.s + s.p)); star(s.x, s.y, s.r); });
      bursts = bursts.filter((b) => (b.t += dt) < b.life); bursts.forEach((b) => { b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 0.97; b.vy *= 0.97;
        ctx.fillStyle = b.c; ctx.globalAlpha = 1 - b.t / b.life; star(b.x, b.y, b.r * (1 - 0.4 * b.t / b.life)); });
      ctx.globalAlpha = 1; if (running && !reduced) raf = requestAnimationFrame(draw); };

    /* ===== Sequence: loading → welcome → site ===== */
    let done = false, auto = 0;
    const finish = () => { if (done) return; done = true; clearTimeout(auto); welcome.classList.add("gi-hide");
      setTimeout(() => { running = false; cancelAnimationFrame(raf); welcome.remove(); root.classList.remove("gi-lock"); removeEventListener("resize", size);
        try { sessionStorage.setItem("gauss-intro", "1"); } catch (e) {} document.dispatchEvent(new Event("intro:done")); }, reduced ? 0 : CFG.fadeMs); };
    const showWelcome = () => { size(); addEventListener("resize", size); welcome.classList.remove("gi-hide"); welcome.classList.add("gi-go");
      running = true; if (!reduced) burstNow(); raf = requestAnimationFrame(draw); welcome.querySelector("#gi-enter").focus({ preventScroll: true });
      if (CFG.welcomeAutoMs) auto = setTimeout(finish, CFG.welcomeAutoMs); };
    welcome.querySelector("#gi-enter").addEventListener("click", finish);
    addEventListener("keydown", (e) => { if (e.key === "Escape") finish(); });
    setTimeout(() => { loader.classList.add("gi-hide"); showWelcome(); setTimeout(() => loader.remove(), reduced ? 0 : CFG.fadeMs); }, CFG.loadingMs);
  };
  document.body ? start() : document.addEventListener("DOMContentLoaded", start);
})();
