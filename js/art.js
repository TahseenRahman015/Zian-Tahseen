/* ==========================================================================
   ART — every illustration is generated here as SVG (no image files).
   Seeded randomness keeps the artwork identical on every visit.

   Envelope page : a soft-focus cherry-blossom hall with crystal strands,
                   sheer drapes and fairy lights.
   Card page     : a silver-foil die-cut card with embossed roses, set on
                   satin with pearls, a glass ginkgo leaf, a satin ribbon
                   and baby's breath; the venue sits inside a floral arch.
   ========================================================================== */
window.ART = (function () {
  'use strict';

  /* ---------- helpers ---------- */
  const f = n => Math.round(n * 10) / 10;
  const f2 = n => Math.round(n * 100) / 100;
  const D2R = Math.PI / 180;
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const rr = (r, a, b) => a + r() * (b - a);
  const K = (W, H) => Math.max(0.62, Math.min(1.3, Math.min(W, H) / 720));

  function hex(c) { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function mix(a, b, t) {
    const A = hex(a), B = hex(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }
  /* point + tangent angle (degrees) on a cubic bezier given as [x0,y0,x1,y1,x2,y2,x3,y3] */
  function cub(P, t) {
    const u = 1 - t;
    return {
      x: u * u * u * P[0] + 3 * u * u * t * P[2] + 3 * u * t * t * P[4] + t * t * t * P[6],
      y: u * u * u * P[1] + 3 * u * u * t * P[3] + 3 * u * t * t * P[5] + t * t * t * P[7],
      a: Math.atan2(
        3 * u * u * (P[3] - P[1]) + 6 * u * t * (P[5] - P[3]) + 3 * t * t * (P[7] - P[5]),
        3 * u * u * (P[2] - P[0]) + 6 * u * t * (P[4] - P[2]) + 3 * t * t * (P[6] - P[4])
      ) / D2R
    };
  }
  function setSvg(el, W, H, html) {
    if (!el) return;
    el.setAttribute('viewBox', `0 0 ${Math.round(W)} ${Math.round(H)}`);
    el.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    el.innerHTML = html;
  }

  /* ---------- palettes ---------- */
  const ROSES = {
    blush: ['#fff8f7', '#f8e1e2', '#eec4c8', '#d89ca5'],
    ivory: ['#fffdf9', '#f9f0e7', '#efdfd1', '#d6bcaa'],
    mauve: ['#f8e8ec', '#ebc8d2', '#d6a2b2', '#b37b8d'],
    peach: ['#fff6f0', '#f9e0d3', '#f0c5b1', '#d9a18b']
  };
  const HYD = ['#f8f1ea', '#f1e2e7', '#ead5df', '#f4e7de', '#e6cfd9'];
  // blossom masses glowing against a twilight sky
  const CANOPY = ['#f6bfd1', '#ec9fbb', '#fcd6e3', '#de88aa', '#ffe4ee', '#cf7ea3'];

  /* ---------- shared <defs> ---------- */
  /* a cherry blossom as in the photos: five broad, softly notched petals that are
     near-white at the rim and flush pink toward a deep rose heart, fine veins, and a
     crown of long pale filaments tipped with coral anthers */
  function sakuraSym(id, grad) {
    const petal = 'M0,-3 C-10,-8 -19,-19 -15.5,-30.5 C-13,-37.5 -6,-39.5 -1.6,-34.5 L0,-31.5 L1.6,-34.5 C6,-39.5 13,-37.5 15.5,-30.5 C19,-19 10,-8 0,-3Z';
    const veins = 'M0,-5 L0,-28 M0,-6 Q-4.5,-17 -8.5,-27 M0,-6 Q4.5,-17 8.5,-27 M0,-7 Q-8,-15 -12.5,-22 M0,-7 Q8,-15 12.5,-22';
    const jit = [0, 4, -3, 2, -4];
    let s = `<g id="${id}">`;
    [0, 72, 144, 216, 288].forEach((a, i) => {
      s += `<g transform="rotate(${a + jit[i]})"><path d="${petal}" fill="url(#${grad})" stroke="#f1bccb" stroke-opacity=".7" stroke-width=".45"/><path d="${veins}" fill="none" stroke="#e59ab2" stroke-opacity=".38" stroke-width=".42"/></g>`;
    });
    let st = '', tips = '';
    for (let i = 0; i < 20; i++) {
      const an = i / 20 * Math.PI * 2 + (i % 2) * .09, l = 12.5 + (i * 7 % 5) * 1.6;
      const x = f(Math.cos(an) * l), y = f(Math.sin(an) * l);
      const cx = f(Math.cos(an + .12) * l * .55), cy = f(Math.sin(an + .12) * l * .55);
      st += `M0,0Q${cx},${cy} ${x},${y}`;
      tips += `<ellipse cx="${x}" cy="${y}" rx="1.25" ry=".9" transform="rotate(${f(an / D2R)} ${x} ${y})"/>`;
    }
    s += `<circle r="6.5" fill="#e0587f" opacity=".35"/>`;
    s += `<path d="${st}" stroke="#fbe3ea" stroke-width=".5" fill="none"/><g fill="#e98e6a">${tips}</g>`;
    s += `<circle r="3.2" fill="#c63d66"/><circle r="1.5" fill="#9e2c52"/>`;
    return s + '</g>';
  }
  /* a closed pink bud with its little bronze cap */
  function budSym() {
    return `<linearGradient id="g-bud" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#d2557c"/><stop offset=".55" stop-color="#ef93ae"/><stop offset="1" stop-color="#fcd2de"/></linearGradient>
      <g id="sym-bud"><path d="M0,3 C-5.5,-1 -5.5,-10 0,-15.5 C5.5,-10 5.5,-1 0,3Z" fill="url(#g-bud)"/><path d="M-1.5,-12 C-2.5,-8 -2.2,-3 -.5,1" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".8"/><path d="M-3.4,2 L0,8 L3.4,2 C1.5,3.6 -1.5,3.6 -3.4,2Z" fill="#8a4a3c"/></g>`;
  }
  /* a young, serrated, coppery-red cherry leaf */
  function rleafSym() {
    let top = '', bot = '';
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, x = t * 40, w = Math.sin(Math.PI * Math.pow(t, .8)) * 9 + (i % 2 ? 1.2 : 0);
      top += `${i ? 'L' : 'M'}${f(x)},${f(-w)}`;
      bot = `L${f(x)},${f(w)}` + bot;
    }
    return `<linearGradient id="g-rleaf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a5523f"/><stop offset=".6" stop-color="#d98466"/><stop offset="1" stop-color="#eba687"/></linearGradient>
      <g id="sym-rleaf"><path d="${top}${bot}Z" fill="url(#g-rleaf)"/><path d="M1,0 L38,0 M10,0 L16,-5 M18,0 L24,-5.5 M26,0 L31,-4.5 M10,0 L16,5 M18,0 L24,5.5 M26,0 L31,4.5" fill="none" stroke="#f6c9b3" stroke-opacity=".5" stroke-width=".55"/></g>`;
  }
  function sakGrad(id, stops) {
    return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="34">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`;
  }

  /* a layered garden rose: broad outer petals, a cupped middle and a spiralled heart */
  function roseSym(id, c) {
    const grad = (n, r, a, b, d) => `<radialGradient id="${id}-${n}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${r}"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></radialGradient>`;
    let s = grad('o', 34, c[2], c[1], c[0]) + grad('m', 25, c[3], c[2], c[0]) + grad('i', 13, c[3], c[2], c[1]);
    const petal = (l, w) => `M0,0 C${-w},${f(-l * .2)} ${f(-w * 1.1)},${f(-l * .9)} ${f(-w * .4)},${-l} Q0,${f(-l * 1.07)} ${f(w * .4)},${-l} C${f(w * 1.1)},${f(-l * .9)} ${w},${f(-l * .2)} 0,0Z`;
    s += `<g id="${id}">`;
    for (let i = 0; i < 6; i++) {
      const a = i * 60 + 8;
      s += `<path transform="rotate(${a})" d="${petal(32, 19)}" fill="url(#${id}-o)" stroke="${c[3]}" stroke-opacity=".28" stroke-width=".6"/>`;
      s += `<path transform="rotate(${a})" d="M-11,-29.5 Q0,-34 11,-29.5" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.1" stroke-linecap="round"/>`;
    }
    for (let i = 0; i < 5; i++) {
      s += `<path transform="rotate(${i * 72 + 36})" d="${petal(24, 15)}" fill="url(#${id}-m)" stroke="${c[3]}" stroke-opacity=".3" stroke-width=".6"/>`;
      s += `<path transform="rotate(${i * 72 + 36})" d="M-8,-22 Q0,-25.5 8,-22" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="1" stroke-linecap="round"/>`;
    }
    for (let i = 0; i < 5; i++) s += `<path transform="rotate(${i * 72 + 12})" d="${petal(16, 11)}" fill="url(#${id}-m)" stroke="${c[3]}" stroke-opacity=".35" stroke-width=".5"/>`;
    for (let i = 0; i < 5; i++) {
      const rad = f(10 - i * 1.7);
      s += `<path transform="rotate(${i * 137})" d="M${-rad},0 A${rad},${rad} 0 0 1 ${rad},0 Q0,${f(rad * .55)} ${-rad},0Z" fill="url(#${id}-i)" stroke="#fff" stroke-opacity=".6" stroke-width=".6"/>`;
    }
    s += `<circle r="1.8" fill="${c[3]}" opacity=".75"/>`;
    return s + '</g>';
  }

  function defs() {
    const sparkle = 'M0,-6 C.8,-1.2 1.2,-.8 6,0 C1.2,.8 .8,1.2 0,6 C-.8,1.2 -1.2,.8 -6,0 C-1.2,-.8 -.8,-1.2 0,-6Z';
    const hydPetal = 'M0,0 C-2.6,-1.5 -2.6,-5 0,-5.6 C2.6,-5 2.6,-1.5 0,0Z';
    return `
    <defs>
      <linearGradient id="g-silver" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#9a9398"/><stop offset=".28" stop-color="#e7e3e6"/><stop offset=".5" stop-color="#aaa3a8"/><stop offset=".74" stop-color="#f0edef"/><stop offset="1" stop-color="#a09a9e"/>
      </linearGradient>
      <linearGradient id="g-sleaf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfcfc"/><stop offset="1" stop-color="#e1dbdf"/></linearGradient>
      <linearGradient id="g-gleaf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7c8f76"/><stop offset="1" stop-color="#b2bfa7"/></linearGradient>
      <radialGradient id="g-bl" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#eeb8c0"/><stop offset=".45" stop-color="#f8dfe2"/><stop offset="1" stop-color="#fffafa"/></radialGradient>
      <radialGradient id="g-pearl" cx=".36" cy=".32" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#faf3f1"/><stop offset=".78" stop-color="#e8dad8"/><stop offset="1" stop-color="#c8b6b7"/></radialGradient>
      <radialGradient id="g-glow"><stop offset="0" stop-color="#fffaf0" stop-opacity="1"/><stop offset=".25" stop-color="#ffe9c8" stop-opacity=".6"/><stop offset="1" stop-color="#ffd9a8" stop-opacity="0"/></radialGradient>
      <radialGradient id="g-bokeh"><stop offset="0" stop-color="#fffaf4" stop-opacity=".85"/><stop offset=".6" stop-color="#ffeef0" stop-opacity=".4"/><stop offset="1" stop-color="#ffe6ea" stop-opacity="0"/></radialGradient>
      <linearGradient id="g-crystal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".5" stop-color="#fbe9ef" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></linearGradient>

      ${sakGrad('g-sak-0', [[0, '#d9567d'], [.14, '#f0a3ba'], [.32, '#fbd9e3'], [.62, '#fff5f8'], [1, '#ffffff']])}
      ${sakGrad('g-sak-1', [[0, '#d24c76'], [.15, '#ec93ae'], [.34, '#f9cbd8'], [.7, '#fee9ef'], [1, '#fcdce6']])}
      ${sakGrad('g-sak-2', [[0, '#c93f69'], [.16, '#e8809f'], [.38, '#f6b3c6'], [.72, '#fbd0dc'], [1, '#f8bfd0']])}
      ${sakuraSym('sym-sak-0', 'g-sak-0')}
      ${sakuraSym('sym-sak-1', 'g-sak-1')}
      ${sakuraSym('sym-sak-2', 'g-sak-2')}
      ${budSym()}
      ${rleafSym()}

      <g id="sym-crystal"><path d="M0,0 C4,6 7,12 7,17 C7,22 3.5,25 0,25 C-3.5,25 -7,22 -7,17 C-7,12 -4,6 0,0Z" fill="url(#g-crystal)" stroke="#fff" stroke-opacity=".9" stroke-width=".8"/><path d="M-2.5,12 C-3.5,16 -3.2,19 -1.2,21" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round"/></g>
      <g id="sym-sleaf"><path d="M0,0 C6,-6 20,-7.5 30,0 C20,7.5 6,6 0,0Z" fill="url(#g-sleaf)" stroke="#a49da1" stroke-width=".75"/><path d="M1.5,0 C10,-.7 20,-.5 27,0" fill="none" stroke="#a49da1" stroke-width=".55"/></g>
      <linearGradient id="g-wleaf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8c9d7d"/><stop offset=".6" stop-color="#a9b79a"/><stop offset="1" stop-color="#c8d1bb"/></linearGradient>
      <radialGradient id="g-wpet" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="15"><stop offset="0" stop-color="#cf6f8a"/><stop offset=".3" stop-color="#e79fb2"/><stop offset=".75" stop-color="#f6cbd6"/><stop offset="1" stop-color="#fbe3e9"/></radialGradient>
      <!-- watercolour: wobbly bleeding edges, pigment pooling at the rims, soft transparency -->
      <filter id="f-paint" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="9" result="t"/>
        <feDisplacementMap in="SourceGraphic" in2="t" scale="4.5" xChannelSelector="R" yChannelSelector="G" result="d"/>
        <feGaussianBlur in="d" stdDeviation="1.1" result="b"/>
        <feComposite in="d" in2="b" operator="arithmetic" k2="1.7" k3="-.7" result="e"/>
        <feGaussianBlur in="e" stdDeviation=".3"/>
      </filter>
      <filter id="f-wcol" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.4" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation=".22"/></filter>
      <g id="sym-wleaf"><path d="M0,0 C6,-7 20,-8.5 32,0 C20,8 6,6.5 0,0Z" fill="url(#g-wleaf)" fill-opacity=".88"/><path d="M5,-1.5 C12,-4.5 20,-4.6 27,-1" fill="none" stroke="#e4ead9" stroke-opacity=".55" stroke-width="1.4" stroke-linecap="round"/><path d="M2,0 C12,-.8 22,-.6 29,0" fill="none" stroke="#7a8a69" stroke-opacity=".55" stroke-width=".5"/></g>
      <g id="sym-wbl"><path transform="rotate(0)" d="M0,0 C-6.5,-3 -8.5,-11 -4.5,-14.5 C-1.8,-16 1.8,-16 4.5,-14.5 C8.5,-11 6.5,-3 0,0Z" fill="url(#g-wpet)" fill-opacity=".92" stroke="#e1a0b1" stroke-opacity=".6" stroke-width=".4"/><path transform="rotate(72)" d="M0,0 C-6.5,-3 -8.5,-11 -4.5,-14.5 C-1.8,-16 1.8,-16 4.5,-14.5 C8.5,-11 6.5,-3 0,0Z" fill="url(#g-wpet)" fill-opacity=".92" stroke="#e1a0b1" stroke-opacity=".6" stroke-width=".4"/><path transform="rotate(144)" d="M0,0 C-6.5,-3 -8.5,-11 -4.5,-14.5 C-1.8,-16 1.8,-16 4.5,-14.5 C8.5,-11 6.5,-3 0,0Z" fill="url(#g-wpet)" fill-opacity=".92" stroke="#e1a0b1" stroke-opacity=".6" stroke-width=".4"/><path transform="rotate(216)" d="M0,0 C-6.5,-3 -8.5,-11 -4.5,-14.5 C-1.8,-16 1.8,-16 4.5,-14.5 C8.5,-11 6.5,-3 0,0Z" fill="url(#g-wpet)" fill-opacity=".92" stroke="#e1a0b1" stroke-opacity=".6" stroke-width=".4"/><path transform="rotate(288)" d="M0,0 C-6.5,-3 -8.5,-11 -4.5,-14.5 C-1.8,-16 1.8,-16 4.5,-14.5 C8.5,-11 6.5,-3 0,0Z" fill="url(#g-wpet)" fill-opacity=".92" stroke="#e1a0b1" stroke-opacity=".6" stroke-width=".4"/><circle r="2.4" fill="#c9667e" opacity=".85"/><circle cx="3.80" cy="0.00" r=".6" fill="#a9506a"/><circle cx="2.37" cy="2.97" r=".6" fill="#a9506a"/><circle cx="-0.85" cy="3.70" r=".6" fill="#a9506a"/><circle cx="-3.42" cy="1.65" r=".6" fill="#a9506a"/><circle cx="-3.42" cy="-1.65" r=".6" fill="#a9506a"/><circle cx="-0.85" cy="-3.70" r=".6" fill="#a9506a"/><circle cx="2.37" cy="-2.97" r=".6" fill="#a9506a"/></g>
      <g id="sym-wbud"><path d="M0,1 C-3.6,-2 -3.4,-8 0,-11.5 C3.4,-8 3.6,-2 0,1Z" fill="#e48fa6"/><path d="M-1,-9 C-1.6,-6 -1.4,-3 -.4,0" fill="none" stroke="#fbe0e7" stroke-opacity=".7" stroke-width=".8"/><path d="M-3,0.5 C-2,-3 -.8,-4 0,-4.5 C.8,-4 2,-3 3,0.5 C1.5,2 -1.5,2 -3,0.5Z" fill="#93a382"/></g>
      <g id="sym-gleaf"><path d="M0,0 C7,-6 22,-7 33,0 C22,7 7,6 0,0Z" fill="url(#g-gleaf)"/><path d="M1.5,0 C12,-.6 22,-.4 30,0" fill="none" stroke="#dfe5d8" stroke-opacity=".6" stroke-width=".6"/></g>
      <g id="sym-bl">${[0, 72, 144, 216, 288].map(a => `<ellipse transform="rotate(${a}) translate(0,-5.2)" rx="4" ry="5.2" fill="url(#g-bl)" stroke="#e3b2b9" stroke-opacity=".55" stroke-width=".4"/>`).join('')}<circle r="1.8" fill="#e0b29a"/></g>
      <g id="sym-gyp" fill="#fffdf8" stroke="#e6dccb" stroke-width=".35"><circle r="1.8"/><circle cx="2.5" cy="-1.3" r="1.45"/><circle cx="-2.3" cy="-1.4" r="1.5"/><circle cx="1.1" cy="2.3" r="1.35"/><circle cx="-1.5" cy="2.1" r="1.25"/><circle r=".55" fill="#eee0bd" stroke="none"/></g>
      <g id="sym-hyd">${[0, 90, 180, 270].map(a => `<path transform="rotate(${a})" d="${hydPetal}"/>`).join('')}<circle r=".9" fill="#fff" opacity=".8"/></g>
      <g id="sym-petal"><path d="M0,10 C-8,4 -7,-6 -2,-10 L0,-8 L2,-10 C7,-6 8,4 0,10Z"/></g>
      <path id="sym-sparkle" d="${sparkle}" fill="#ada6aa"/>

      ${roseSym('rose-blush', ROSES.blush)}
      ${roseSym('rose-ivory', ROSES.ivory)}
      ${roseSym('rose-mauve', ROSES.mauve)}
      ${roseSym('rose-peach', ROSES.peach)}

      <g id="sym-flourish-half" fill="none" stroke="url(#g-silver)" stroke-width="1.3" stroke-linecap="round">
        <path d="M8,0 C20,-12 34,-14 44,-6 C52,0 48,12 38,10 C30,8 32,-2 40,-1"/>
        <path d="M44,-6 C60,-18 84,-14 96,-4 C104,3 112,4 120,0"/>
        <path d="M38,10 C52,18 70,16 84,8"/>
        <path d="M70,-12 c4,-6 10,-7 15,-6 c-3,4 -8,6 -15,6z" fill="#b8b1b5" stroke="none"/>
        <path d="M84,8 c5,1 9,4 10,8 c-5,0 -9,-3 -10,-8z" fill="#b8b1b5" stroke="none"/>
        <circle cx="14" cy="0" r="1.6" fill="#aaa3a7" stroke="none"/>
      </g>
      <g id="sym-flourish">
        <use href="#sym-flourish-half"/><use href="#sym-flourish-half" transform="scale(-1,1)"/>
        <path d="M0,-7 L5,0 L0,7 L-5,0Z" fill="#aea7ab"/>
      </g>

      <filter id="f-emboss" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="1.2" stdDeviation="1.2" flood-color="#7d4f57" flood-opacity=".22"/></filter>
    </defs>`;
  }

  /* ---------- primitives ---------- */
  function sakura(r, x, y, s) {
    const tilt = rr(r, .55, 1);
    return `<use href="#sym-sak-${Math.floor(r() * 3)}" transform="translate(${f(x)} ${f(y)}) rotate(${Math.floor(r() * 360)}) scale(${f2(s)} ${f2(s * tilt)})"/>`;
  }
  function bud(r, x, y, s) {
    return `<use href="#sym-bud" transform="translate(${f(x)} ${f(y)}) rotate(${Math.floor(rr(r, 120, 240))}) scale(${f2(s)})"/>`;
  }
  function rleaf(r, x, y, s) {
    return `<use href="#sym-rleaf" transform="translate(${f(x)} ${f(y)}) rotate(${Math.floor(r() * 360)}) scale(${f2(s)} ${f2(s * rr(r, .6, 1))})"/>`;
  }
  /* a blossom cluster as in the photos: a few open flowers, a bud or two, a coppery leaf */
  function cluster(r, x, y, n, sz, k, spread) {
    let s = '';
    if (r() < .55) s += rleaf(r, x + rr(r, -spread, spread) * k, y + rr(r, -spread, spread) * .7 * k, sz * rr(r, 1.1, 1.6));
    for (let j = 0; j < n; j++) s += sakura(r, x + rr(r, -spread, spread) * k, y + rr(r, -spread, spread) * .72 * k, sz * rr(r, .85, 1.15));
    if (r() < .6) s += bud(r, x + rr(r, -spread, spread) * k, y + rr(r, 0, spread) * k, sz * rr(r, .8, 1.1));
    return s;
  }
  function rose(x, y, s, v, a, tilt) {
    return `<use href="#rose-${v}" transform="translate(${f(x)} ${f(y)}) rotate(${f(a || 0)}) scale(${f2(s)} ${f2(s * (tilt || 1))})"/>`;
  }
  function crystal(x, y, s) {
    return `<use href="#sym-crystal" transform="translate(${f(x)} ${f(y)}) scale(${f2(s)})"/>`;
  }

  /* a curving stem with alternating leaves */
  function sprig(r, P, o) {
    let s = `<path${o.cls ? ` class="${o.cls}"` : ''} d="M${f(P[0])},${f(P[1])} C${f(P[2])},${f(P[3])} ${f(P[4])},${f(P[5])} ${f(P[6])},${f(P[7])}" fill="none" stroke="${o.stem}" stroke-width="${o.sw}" stroke-linecap="round"/>`;
    let lv = '';
    for (let i = 1; i <= o.n; i++) {
      const t = i / (o.n + .6), p = cub(P, t), side = i % 2 ? 1 : -1;
      const sc = o.size * (1 - t * .45) * rr(r, .85, 1.1);
      lv += `<use href="#sym-${o.leaf}" transform="translate(${f(p.x)} ${f(p.y)}) rotate(${f(p.a + side * rr(r, 35, 55))}) scale(${f2(sc)} ${f2(sc * rr(r, .8, 1))})"/>`;
    }
    const e = cub(P, 1);
    lv += `<use href="#sym-${o.leaf}" transform="translate(${f(e.x)} ${f(e.y)}) rotate(${f(e.a)}) scale(${f2(o.size * .5)})"/>`;
    return s + `<g class="lv">${lv}</g>`;
  }

  /* an organic branch: gently curving, tapering, forking */
  function tree(r, o) {
    const segs = [], tips = [];
    (function grow(x, y, a, len, w, d) {
      const bend = (r() - .5) * .55;
      const x2 = x + Math.cos(a + bend * .3) * len, y2 = y + Math.sin(a + bend * .3) * len;
      const cx = x + Math.cos(a + bend) * len * .5, cy = y + Math.sin(a + bend) * len * .5;
      segs.push({ x, y, cx, cy, x2, y2, w });
      if (d <= 0) { tips.push({ x: x2, y: y2, a }); return; }
      const n = r() < .3 ? 3 : 2;
      for (let k = 0; k < n; k++) {
        const da = (k - (n - 1) / 2) * (o.spread || .6) + (r() - .5) * .45;
        grow(x2, y2, a + da + (o.droop || 0), len * (.62 + r() * .18), w * .62, d - 1);
      }
    })(o.x, o.y, o.a, o.len, o.w, o.depth);
    return { segs, tips };
  }
  const segPath = g => `M${f(g.x)} ${f(g.y)}Q${f(g.cx)} ${f(g.cy)} ${f(g.x2)} ${f(g.y2)}`;

  /* ======================================================================
     ENVELOPE PAGE — the blossom hall (three layers: back, front, lights)
     ====================================================================== */
  function hall(back, front, lights, W, H) {
    // the night sky and blossoms are photographs (CSS background + branch images);
    // here we only add what moves: crystal strands, fairy lights, bokeh, petals on the water
    const r = rng(11), k = K(W, H), small = W < 700, cx = W / 2;
    const edge = x => { const d = Math.min(1, Math.abs(x - cx) / (W / 2)); return H * (.1 + .18 * Math.pow(d, 1.6)); };

    let bk = '';
    for (let i = 0, n = small ? 10 : 18; i < n; i++) {
      bk += '<circle cx="' + f(rr(r, 0, W)) + '" cy="' + f(rr(r, 0, H * .8)) + '" r="' + f(rr(r, 6, 22) * k) + '" fill="url(#g-bokeh)" opacity="' + f2(rr(r, .25, .6)) + '"/>';
    }

    let cs = '', glow = '', lt = '';
    const ns = small ? 7 : 12;
    for (let i = 0; i < ns; i++) {
      const x = (i + .5) / ns * W + rr(r, -8, 8) * k, d = Math.abs(x - cx);
      const y0 = -4; // hung from the blossom canopy at the top of the photograph
      const bottom = d < W * .3 ? H * rr(r, .16, .24) : H * rr(r, .55, .82);
      if (bottom <= y0 + 30) continue;
      glow += '<line x1="' + f(x) + '" y1="' + f(y0) + '" x2="' + f(x) + '" y2="' + f(bottom) + '" stroke="#ffe8f2" stroke-opacity=".16" stroke-width="' + f2(4 * k) + '"/>';
      cs += '<line x1="' + f(x) + '" y1="' + f(y0) + '" x2="' + f(x) + '" y2="' + f(bottom) + '" stroke="#fff" stroke-opacity=".85" stroke-width="' + f2(.9 * k) + '"/>';
      const step = rr(r, 20, 28) * k;
      let n = 0;
      for (let y = y0 + step; y < bottom - 8 * k; y += step) {
        if (n++ % 3 === 2) cs += crystal(x, y, .42 * k);
        else {
          const tw = r() < .3;
          lt += '<g' + (tw ? ' class="tw" style="--d:' + f2(rr(r, 1.8, 3.8)) + 's;--dl:-' + f2(rr(r, 0, 3)) + 's"' : '') + '><circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(7 * k) + '" fill="url(#g-glow)" opacity=".95"/><circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(1.4 * k) + '" fill="#fffbf2"/></g>';
        }
      }
      cs += crystal(x, bottom, .7 * k);
    }

    let pt = '';
    for (let i = 0, n = small ? 10 : 18; i < n; i++) {
      const s = rr(r, .45, .85) * k;
      pt += '<use href="#sym-petal" fill="' + pick(r, ['#f7cdd7', '#f2b6c5', '#fbe1e7']) + '" opacity=".85" transform="translate(' + f(rr(r, 0, W)) + ' ' + f(rr(r, H * .9, H * .99)) + ') rotate(' + Math.floor(r() * 360) + ') scale(' + f2(s) + ' ' + f2(s * .55) + ')"/>';
    }
    setSvg(back, W, H, bk);
    setSvg(front, W, H, glow + cs);
    setSvg(lights, W, H, lt);
  }

  /* ======================================================================
     THE CARD
     ====================================================================== */
  /* embossed roses with silver sprigs, for a card corner (240×240 box, corner at 0,0) */
  function cardFloral(el, seed) {
    const r = rng(seed);
    const o = { leaf: 'wleaf', stem: '#8d9a7b', sw: 1.1, cls: 'vine' };
    const use = (id, x, y, a, sc) => '<use href="#' + id + '" transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(a) + ') scale(' + f2(sc) + ')"/>';
    // baby's breath: a fine stem forking into tiny white-pink florets
    const gyp = (P, n) => {
      let g = '<path class="vine" d="M' + f(P[0]) + ',' + f(P[1]) + ' C' + f(P[2]) + ',' + f(P[3]) + ' ' + f(P[4]) + ',' + f(P[5]) + ' ' + f(P[6]) + ',' + f(P[7]) + '" fill="none" stroke="#9aa689" stroke-width=".6" stroke-linecap="round"/>', d = '';
      for (let i = 1; i <= n; i++) {
        const p = cub(P, i / (n + .3)), side = i % 2 ? 1 : -1, a = (p.a + side * rr(r, 35, 60)) * D2R, len = rr(r, 6, 11);
        const ex = p.x + Math.cos(a) * len, ey = p.y + Math.sin(a) * len;
        g += '<path d="M' + f(p.x) + ',' + f(p.y) + ' L' + f(ex) + ',' + f(ey) + '" stroke="#9aa689" stroke-width=".45"/>';
        for (let k = 0; k < 3; k++) d += '<circle cx="' + f(ex + rr(r, -2.6, 2.6)) + '" cy="' + f(ey + rr(r, -2.6, 2.6)) + '" r="' + f2(rr(r, .9, 1.5)) + '" fill="' + pick(r, ['#fffafb', '#fbe6ec', '#f6d3dd']) + '" stroke="#e7b9c6" stroke-width=".3"/>';
      }
      return g + '<g class="lv">' + d + '</g>';
    };
    let w = '';
    // two long, clean sprigs along the top and left edges, and one short one inward
    w += sprig(r, [30, 24, 95, 8, 160, 16, 236, 9], Object.assign({ n: 6, size: .72 }, o));
    w += sprig(r, [24, 30, 8, 95, 16, 160, 9, 236], Object.assign({ n: 6, size: .72 }, o));
    w += sprig(r, [62, 50, 82, 64, 94, 84, 98, 112], Object.assign({ n: 3, size: .58 }, o));
    w += gyp([70, 30, 100, 34, 124, 44, 142, 60], 5);
    w += gyp([30, 70, 34, 100, 44, 124, 60, 142], 5);
    let fl = '';
    [[150, 21, .72], [196, 14, .55], [21, 150, .72], [14, 196, .55], [97, 104, .6]].forEach(([x, y, sc]) => { fl += '<g class="fl">' + use('sym-wbl', x, y, Math.floor(r() * 72), sc) + '</g>'; });
    const t1 = cub([30, 24, 95, 8, 160, 16, 236, 9], 1), t2 = cub([24, 30, 8, 95, 16, 160, 9, 236], 1);
    fl += '<g class="fl">' + use('sym-wbud', t1.x, t1.y, t1.a + 90, .8) + use('sym-wbud', t2.x, t2.y, t2.a + 90, .8) + use('sym-wbud', 172, 30, 120, .6) + use('sym-wbud', 30, 172, -30, .6) + '</g>';
    let ro = '';
    ro += '<g class="fl">' + rose(100, 36, .62, 'ivory', 20, .92) + '</g>';
    ro += '<g class="fl">' + rose(36, 100, .58, 'blush', -30, .92) + '</g>';
    ro += '<g class="fl">' + rose(50, 50, 1.25, 'blush', 10, .94) + '</g>';
    el.setAttribute('viewBox', '0 0 240 240');
    el.innerHTML = '<g filter="url(#f-wcol)">' + w + '</g><g filter="url(#f-paint)">' + fl + ro + '</g>';
  }


  /* silver filigree crest for the top of the card */
  function crest(el) {
    const half = `
      <path d="M3,-4 C12,-20 36,-22 44,-9 C50,1 40,10 32,5 C26,1 31,-7 37,-4"/>
      <path d="M4,2 C20,12 46,14 62,4 C70,-1 78,0 84,6"/>
      <path d="M44,-9 C54,-22 70,-24 80,-16 C85,-12 83,-6 78,-7"/>
      <path d="M62,4 C70,10 73,16 69,22"/>
      <path d="M14,-24 C20,-30 30,-31 36,-27"/>
      <path d="M60,-27 c6,-8 14,-9 20,-7 c-4,5 -11,8 -20,7z" fill="#b5aeb2" stroke="none"/>
      <path d="M84,6 c6,-2 11,0 13,4 c-5,2 -10,1 -13,-4z" fill="#b5aeb2" stroke="none"/>
      <circle cx="94" cy="-3" r="1.6" fill="#aca5a9" stroke="none"/>
      <circle cx="26" cy="-14" r="1.3" fill="#aca5a9" stroke="none"/>`;
    el.setAttribute('viewBox', '-104 -46 208 74');
    el.innerHTML = `<g fill="none" stroke="url(#g-silver)" stroke-width="1.5" stroke-linecap="round" filter="url(#f-emboss)">
      <g>${half}</g><g transform="scale(-1,1)">${half}</g>
      <path d="M0,-42 C5,-31 6,-20 0,-8 C-6,-20 -5,-31 0,-42Z" fill="url(#g-silver)" stroke="none"/>
      <path d="M-11,-20 C-7,-13 -3,-11 0,-11 C3,-11 7,-13 11,-20"/>
      <path d="M0,-6 C-3,1 -3,7 0,13 C3,7 3,1 0,-6Z" fill="#b5aeb2" stroke="none"/>
      <circle cy="20" r="2" fill="#aca5a9" stroke="none"/>
    </g>`;
  }

  /* ======================================================================
     PROPS AROUND THE CARD
     ====================================================================== */
  /* soft ivory satin falling across a corner */
  function drape(el) {
    const shape = 'M0,0 L420,0 C400,30 370,52 340,70 C300,96 290,130 250,150 C205,172 190,205 150,236 C112,266 90,300 40,322 C26,330 12,334 0,336 Z';
    el.setAttribute('viewBox', '0 0 420 340');
    el.innerHTML = `<defs>
      <linearGradient id="dr-base" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fcf8f5"/><stop offset=".6" stop-color="#f4eae5"/><stop offset="1" stop-color="#eadcd6"/></linearGradient>
      <filter id="dr-b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
      <filter id="dr-sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10"/></filter>
      <clipPath id="dr-clip"><path d="${shape}"/></clipPath>
    </defs>
    <path d="${shape}" fill="#9c6f72" opacity=".22" transform="translate(10 16)" filter="url(#dr-sh)"/>
    <path d="${shape}" fill="url(#dr-base)"/>
    <g clip-path="url(#dr-clip)"><g fill="none" stroke-linecap="round" filter="url(#dr-b)">
      <path d="M380,-20 C300,60 200,110 -20,150" stroke="#fff" stroke-width="26" opacity=".9"/>
      <path d="M300,-20 C230,40 140,80 -20,95" stroke="#e0cdc5" stroke-width="22" opacity=".8"/>
      <path d="M200,-20 C150,20 80,40 -20,45" stroke="#fff" stroke-width="20" opacity=".85"/>
      <path d="M440,30 C330,120 220,200 -20,250" stroke="#dbc5bd" stroke-width="30" opacity=".7"/>
      <path d="M440,90 C320,170 200,260 20,330" stroke="#fff" stroke-width="22" opacity=".7"/>
      <path d="M340,70 C300,96 290,130 250,150 C205,172 190,205 150,236 C112,266 90,300 40,322" stroke="#d6c0b8" stroke-width="10" opacity=".6"/>
    </g></g>`;
  }

  /* a translucent pink glass ginkgo leaf with its tinted shadow */
  function ginkgo(el) {
    const R = 150, by = -64;
    const pt = a => {
      const d = Math.abs(a);
      let Rr = R * (1 - .07 * Math.pow(d / 62, 2));
      if (d < 10) Rr -= R * .2 * (1 - d / 10);
      Rr += 2.2 * Math.sin(a * 1.3) + 1.4 * Math.sin(a * 3.1);
      return [Math.sin(a * D2R) * Rr, by - Math.cos(a * D2R) * Rr * .92];
    };
    let rim = '';
    for (let a = -62; a <= 62.01; a += 1.5) { const p = pt(a); rim += `L${f(p[0])},${f(p[1])}`; }
    const L = pt(-62);
    const leaf = `M0,${by} Q-38,${by - 18} ${f(L[0])},${f(L[1])}${rim}Q38,${by - 18} 0,${by}Z`;
    let v = '', hv = '';
    for (let a = -60, i = 0; a <= 60; a += 2.6, i++) {
      const p = pt(a), seg = `M${f(Math.sin(a * D2R) * 3)},${by - 2} L${f(p[0] * .985)},${f(by + (p[1] - by) * .985)}`;
      v += seg;
      if (i % 4 === 1) hv += seg;
    }
    el.setAttribute('viewBox', '-140 -232 310 250');
    el.innerHTML = `<defs>
      <linearGradient id="gk-f" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e48f9f" stop-opacity=".78"/><stop offset=".5" stop-color="#f0aeb9" stop-opacity=".52"/><stop offset="1" stop-color="#f8cdd4" stop-opacity=".45"/></linearGradient>
      <filter id="gk-sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
      <filter id="gk-b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>
      <clipPath id="gk-clip"><path d="${leaf}"/></clipPath>
    </defs>
    <path d="${leaf}" transform="translate(26 20)" fill="#b86d78" opacity=".22" filter="url(#gk-sh)"/>
    <path d="M10,0 C12,10 18,16 30,20" fill="none" stroke="#b86d78" stroke-opacity=".2" stroke-width="4" filter="url(#gk-sh)"/>
    <ellipse cx="74" cy="-70" rx="30" ry="9" transform="rotate(-25 74 -70)" fill="#fff" opacity=".7" filter="url(#gk-b)"/>
    <ellipse cx="20" cy="-40" rx="18" ry="6" transform="rotate(-40 20 -40)" fill="#fff" opacity=".55" filter="url(#gk-b)"/>
    <path d="${leaf}" fill="url(#gk-f)"/>
    <g clip-path="url(#gk-clip)">
      <path d="${v}" fill="none" stroke="#d27a8c" stroke-opacity=".42" stroke-width=".6"/>
      <path d="${hv}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".7" transform="translate(1 0)"/>
      <ellipse cx="-58" cy="-150" rx="26" ry="62" transform="rotate(-32 -58 -150)" fill="#fff" opacity=".38" filter="url(#gk-b)"/>
      <ellipse cx="62" cy="-120" rx="14" ry="44" transform="rotate(30 62 -120)" fill="#fff" opacity=".25" filter="url(#gk-b)"/>
    </g>
    <path d="${leaf}" fill="none" stroke="#d07887" stroke-opacity=".9" stroke-width="1.6"/>
    <path d="${leaf}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".8" transform="translate(0 ${by}) scale(.982) translate(0 ${-by})"/>
    <path d="M0,${by} C2,-38 4,-16 10,4" fill="none" stroke="#dd8b9b" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M-.8,${by + 4} C1,-38 3,-18 8.5,2" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1" stroke-linecap="round"/>`;
  }

  /* a curling satin ribbon, shaded strip by strip so the sheen follows the twist */
  function ribbon(el) {
    const segs = [
      [340, 40, 250, 18, 168, 58, 160, 130],
      [160, 130, 152, 200, 240, 222, 262, 172],
      [262, 172, 282, 120, 200, 108, 170, 170],
      [170, 170, 140, 232, 182, 300, 116, 352]
    ];
    const pts = [];
    segs.forEach((P, si) => { for (let i = si ? 1 : 0; i <= 30; i++) pts.push(cub(P, i / 30)); });
    const w = 30, L = [], R = [];
    pts.forEach((p, i) => {
      const a = p.a * D2R, nx = -Math.sin(a), ny = Math.cos(a), t = i / (pts.length - 1);
      const tw = Math.cos(t * Math.PI * 2.2 + .6), hw = w / 2 * (.32 + .68 * Math.abs(tw));
      L.push([p.x + nx * hw, p.y + ny * hw]);
      R.push([p.x - nx * hw, p.y - ny * hw]);
      p.shade = Math.max(0, Math.min(1, .5 + .5 * (tw * .75 + .25 * Math.cos(a - .8))));
    });
    let strip = '';
    for (let i = 0; i < pts.length - 1; i++) {
      const c = mix('#c4868f', '#fbe5e5', pts[i].shade);
      strip += `<path d="M${f(L[i][0])},${f(L[i][1])}L${f(L[i + 1][0])},${f(L[i + 1][1])}L${f(R[i + 1][0])},${f(R[i + 1][1])}L${f(R[i][0])},${f(R[i][1])}Z" fill="${c}" stroke="${c}" stroke-width=".8"/>`;
    }
    const outline = 'M' + L.map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'L' + R.slice().reverse().map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z';
    const edgeHi = 'M' + L.map(p => f(p[0]) + ',' + f(p[1])).join('L');
    el.setAttribute('viewBox', '0 0 340 360');
    el.innerHTML = `<defs><filter id="rb-sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter></defs>
      <path d="${outline}" fill="#9a6066" opacity=".22" transform="translate(6 10)" filter="url(#rb-sh)"/>
      ${strip}
      <path d="${edgeHi}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width=".8"/>`;
  }

  /* a few sprays of baby's breath, one blurred behind for depth */
  function gyp(el) {
    const make = (seed, x, y, a, sc) => {
      const r = rng(seed);
      const t = tree(r, { x, y, a, len: 70 * sc, w: 1.6, depth: 4, spread: .55 });
      let st = '', fl = '';
      t.segs.forEach(g => { st += segPath(g); });
      t.tips.forEach(p => {
        for (let i = 0; i < 3; i++) fl += `<use href="#sym-gyp" transform="translate(${f(p.x + rr(r, -6, 6))} ${f(p.y + rr(r, -6, 6))}) scale(${f2(rr(r, .9, 1.4) * sc)})"/>`;
      });
      return `<path d="${st}" fill="none" stroke="#b3ab90" stroke-width=".8" stroke-linecap="round"/>${fl}`;
    };
    el.setAttribute('viewBox', '0 0 260 300');
    el.innerHTML = `<defs><filter id="gy-b"><feGaussianBlur stdDeviation="2.4"/></filter></defs>
      <g filter="url(#gy-b)" opacity=".85">${make(31, 40, 310, -1.1, 1.1)}</g>
      ${make(32, 10, 310, -1.35, 1)}${make(33, 70, 310, -.95, .8)}`;
  }

  /* a strand of pearls with a couple of loose ones */
  function pearls(el) {
    const P = [24, 0, 96, 120, -12, 260, 70, 420], rad = 7.5;
    let s = '', sh = '', last = null, acc = 0;
    for (let i = 0; i <= 600; i++) {
      const p = cub(P, i / 600);
      if (last) acc += Math.hypot(p.x - last.x, p.y - last.y);
      if (!last || acc >= rad * 2 + 1) {
        acc = 0;
        sh += `<circle cx="${f(p.x + 2)}" cy="${f(p.y + 3)}" r="${rad}"/>`;
        s += `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${rad}" fill="url(#g-pearl)"/><circle cx="${f(p.x - 2.6)}" cy="${f(p.y - 3)}" r="1.8" fill="#fff" opacity=".9"/>`;
      }
      last = p;
    }
    [[104, 300, 9], [118, 324, 6]].forEach(([x, y, rr2]) => {
      sh += `<circle cx="${x + 2}" cy="${y + 3}" r="${rr2}"/>`;
      s += `<circle cx="${x}" cy="${y}" r="${rr2}" fill="url(#g-pearl)"/><circle cx="${f(x - rr2 * .35)}" cy="${f(y - rr2 * .4)}" r="${f(rr2 * .24)}" fill="#fff" opacity=".9"/>`;
    });
    el.setAttribute('viewBox', '-10 -10 150 440');
    el.innerHTML = `<defs><filter id="pl-b"><feGaussianBlur stdDeviation="2"/></filter></defs><g fill="#8d6468" opacity=".28" filter="url(#pl-b)">${sh}</g>${s}`;
  }

  /* ======================================================================
     VENUE — a floral arch with a sheer swag, drawn around the panel's top
     ====================================================================== */
  function arch(el, w) {
    const r = rng(41), R = w / 2, k = Math.max(.6, w / 540), cy = R, Hh = R * 1.8;
    const at = (deg, off) => [R + Math.cos(deg * D2R) * (R + off), cy + Math.sin(deg * D2R) * (R + off)];
    let back = '', mid = '', front = '';

    // sheer swag across the top, and short falls down the sides
    const [lx, ly] = at(212, -4), [rx, ry] = at(328, -4);
    let drape = `<path d="M${f(lx)},${f(ly)} C${f(lx + R * .3)},${f(ly + R * .42)} ${f(rx - R * .3)},${f(ry + R * .42)} ${f(rx)},${f(ry)} C${f(rx - R * .3)},${f(ry + R * .2)} ${f(lx + R * .3)},${f(ly + R * .2)} ${f(lx)},${f(ly)}Z" fill="url(#ar-tulle)"/>`;
    drape += `<path d="M${f(lx)},${f(ly)} C${f(lx - 8)},${f(ly + R * .5)} 12,${f(R * 1.15)} 6,${f(Hh)} L-8,${f(Hh)} C-4,${f(R * 1.1)} ${f(lx - 26)},${f(ly + R * .4)} ${f(lx - 18)},${f(ly)}Z" fill="url(#ar-fall)"/>`;
    drape += `<path d="M${f(rx)},${f(ry)} C${f(rx + 8)},${f(ry + R * .5)} ${f(w - 12)},${f(R * 1.15)} ${f(w - 6)},${f(Hh)} L${f(w + 8)},${f(Hh)} C${f(w + 4)},${f(R * 1.1)} ${f(rx + 26)},${f(ry + R * .4)} ${f(rx + 18)},${f(ry)}Z" fill="url(#ar-fall)"/>`;

    const spots = [];
    for (let deg = 182; deg <= 358; deg += rr(r, 3.5, 6.5)) {
      const dens = Math.max(Math.exp(-Math.pow((deg - 222) / 24, 2)), Math.exp(-Math.pow((deg - 318) / 22, 2)) * .85);
      if (r() > .2 + dens * .8) continue;
      const [x, y] = at(deg, rr(r, -8, 8) * k);
      spots.push({ x, y, deg, dens });
    }
        // (side trails removed: the crown stays over the top of the arch)

    spots.forEach(s => {
      // greenery and airy sprays reach outward
      for (let i = 0, n = 1 + Math.round(r() * 2); i < n; i++) {
        const a = (s.deg + rr(r, -70, 70)) * D2R, len = rr(r, 38, 70) * k;
        const ex = s.x + Math.cos(a) * len, ey = s.y + Math.sin(a) * len;
        back += sprig(r, [s.x, s.y, s.x + Math.cos(a + .3) * len * .35, s.y + Math.sin(a + .3) * len * .35, s.x + Math.cos(a - .2) * len * .7, s.y + Math.sin(a - .2) * len * .7, ex, ey], { leaf: 'gleaf', n: 5, size: .42 * k, stem: '#8a9a80', sw: f2(.8 * k) });
      }
      if (r() < .6) {
        const a = (s.deg + rr(r, -50, 50)) * D2R, len = rr(r, 40, 64) * k;
        let d = '', dots = '';
        for (let j = 0; j < 3; j++) {
          const aa = a + rr(r, -.35, .35), ex = s.x + Math.cos(aa) * len, ey = s.y + Math.sin(aa) * len;
          d += `M${f(s.x)},${f(s.y)}Q${f(s.x + Math.cos(aa + .25) * len * .5)},${f(s.y + Math.sin(aa + .25) * len * .5)} ${f(ex)},${f(ey)}`;
          for (let q = .55; q <= 1; q += .15) dots += `<circle cx="${f(s.x + (ex - s.x) * q + rr(r, -2, 2))}" cy="${f(s.y + (ey - s.y) * q + rr(r, -2, 2))}" r="${f(rr(r, 1.2, 2.2) * k)}"/>`;
        }
        back += `<path d="${d}" fill="none" stroke="#a69a86" stroke-width="${f2(.6 * k)}"/><g fill="${pick(r, ['#f1c6cf', '#e8b3c2', '#f8e2e4'])}">${dots}</g>`;
      }
      if (r() < .55 + s.dens * .3) {
        const n = 12 + Math.floor(r() * 10), rad = rr(r, 12, 20) * k, col = pick(r, HYD);
        let h = '';
        for (let j = 0; j < n; j++) {
          const a = r() * 6.283, d = Math.sqrt(r()) * rad;
          h += `<use href="#sym-hyd" fill="${r() < .3 ? pick(r, HYD) : col}" transform="translate(${f(s.x + Math.cos(a) * d + rr(r, -6, 6) * k)} ${f(s.y + Math.sin(a) * d)}) rotate(${Math.floor(r() * 90)}) scale(${f2(rr(r, .9, 1.3) * k)})"/>`;
        }
        mid += `<g stroke="#c9b3ba" stroke-width=".25">${h}</g>`;
      }
      if (s.dens > .25 && r() < .8) front += rose(s.x + rr(r, -8, 8) * k, s.y + rr(r, -8, 8) * k, rr(r, .6, 1.05) * k * (.65 + s.dens * .35), pick(r, ['blush', 'ivory', 'mauve', 'peach', 'blush']), rr(r, 0, 360), rr(r, .85, 1));
      else if (r() < .6) front += `<use href="#sym-bl" transform="translate(${f(s.x)} ${f(s.y)}) rotate(${Math.floor(r() * 72)}) scale(${f2(rr(r, 1, 1.5) * k)})"/>`;
    });

    el.setAttribute('viewBox', `0 0 ${f(w)} ${f(Hh)}`);
    el.innerHTML = `<defs>
      <linearGradient id="ar-tulle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#f5d9de" stop-opacity=".55"/></linearGradient>
      <linearGradient id="ar-fall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset=".7" stop-color="#f6dde2" stop-opacity=".45"/><stop offset="1" stop-color="#f6dde2" stop-opacity="0"/></linearGradient>
      <filter id="ar-b" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${f(2.5 * k)}"/></filter>
    </defs>
    <g>${back}</g><g>${mid}</g><g filter="url(#f-emboss)">${front}</g>`;
  }

  /* ======================================================================
     WAX SEAL — dusty rose-gold wax with an embossed monogram, on satin ribbon tails
     ====================================================================== */
  /* The 3D look comes from real lighting: the shapes are drawn as a height map
     (rim high, pressed centre lower, letters raised) and SVG diffuse + specular
     lights from the top left shade the slopes, so the rim reads as a dome, the
     centre as a press and the monogram as raised wax. */
  /* the gold wax seal, pressed at the tip of the flap as in the reference: an irregular
     puddle, a raised rim, a recessed disc, and a crisp "Z & T" that stays inside the disc */
  function seal(el) {
    const r = rng(7);
    const n = 18, pts = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, rad = 50 + rr(r, -2.6, 2.6) + (i % 5 === 2 ? 2.2 : 0);
      pts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
    }
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const m0 = mid(pts[n - 1], pts[0]);
    let d = 'M' + f(m0[0]) + ',' + f(m0[1]);
    for (let i = 0; i < n; i++) { const p = pts[i], m = mid(p, pts[(i + 1) % n]); d += 'Q' + f(p[0]) + ',' + f(p[1]) + ' ' + f(m[0]) + ',' + f(m[1]); }
    d += 'Z';
    const disc = 'M-37,0a37,37 0 1,0 74,0a37,37 0 1,0 -74,0Z';
    // initials: clear serif capitals, sized so "Z & T" spans about 60% of the disc
    const mono = '<g clip-path="url(#c-seal-disc)"><text class="seal__mono" y="9.5" text-anchor="middle" letter-spacing="1">Z<tspan class="seal__amp" dx="2" dy="-1">&amp;</tspan><tspan dx="2" dy="1">T</tspan></text>' +
      '<circle r="30.5" fill="none" stroke="currentColor" stroke-width="1.1"/></g>';
    const height = '<path d="' + d + ' ' + disc + '" fill-rule="evenodd"/><path d="' + disc + '" fill-opacity=".34"/>';
    const light = (id, blur, scale, kind, lift) => '<filter id="' + id + '" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">' +
      '<feComponentTransfer in="SourceAlpha" result="mask"><feFuncA type="discrete" tableValues="0 1 1 1 1 1 1 1 1 1"/></feComponentTransfer>' +
      '<feGaussianBlur in="SourceAlpha" stdDeviation="' + blur + '" result="h"/>' +
      (kind === 'diff'
        ? '<feDiffuseLighting in="h" surfaceScale="' + scale + '" diffuseConstant="1.3" lighting-color="#fff" result="l"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting>' +
          '<feComponentTransfer in="l" result="l"><feFuncR type="linear" slope="' + (1 - lift) + '" intercept="' + lift + '"/><feFuncG type="linear" slope="' + (1 - lift) + '" intercept="' + lift + '"/><feFuncB type="linear" slope="' + (1 - lift) + '" intercept="' + lift + '"/></feComponentTransfer>'
        : '<feSpecularLighting in="h" surfaceScale="' + scale + '" specularConstant=".9" specularExponent="20" lighting-color="#ffffff" result="l"><feDistantLight azimuth="225" elevation="50"/></feSpecularLighting>') +
      '<feComposite in="l" in2="mask" operator="in"/></filter>';
    el.setAttribute('viewBox', '-60 -60 120 120');
    el.innerHTML = '<defs>' +
        '<radialGradient id="g-seal" cx=".42" cy=".38" r=".75"><stop offset="0" stop-color="#f6e8e2"/><stop offset=".55" stop-color="#e8cfc8"/><stop offset="1" stop-color="#cfaaa3"/></radialGradient>' +
        '<filter id="f-seal-sh" x="-40%" y="-40%" width="180%" height="180%">' +
          '<feDropShadow dx="0" dy="1.2" stdDeviation="1" flood-color="#5a3a38" flood-opacity=".5"/>' +
          '<feDropShadow dx="1" dy="4" stdDeviation="3.5" flood-color="#5a3a38" flood-opacity=".3"/>' +
        '</filter>' +
        light('fw-d', 3, 9, 'diff', .4) + light('fw-s', 3, 9, 'spec') +
        light('fm-d', .7, 3.4, 'diff', .5) + light('fm-s', .7, 3.4, 'spec') +
        '<clipPath id="c-seal-disc"><circle r="34"/></clipPath>' +
      '</defs>' +
      '<g filter="url(#f-seal-sh)"><path d="' + d + '" fill="url(#g-seal)"/></g>' +
      '<g filter="url(#fw-d)" style="mix-blend-mode:multiply">' + height + '</g>' +
      '<g filter="url(#fw-s)">' + height + '</g>' +
      '<circle r="37.3" fill="none" stroke="#9c716c" stroke-opacity=".35" stroke-width=".8"/>' +
      '<g fill="#8a5d58" color="#8a5d58" opacity=".85" transform="translate(.9 1.1)">' + mono + '</g>' +
      '<g fill="#fffaf7" color="#fffaf7" opacity=".95" transform="translate(-.7 -.9)">' + mono + '</g>' +
      '<g fill="#d9b3ac" color="#d9b3ac">' + mono + '</g>' +
      '<g filter="url(#fm-d)" style="mix-blend-mode:multiply">' + mono + '</g>' +
      '<g filter="url(#fm-s)">' + mono + '</g>';
  }

  /* scalloped cotton lace along both flap edges, as in the reference. Drawn in the flap's
     own box (500×197, matching its aspect) so it folds open with the flap. */
  function lace(el) {
    const W = 500, H = 197, L = Math.hypot(250, H), ang = Math.atan2(H, 250) / D2R;
    const p = 15, n = Math.ceil(L / (p * 1.3)), B = 8, D = 6.5; // scallop pitch, band depth, scallop depth
    // local coordinates: x along the edge, y < 0 on the flap, y > 0 hanging past the edge
    let outer = 'M0,' + (-B) + ' L0,0', holes = '', thread = '', dots = '';
    for (let i = 0; i < n; i++) {
      const x = i * p, cx = x + p / 2;
      outer += ' C' + f(x + 1) + ',' + f(D * 1.25) + ' ' + f(x + p - 1) + ',' + f(D * 1.25) + ' ' + f(x + p) + ',0';
      // fan of fine arcs and pin-holes inside each scallop
      thread += 'M' + f(x + 2) + ',.5 C' + f(x + 3) + ',' + f(D * .95) + ' ' + f(x + p - 3) + ',' + f(D * .95) + ' ' + f(x + p - 2) + ',.5';
      thread += 'M' + f(x + 4) + ',.4 C' + f(x + 5) + ',' + f(D * .6) + ' ' + f(x + p - 5) + ',' + f(D * .6) + ' ' + f(x + p - 4) + ',.4';
      [[-.33, .55], [0, .72], [.33, .55]].forEach(([dx, dy]) => { holes += 'M' + f(cx + dx * p * .62 - .55) + ',' + f(D * dy) + 'a.55,.55 0 1,0 1.1,0a.55,.55 0 1,0 -1.1,0Z'; });
      // net of tiny holes in the band (two staggered rows)
      for (let k = 0; k < 3; k++) {
        const hx = x + (k + .5) * p / 3;
        holes += 'M' + f(hx - .6) + ',-2.4a.6,.6 0 1,0 1.2,0a.6,.6 0 1,0 -1.2,0Z';
        holes += 'M' + f(hx + p / 6 - .6) + ',-5.2a.6,.6 0 1,0 1.2,0a.6,.6 0 1,0 -1.2,0Z';
      }
      dots += '<circle cx="' + f(cx) + '" cy="' + f(D + .9) + '" r=".55"/>';
    }
    outer += ' L' + f(n * p) + ',' + (-B) + ' Z';
    const strip = '<path d="' + outer + ' ' + holes + '" fill-rule="evenodd" fill="#f1ede6" fill-opacity=".96"/>' +
      '<path d="' + thread + '" fill="none" stroke="#d4cabd" stroke-width=".4"/>' +
      '<path d="M0,-.6 L' + f(n * p) + ',-.6 M0,' + (-B + .6) + ' L' + f(n * p) + ',' + (-B + .6) + '" stroke="#d4cabd" stroke-width=".45"/>' +
      '<g fill="#f1ede6">' + dots + '</g>';
    el.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    el.setAttribute('preserveAspectRatio', 'none');
    el.innerHTML = '<defs><clipPath id="c-lace"><rect x="0" y="0" width="' + W + '" height="' + (H + 40) + '"/></clipPath>' +
      '<filter id="f-lace" x="-5%" y="-30%" width="110%" height="160%"><feDropShadow dx=".3" dy=".9" stdDeviation=".55" flood-color="#6d5d4c" flood-opacity=".3"/></filter></defs>' +
      '<g clip-path="url(#c-lace)"><g filter="url(#f-lace)">' +
        '<g transform="rotate(' + f2(ang) + ') scale(1.3)">' + strip + '</g>' +
        '<g transform="translate(250 ' + H + ') rotate(' + f2(-ang) + ') scale(1.3)">' + strip + '</g>' +
      '</g></g>';
  }

  /* watercolour botanicals on the envelope, as in the reference: fine stems, tiny buds,
     sage leaves and a few blush blossoms. Box 500×340; the flap tip is at (250,197). */
  function envArt(flapEl, frontEl) {
    const r = rng(23);
    const STEM = '#8d7b66', SAGE = ['#a3ab8f', '#b5b9a0', '#97a185', '#c0c2ab'], BUD = ['#e2c9ae', '#d8b997', '#ead7c2', '#e6c3b6'];
    const defs = '<defs><filter id="f-wc" x="-10%" y="-10%" width="120%" height="120%">' +
      '<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G" result="d"/>' +
      '<feGaussianBlur in="d" stdDeviation=".25"/></filter>' +
      '<radialGradient id="g-wcl" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>';
    const pt = (P, t) => cub(P, t);
    const stem = (P, w) => '<path d="M' + f(P[0]) + ',' + f(P[1]) + ' C' + f(P[2]) + ',' + f(P[3]) + ' ' + f(P[4]) + ',' + f(P[5]) + ' ' + f(P[6]) + ',' + f(P[7]) + '" fill="none" stroke="' + STEM + '" stroke-width="' + ((w || .9) * 1.6) + '" stroke-linecap="round" opacity=".85"/>';
    const leaf = (x, y, a, s) => {
      const c = pick(r, SAGE);
      return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(a) + ') scale(' + f2(s * 1.45) + ')"><path d="M0,0 C5,-5 15,-6 24,0 C15,6 5,5 0,0Z" fill="' + c + '" opacity=".72"/><path d="M1,0 L21,0" stroke="#7f8a6c" stroke-width=".5" opacity=".6"/></g>';
    };
    const bud = (x, y, s) => '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + f(3.1 * s) + '" ry="' + f(3.8 * s) + '" fill="' + pick(r, BUD) + '" opacity=".85"/>';
    const blossom = (x, y, s) => {
      let g = '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + Math.floor(r() * 72) + ') scale(' + f2(s * 1.35) + ')">';
      for (let k = 0; k < 5; k++) g += '<path transform="rotate(' + (k * 72) + ')" d="M0,-1 C-5,-4 -6.5,-10 -3.5,-13 C-1.5,-14.5 0,-13 0,-12 C0,-13 1.5,-14.5 3.5,-13 C6.5,-10 5,-4 0,-1Z" fill="#e9c6bd" stroke="#d3a296" stroke-width=".5" opacity=".85"/>';
      g += '<circle r="2.4" fill="#c48f7c" opacity=".7"/>';
      for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; g += '<circle cx="' + f(Math.cos(a) * 3.8) + '" cy="' + f(Math.sin(a) * 3.8) + '" r=".7" fill="#a9784f"/>'; }
      return g + '</g>';
    };
    // a fine spray: main stem with short side twigs ending in buds (baby's-breath style)
    const spray = (P, n, budS) => {
      let s = stem(P, .9);
      for (let i = 1; i <= n; i++) {
        const t = i / (n + 1), p = pt(P, t), side = i % 2 ? 1 : -1;
        const a = (p.a + side * rr(r, 35, 55)) * D2R, len = rr(r, 14, 26) * (1 - t * .4);
        const ex = p.x + Math.cos(a) * len, ey = p.y + Math.sin(a) * len;
        s += '<path d="M' + f(p.x) + ',' + f(p.y) + ' Q' + f((p.x + ex) / 2 + side * 2) + ',' + f((p.y + ey) / 2) + ' ' + f(ex) + ',' + f(ey) + '" fill="none" stroke="' + STEM + '" stroke-width="1" opacity=".8"/>';
        s += bud(ex, ey, budS);
        if (r() < .6) s += bud(ex + rr(r, -4, 4), ey + rr(r, -4, 4), budS * .8);
      }
      const e = pt(P, 1);
      return s + bud(e.x, e.y, budS * 1.1);
    };
    const leafy = (P, n, s) => {
      let g = stem(P, 1);
      for (let i = 1; i <= n; i++) {
        const t = i / (n + 1), p = pt(P, t), side = i % 2 ? 1 : -1;
        g += leaf(p.x, p.y, p.a + side * 48, s * (1 - t * .35));
      }
      const e = pt(P, 1);
      return g + leaf(e.x, e.y, e.a, s * .7);
    };

    // flap (triangle 0,0 – 500,0 – 250,197)
    let fl = '';
    fl += spray([46, 16, 95, 40, 150, 92, 212, 150], 7, 1);
    fl += spray([72, 12, 100, 20, 128, 40, 150, 70], 4, .85);
    fl += leaf(118, 54, 60, .8) + leaf(160, 104, 210, .7) + leaf(84, 30, 20, .7);
    fl += spray([30, 30, 60, 52, 90, 80, 112, 112], 5, .9);
    fl += spray([470, 30, 440, 52, 410, 80, 388, 112], 5, .9);
    fl += leaf(392, 50, 120, .8) + leaf(338, 100, -30, .7);
    fl += spray([456, 14, 410, 36, 352, 86, 290, 148], 7, 1);
    fl += spray([430, 12, 400, 22, 374, 40, 352, 66], 4, .85);
    flapEl.setAttribute('viewBox', '0 0 500 340');
    flapEl.setAttribute('preserveAspectRatio', 'none');
    flapEl.innerHTML = defs + '<g filter="url(#f-wc)">' + fl + '</g>';

    // pockets: a leafy sprig on the left, blush blossoms and fine sprays on the right
    let fr = '';
    fr += leafy([70, 334, 82, 300, 96, 262, 122, 222], 7, .9);
    fr += leafy([92, 330, 120, 306, 140, 286, 168, 270], 4, .7);
    fr += leafy([50, 332, 44, 300, 40, 272, 46, 244], 4, .65);
    fr += spray([488, 334, 470, 290, 456, 252, 452, 214], 6, .9);
    fr += spray([474, 332, 446, 300, 426, 270, 420, 236], 5, .8);
    fr += stem([486, 320, 440, 300, 400, 286, 350, 280], 1.1);
    fr += stem([440, 300, 432, 286, 420, 274, 404, 262], .8);
    [[352, 280, .9], [380, 290, .8], [404, 262, .85], [430, 300, .75], [420, 315, .7], [466, 312, .65]].forEach(([x, y, s]) => { fr += blossom(x, y, s); });
    fr += bud(394, 302, 1.1) + bud(362, 268, 1) + bud(446, 280, 1);
    frontEl.setAttribute('viewBox', '0 0 500 340');
    frontEl.setAttribute('preserveAspectRatio', 'none');
    frontEl.innerHTML = '<g filter="url(#f-wc)">' + fr + '</g>';
  }

  return { defs, hall, cardFloral, crest, drape, ginkgo, ribbon, gyp, pearls, arch, seal, envArt, lace };
})();
