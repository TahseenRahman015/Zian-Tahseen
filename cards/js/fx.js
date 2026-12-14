/* ==========================================================================
   FX — one full-screen canvas: falling petals, fireflies, sparkle trail,
   and fireflies that gather into text (the Z & T monogram).
   ========================================================================== */
window.FX = (function () {
  'use strict';
  const canvas = document.getElementById('fx');
  const ctx = canvas.getContext('2d');
  const coarse = matchMedia('(pointer: coarse)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, DPR = 1, running = true, last = performance.now();

  const target = { petals: 0, fireflies: 1 };
  const level = { petals: 0, fireflies: 1 };

  /* ---------- sprites ---------- */
  function sprite(size, draw) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    draw(c.getContext('2d'), size);
    return c;
  }
  const PETALS = [['#fdeef0', '#f1bcc6', '#e096a6'], ['#ffffff', '#f6d0d6', '#e9aab6'], ['#fff2f4', '#eeb1bd', '#d9899b'], ['#fff8f6', '#f4d6d4', '#e6b5b6']];
  const petalSprites = PETALS.map(([a, b, c]) => sprite(64, (g, s) => {
    g.translate(s / 2, s / 2);
    const grd = g.createLinearGradient(0, -26, 0, 26);
    grd.addColorStop(0, a); grd.addColorStop(.45, b); grd.addColorStop(1, c);
    g.fillStyle = grd;
    g.beginPath();
    g.moveTo(0, 26);
    g.bezierCurveTo(-22, 10, -18, -18, -6, -26);
    g.lineTo(0, -19);
    g.lineTo(6, -26);
    g.bezierCurveTo(18, -18, 22, 10, 0, 26);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(0, 22); g.quadraticCurveTo(-2, 0, 0, -16); g.stroke();
  }));
  const glow = sprite(64, (g, s) => {
    const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grd.addColorStop(0, 'rgba(255,252,230,1)');
    grd.addColorStop(.12, 'rgba(255,240,180,.95)');
    grd.addColorStop(.35, 'rgba(255,210,130,.35)');
    grd.addColorStop(1, 'rgba(255,190,110,0)');
    g.fillStyle = grd; g.fillRect(0, 0, s, s);
  });
  const star = sprite(48, (g, s) => {
    g.translate(s / 2, s / 2);
    const grd = g.createRadialGradient(0, 0, 0, 0, 0, s / 2);
    grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(.3, 'rgba(255,236,190,.8)'); grd.addColorStop(1, 'rgba(255,220,160,0)');
    g.fillStyle = grd;
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? 3 : s / 2, a = i * Math.PI / 4;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath(); g.fill();
  });

  /* ---------- particles ---------- */
  const MAXP = reduce ? 12 : (coarse ? 44 : 80);
  const MAXF = 170;
  const BASEF = reduce ? 10 : (coarse ? 22 : 38);
  const petals = [], flies = [], sparks = [];

  function newPetal(p, fromTop) {
    p.x = Math.random() * W * 1.2 - W * .1;
    p.y = fromTop ? -30 - Math.random() * 80 : Math.random() * H;
    p.s = (coarse ? 6 : 7) + Math.random() * (Math.random() < .2 ? 10 : 6);
    p.vy = 22 + Math.random() * 30;
    p.vx = -8 + Math.random() * 22;
    p.rot = Math.random() * 6.28; p.vr = (Math.random() - .5) * 1.6;
    p.ph = Math.random() * 6.28; p.vph = 1 + Math.random() * 1.6;
    p.img = petalSprites[(Math.random() * petalSprites.length) | 0];
    p.a = .6 + Math.random() * .4;
    return p;
  }
  function newFly(f, anywhere) {
    f.x = Math.random() * W; f.y = anywhere ? Math.random() * H : H * (.3 + Math.random() * .7);
    f.ang = Math.random() * 6.28; f.sp = 10 + Math.random() * 22;
    f.ph = Math.random() * 6.28; f.vph = 1.2 + Math.random() * 2.2;
    f.s = 14 + Math.random() * 16;
    f.tx = null; f.ty = null; f.vis = 0;
    return f;
  }
  for (let i = 0; i < MAXP; i++) petals.push({ alive: false });
  for (let i = 0; i < MAXF; i++) flies.push({ vis: 0 });

  /* ---------- formation ---------- */
  let form = null;
  function samplePoints(text, w, h, max) {
    const c = document.createElement('canvas');
    const scale = Math.min(1, 600 / w);
    const cw = Math.max(10, Math.round(w * scale)), ch = Math.max(10, Math.round(h * scale));
    c.width = cw; c.height = ch;
    const g = c.getContext('2d');
    g.fillStyle = '#000';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    let size = ch * .92;
    g.font = `${size}px "Pinyon Script", cursive`;
    const mw = g.measureText(text).width;
    if (mw > cw * .96) { size *= cw * .96 / mw; g.font = `${size}px "Pinyon Script", cursive`; }
    g.fillText(text, cw / 2, ch * .55);
    const data = g.getImageData(0, 0, cw, ch).data;
    const pts = [];
    for (let y = 0; y < ch; y += 2) for (let x = 0; x < cw; x += 2) if (data[(y * cw + x) * 4 + 3] > 128) pts.push([x / cw, y / ch]);
    for (let i = pts.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0;[pts[i], pts[j]] = [pts[j], pts[i]]; }
    // spread evenly: pick farthest-ish by stepping through shuffled list
    return pts.slice(0, max);
  }
  function formText(text, getRect) {
    const r = getRect();
    const n = Math.min(MAXF, coarse ? 120 : 160);
    form = { pts: samplePoints(text, r.width, r.height, n), getRect };
    flies.forEach((f, i) => {
      if (i < form.pts.length) {
        if (f.vis <= 0.01) newFly(f, true);
        f.pi = i;
      } else f.pi = -1;
    });
  }
  function release() {
    if (!form) return;
    form = null;
    flies.forEach(f => { f.pi = -1; f.ang = Math.random() * 6.28; f.sp = 30 + Math.random() * 50; });
  }

  /* ---------- sparkles ---------- */
  function spark(x, y, power) {
    if (sparks.length > 220) return;
    const a = Math.random() * 6.28, sp = (power || 1) * (20 + Math.random() * 90);
    sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20, life: 1, decay: .7 + Math.random() * .9, s: 8 + Math.random() * 14, rot: Math.random() * 6 });
  }
  function burst(x, y, n) { for (let i = 0; i < (n || 40); i++) spark(x, y, 2.4); }
  /* ---------- loop ---------- */
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, coarse ? 1.75 : 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
  }
  function tick(now) {
    if (!running) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    level.petals += (target.petals - level.petals) * Math.min(1, dt * 1.5);
    level.fireflies += (target.fireflies - level.fireflies) * Math.min(1, dt * 1.5);

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // petals
    const wantP = Math.round(MAXP * level.petals);
    const t = now / 1000, wind = Math.sin(t * .3) * 14 + Math.sin(t * .11) * 10;
    for (let i = 0; i < MAXP; i++) {
      const p = petals[i];
      if (!p.alive) { if (i < wantP && Math.random() < dt * 1.6) { newPetal(p, !!p.seen); p.alive = p.seen = true; } else continue; }
      p.ph += p.vph * dt; p.rot += p.vr * dt;
      p.y += p.vy * dt; p.x += (p.vx + wind + Math.sin(p.ph) * 18) * dt;
      if (p.y > H + 40 || p.x < -60 || p.x > W + 60) { p.alive = false; continue; }
      const flip = Math.cos(p.ph * 1.3);
      ctx.globalAlpha = p.a;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(flip, 1);
      ctx.drawImage(p.img, -p.s / 2, -p.s / 2, p.s, p.s);
      ctx.restore();
    }

    // fireflies + sparks are additive light
    ctx.globalCompositeOperation = 'lighter';
    const wantF = form ? 0 : Math.round(BASEF * level.fireflies);
    let rect = null;
    if (form) rect = form.getRect();
    for (let i = 0; i < MAXF; i++) {
      const f = flies[i];
      const inForm = form && f.pi >= 0;
      const shouldShow = inForm || (!form && i < wantF);
      if (shouldShow && f.vis <= 0 && f.x === undefined) newFly(f, true);
      f.vis += ((shouldShow ? 1 : 0) - f.vis) * Math.min(1, dt * (inForm ? 2.2 : 1.2));
      if (f.vis < .01) continue;
      f.ph += f.vph * dt;
      if (inForm && rect) {
        const p = form.pts[f.pi];
        const tx = rect.left + p[0] * rect.width + Math.sin(f.ph) * 1.5;
        const ty = rect.top + p[1] * rect.height + Math.cos(f.ph * .8) * 1.5;
        f.x += (tx - f.x) * Math.min(1, dt * 2.6);
        f.y += (ty - f.y) * Math.min(1, dt * 2.6);
      } else {
        f.ang += (Math.random() - .5) * 2.4 * dt;
        f.sp += ((14 + (i % 7) * 3) - f.sp) * dt * .5;
        f.x += Math.cos(f.ang) * f.sp * dt; f.y += Math.sin(f.ang) * f.sp * dt - 3 * dt;
        if (f.x < -30) f.x = W + 20; if (f.x > W + 30) f.x = -20;
        if (f.y < -30) f.y = H + 20; if (f.y > H + 30) f.y = -20;
      }
      const pulse = inForm ? (.75 + .25 * Math.sin(f.ph * 2)) : (.35 + .65 * Math.abs(Math.sin(f.ph)));
      const s = inForm ? f.s * .7 : f.s;
      ctx.globalAlpha = f.vis * pulse;
      ctx.drawImage(glow, f.x - s / 2, f.y - s / 2, s, s);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= s.decay * dt;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      s.vx *= (1 - dt * 2.2); s.vy = s.vy * (1 - dt * 2.2) + 26 * dt;
      s.x += s.vx * dt; s.y += s.vy * dt; s.rot += dt * 2;
      const sz = s.s * (.4 + s.life * .6);
      ctx.globalAlpha = Math.min(1, s.life * 1.4);
      ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
      ctx.drawImage(star, -sz / 2, -sz / 2, sz, sz);
      ctx.restore();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  }

  function init() {
    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) running = false;
      else if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); }
    });
    requestAnimationFrame(tick);
  }
  function set(o) { Object.assign(target, o); }

  return { init, set, form: formText, release, burst, spark };
})();
