/* ==========================================================================
   MAIN — envelope page → card page (card, countdown, venue).
   Also: language toggle, countdown, music, maps & calendar links.
   ========================================================================== */
(function () {
  'use strict';

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = window.gsap, ST = window.ScrollTrigger;
  const hasG = !!(G && ST);
  const D = window.CONTENT, EV = window.EVENT;

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  if (hasG) G.registerPlugin(ST);
  else root.classList.add('no-gsap');

  /* ======================================================================
     ART
     ====================================================================== */
  $('#defs').innerHTML = ART.defs();
  ART.seal($('#sealSvg'));
  ART.drape($('#propDrape'));

  let artW = 0, artH = 0;
  function buildArt() {
    if (!$('#intro')) return;
    artW = window.innerWidth; artH = window.innerHeight;
    ART.hall($('#hallBack'), $('#hallFront'), $('#hallLights'), artW, artH);
  }
  buildArt();

  // the venue panel is an arch: its curve and flowers follow its width
  let archW = 0;
  function buildArch() {
    const p = $('#venuePanel'), w = p.offsetWidth;
    if (!w || Math.abs(w - archW) < 2) return;
    archW = w;
    p.style.borderRadius = `${w / 2}px ${w / 2}px 26px 26px`;
    p.style.paddingTop = Math.round(w * .3) + 'px';
  }
  buildArch();

  /* contact numbers (from EVENT.contacts) */
  (EV.contacts || []).forEach(c => {
    const digits = (c.phone || '').replace(/\D/g, '');
    const row = document.createElement('div');
    row.className = 'contact__row';
    row.innerHTML = (c.name ? '<p class="contact__name"></p>' : '') +
      '<div class="contact__line"><p class="contact__num"></p>' +
      '<div class="contact__acts">' +
      '<a class="cbtn cbtn--solid" href="tel:+' + digits + '" data-i18n-aria="btnCall" aria-label="Call"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg></a>' +
      '<a class="cbtn" href="https://wa.me/' + digits + '" target="_blank" rel="noopener" data-i18n-aria="btnWa" aria-label="WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3 .78.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.25-.12-1.46-.72-1.69-.8s-.39-.12-.55.12-.63.8-.78.96-.29.19-.53.06a6.7 6.7 0 0 1-3.34-2.92c-.25-.43.25-.4.72-1.34a.45.45 0 0 0-.02-.43c-.06-.12-.55-1.33-.76-1.82s-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.3 2.7 2.7 0 0 0-.85 2.02 4.7 4.7 0 0 0 1 2.5 10.8 10.8 0 0 0 4.13 3.65c1.54.66 2.14.72 2.9.6a2.5 2.5 0 0 0 1.65-1.16 2 2 0 0 0 .14-1.16c-.06-.1-.22-.16-.47-.28Z"/></svg></a>' +
      '</div></div>';
    if (c.name) row.querySelector('.contact__name').textContent = c.name;
    row.querySelector('.contact__num').dataset.phone = c.phone;
    row.querySelector('.contact__num').textContent = c.phone;
    $('#contactList').appendChild(row);
  });

  /* RSVP: to a Google Sheet when EVENT.rsvpUrl is set, otherwise a ready-written WhatsApp message */
  (function () {
    const form = $('#rsvpForm'); if (!form) return;
    const err = $('#rsvpErr'), done = $('#rsvpDone'), send = form.querySelector('.rsvp__send');
    let sending = false;
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (sending) return;
      const name = form.elements.name.value.trim();
      if (!name) { err.textContent = tr('rsvpNeedName'); form.elements.name.focus(); return; }
      err.textContent = '';
      const yes = form.elements.attend.value === 'yes';
      const note = form.elements.message.value.trim();
      const finish = () => { form.querySelectorAll('.field, .rsvp__send').forEach(el => { el.hidden = true; }); done.hidden = false; };
      if (EV.rsvpUrl) {
        sending = true; send.textContent = tr('rsvpSending');
        const body = new URLSearchParams({ name, attending: yes ? 'Yes' : 'No', message: note, language: lang, time: new Date().toISOString() });
        fetch(EV.rsvpUrl, { method: 'POST', mode: 'no-cors', body })
          .then(finish)
          .catch(() => { err.textContent = tr('rsvpFail'); })
          .finally(() => { sending = false; send.textContent = tr('rsvpSend'); });
      } else {
        const to = ((EV.contacts || [])[0] || {}).phone || '';
        const text = 'RSVP — ' + EV.title + '\nName: ' + name + '\nAttending: ' + (yes ? 'Yes' : 'No') + (note ? '\nNote: ' + note : '');
        window.open('https://wa.me/' + to.replace(/\D/g, '') + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
        finish();
      }
    });
  })();

  /* a few fallen petals resting, loosely, at the foot of the page */
  (function () {
    const g = $('#ground'); if (!g) return;
    // [left %, bottom %, width px, rotation, petal image, opacity]
    const P = [[5, 14, 30, -24, 2, 1], [19, 48, 22, 38, 6, .85], [31, 8, 36, 12, 10, 1], [46, 34, 24, -50, 16, .9],
               [58, 6, 32, 70, 4, 1], [70, 42, 20, 160, 14, .8], [80, 12, 34, -15, 7, 1], [90, 56, 22, 95, 11, .85], [13, 76, 18, 210, 1, .7]];
    g.innerHTML = P.map(([l, b, w, r, i, o]) =>
      '<img class="petal" src="assets/img/petal-' + i + '.webp" alt="" decoding="async" style="left:' + l + '%;bottom:' + b + '%;width:' + w + 'px;rotate:' + r + 'deg;opacity:' + o + '">').join('');
  })();
  if ('ResizeObserver' in window) new ResizeObserver(buildArch).observe($('#venuePanel'));

  /* ======================================================================
     LANGUAGE
     ====================================================================== */
  const qs = new URLSearchParams(location.search).get('lang');
  let lang = (qs === 'bn' || qs === 'en') ? qs : (safeGet('zt-lang') || 'en');
  function safeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function safeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  const tr = k => (D[lang] && D[lang][k] != null) ? D[lang][k] : (D.en[k] != null ? D.en[k] : '');

  function applyLang(l) {
    lang = l;
    root.lang = l;
    $$('[data-i18n]').forEach(el => { el.innerHTML = tr(el.dataset.i18n); });
    $$('[data-i18n-aria]').forEach(el => el.setAttribute('aria-label', tr(el.dataset.i18nAria)));
    $$('[data-i18n-ph]').forEach(el => { el.placeholder = tr(el.dataset.i18nPh); });
    $$('.contact__num').forEach(n => { n.textContent = l === 'bn' ? n.dataset.phone.replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]) : n.dataset.phone; });
    $('#namesSvg .n1').textContent = tr('nameA');
    $('#namesSvg .n2').textContent = tr('nameB');
    $('#namesSvg .names__amp').textContent = tr('and');
    $('.names').setAttribute('aria-label', `${tr('nameA')} ${tr('and')} ${tr('nameB')}`);
    // keep the little rules either side of "and" clear of the word
    const amp = $('#namesSvg .names__amp'), rules = $$('#namesSvg .names__rule');
    try {
      const half = amp.getBBox().width / 2 + 26;
      if (half > 30) {
        rules[0].setAttribute('x2', 400 - half); rules[0].setAttribute('x1', 400 - half - 120);
        rules[1].setAttribute('x1', 400 + half); rules[1].setAttribute('x2', 400 + half + 120);
      }
    } catch (e) { /* not rendered yet */ }
    const btn = $('#langBtn');
    btn.textContent = l === 'en' ? 'বাংলা' : 'English';
    btn.lang = l === 'en' ? 'bn' : 'en';
    document.title = tr('docTitle');
    updateMusicLabel();
    safeSet('zt-lang', l);
    updateCountdown(true);
    drawCardFrame();
  }

  $('#langBtn').addEventListener('click', () => {
    const next = lang === 'en' ? 'bn' : 'en';
    const fontsReady = next === 'bn'
      ? Promise.race([Promise.all([document.fonts.load('40px "Galada"'), document.fonts.load('20px "Noto Serif Bengali"'), document.fonts.load('20px "Hind Siliguri"'), document.fonts.load('20px "Tiro Bangla"')]), wait(1800)])
      : Promise.resolve();
    const targets = [$('main'), $('.intro__inner')].filter(Boolean);
    if (!hasG) { fontsReady.then(() => applyLang(next)); return; }
    G.to(targets, {
      opacity: 0, duration: .3, ease: 'power1.in',
      onComplete: () => fontsReady.then(() => {
        applyLang(next);
        ST.refresh();
        G.to(targets, { opacity: 1, duration: .5, ease: 'power1.out' });
      })
    });
  });

  /* ======================================================================
     CARD FRAME (concave-corner double border, sized to the card)
     ====================================================================== */
  function framePath(w, h, i, R) {
    return `M${i + R} ${i} L${w - i - R} ${i} A${R} ${R} 0 0 0 ${w - i} ${i + R} L${w - i} ${h - i - R} A${R} ${R} 0 0 0 ${w - i - R} ${h - i} L${i + R} ${h - i} A${R} ${R} 0 0 0 ${i} ${h - i - R} L${i} ${i + R} A${R} ${R} 0 0 0 ${i + R} ${i}Z`;
  }
  function drawCardFrame() {
    const paper = $('#cardPaper'), svg = $('#cardFrame');
    const w = paper.offsetWidth, h = paper.offsetHeight;
    if (!w || !h) return;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = `<path class="fr1" d="${framePath(w, h, 12, 22)}"/><path class="fr2" d="${framePath(w, h, 19, 18)}"/>`;
  }
  if ('ResizeObserver' in window) new ResizeObserver(drawCardFrame).observe($('#cardPaper'));

  /* ======================================================================
     COUNTDOWN
     ====================================================================== */
  const targetTime = new Date(EV.start).getTime();
  let lastVals = {};
  const bnDigits = '০১২৩৪৫৬৭৮৯';
  const fmt = n => { const s = String(n).padStart(2, '0'); return lang === 'bn' ? s.replace(/\d/g, d => bnDigits[d]) : s; };
  function flip(unit, txt, animate) {
    const box = $(`.orb[data-unit="${unit}"] .orb__num`);
    const old = box.querySelector('b:last-child');
    if (!animate || !old) { box.innerHTML = `<b>${txt}</b>`; return; }
    const nb = document.createElement('b');
    nb.textContent = txt;
    box.appendChild(nb);
    G.fromTo(nb, { yPercent: 80, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .55, ease: 'power3.out' });
    G.to(old, { yPercent: -80, opacity: 0, duration: .45, ease: 'power2.in', onComplete: () => old.remove() });
  }
  function updateCountdown(force) {
    const diff = targetTime - Date.now();
    if (diff <= 0) {
      $('#countdown').hidden = true;
      $('#countDone').hidden = false;
      return;
    }
    const v = {
      d: Math.floor(diff / 86400000),
      h: Math.floor(diff % 86400000 / 3600000),
      m: Math.floor(diff % 3600000 / 60000),
      s: Math.floor(diff % 60000 / 1000)
    };
    for (const u in v) if (force || v[u] !== lastVals[u]) flip(u, fmt(v[u]), !force && hasG && !reduce);
    lastVals = v;
  }
  setInterval(() => updateCountdown(false), 1000);

  /* ======================================================================
     MAPS & CALENDAR
     ====================================================================== */
  const enc = encodeURIComponent;
  const toUTC = d => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const endTime = targetTime + EV.durationHours * 3600000;
  $('#mapBtn').href = `https://www.google.com/maps/search/?api=1&query=${enc(EV.mapQuery)}`;
  $('#venueMap').src = `https://www.google.com/maps?q=${enc(EV.mapQuery)}&output=embed`;
  $('#dirBtn').href = `https://www.google.com/maps/dir/?api=1&destination=${enc(EV.mapQuery)}`;
  $('#calBtn').href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${enc(EV.title)}&dates=${toUTC(targetTime)}/${toUTC(endTime)}&details=${enc(EV.details)}&location=${enc(EV.location)}`;
  if ($('#icsBtn')) $('#icsBtn').addEventListener('click', () => {
    const esc = s => s.replace(/[\\,;]/g, m => '\\' + m);
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Zian and Tahseen//Akdh//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:akdh-zian-tahseen-20270102@invitation',
      `DTSTAMP:${toUTC(Date.now())}`,
      `DTSTART:${toUTC(targetTime)}`,
      `DTEND:${toUTC(endTime)}`,
      `SUMMARY:${esc(EV.title)}`,
      `LOCATION:${esc(EV.location)}`,
      `DESCRIPTION:${esc(EV.details)}`,
      'BEGIN:VALARM', 'TRIGGER:-PT3H', 'ACTION:DISPLAY', `DESCRIPTION:${esc(EV.title)}`, 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'zian-tahseen-akdh.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  });

  /* ======================================================================
     MUSIC
     ====================================================================== */
  const audio = $('#bgm'), musicBtn = $('#musicBtn');
  let musicOn = false, musicBroken = false, wasPlayingBeforeHide = false;
  audio.addEventListener('error', () => { musicBroken = true; musicBtn.hidden = true; });
  function updateMusicLabel() { musicBtn.setAttribute('aria-label', tr(musicOn ? 'musicPause' : 'musicPlay')); musicBtn.classList.toggle('is-off', !musicOn); }
  function fadeTo(vol, ms) {
    if (!hasG) { audio.volume = vol; return; }
    G.to(audio, { volume: vol, duration: ms / 1000, ease: 'sine.inOut' });
  }
  function playMusic() {
    if (musicBroken) return;
    try { audio.volume = 0; } catch (e) { /* iOS ignores volume */ }
    const p = audio.play();
    musicOn = true;
    if (p && p.then) {
      p.then(() => { musicBtn.hidden = false; fadeTo(.6, 2500); updateMusicLabel(); })
        .catch(() => { musicOn = false; if (!musicBroken && !audio.error) musicBtn.hidden = false; updateMusicLabel(); });
    } else { musicBtn.hidden = false; fadeTo(.6, 2500); }
    updateMusicLabel();
  }
  musicBtn.addEventListener('click', () => {
    if (musicOn) { audio.pause(); musicOn = false; }
    else { audio.play().catch(() => { }); fadeTo(.6, 800); musicOn = true; }
    updateMusicLabel();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { wasPlayingBeforeHide = musicOn && !audio.paused; if (wasPlayingBeforeHide) audio.pause(); }
    else if (wasPlayingBeforeHide) { audio.play().catch(() => { }); }
  });

  /* ======================================================================
     SMOOTH SCROLL
     ====================================================================== */
  let lenis = null;
  if (hasG && window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: .9, touchMultiplier: 1.3 });
    lenis.on('scroll', ST.update);
    G.ticker.add(t => lenis.raf(t * 1000));
    G.ticker.lagSmoothing(0);
    lenis.stop();
    if (/[?&]debug/.test(location.search)) window.__lenis = lenis;
  }
  function unlock() {
    document.body.classList.remove('is-locked');
    if (lenis) lenis.start();
    if (hasG) ST.refresh();
  }

  /* ======================================================================
     SCROLL REVEALS (countdown & venue)
     ====================================================================== */
  function setupScroll() {
    if (!hasG || reduce) return;
    const once = (trigger, start) => ({ trigger, start: start || 'top 82%', toggleActions: 'play none none none' });

    G.from('.sec--count .script-title', { opacity: 0, y: 30, duration: 1.2, ease: 'power3.out', scrollTrigger: once('.sec--count') });
    G.from('.count-card', { opacity: 0, y: 40, duration: 1.2, ease: 'power3.out', scrollTrigger: once('.count-card', 'top 92%') });
    G.from('.orb', { opacity: 0, y: 20, stagger: .12, duration: 1, delay: .2, ease: 'power3.out', scrollTrigger: once('.count-card', 'top 90%') });

    G.from('.panel', { opacity: 0, y: 50, duration: 1.3, ease: 'power3.out', scrollTrigger: once('.panel', 'top 92%') });
    G.from('#archArt', { opacity: 0, scale: .96, transformOrigin: '50% 30%', duration: 1.8, ease: 'power2.out', scrollTrigger: once('.panel', 'top 88%') });
    G.from('.panel > :not(.panel__art)', { opacity: 0, y: 14, stagger: .08, duration: .8, delay: .3, ease: 'power2.out', scrollTrigger: once('.panel', 'top 85%') });

    G.from('.rsvp', { opacity: 0, y: 40, duration: 1.2, ease: 'power3.out', scrollTrigger: once('.rsvp', 'top 90%') });
    G.from('.contact', { opacity: 0, y: 40, duration: 1.2, ease: 'power3.out', scrollTrigger: once('.contact', 'top 90%') });
    G.from('.contact > *', { opacity: 0, y: 14, stagger: .1, duration: .8, delay: .25, ease: 'power2.out', scrollTrigger: once('.contact', 'top 85%') });
    G.from('.petal', { opacity: 0, y: -24, rotation: -30, stagger: .12, duration: 1.6, ease: 'power2.out', scrollTrigger: once('.ground', 'top 100%') });

    // the scroll hint fades away once guests start scrolling
    G.to('#scrollCue', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '.sec--card', start: 'top top', end: '+=160', scrub: true } });
  }

  /* ======================================================================
     THE CARD APPEARS
     ====================================================================== */
  function drawNames(tl, at) {
    $$('#namesSvg text').forEach((t, i) => {
      if (t.classList.contains('names__amp')) { tl.from(t, { opacity: 0, duration: 1 }, at + .9); return; }
      G.set(t, { stroke: '#b65a7a', strokeWidth: .6, strokeDasharray: 1600, strokeDashoffset: 1600, fillOpacity: 0 });
      tl.to(t, { strokeDashoffset: 0, duration: 2.2, ease: 'power1.inOut' }, at + i * .45)
        .to(t, { fillOpacity: 1, duration: 1, ease: 'power1.out' }, at + i * .45 + 1.3)
        .to(t, { strokeOpacity: 0, duration: .8, ease: 'power1.out' }, at + i * .45 + 2.1); // only the fine filled letters remain
    });
  }

  function cardIn() {
    FX.set({ petals: .85, fireflies: 0 });
    if (!hasG || reduce) return;
    const tl = G.timeline();
    const head = '.bismillah, .card__small, .card__caps--top';
    tl.from('.card', { opacity: 0, y: 70, duration: 1.4, ease: 'power3.out' }, 0)
      .from('.prop--drape', { opacity: 0, x: -40, y: -20, duration: 1.8, ease: 'power2.out' }, .1)
      .from(head, { opacity: 0, y: 12, stagger: .1, duration: 1, ease: 'power2.out' }, .5)
      .from('.names__rule', { scaleX: 0, transformOrigin: '50% 50%', duration: 1, ease: 'power2.out' }, 1.6);
    drawNames(tl, .9);
    // English names are artwork: reveal them like ink being written, line by line from the left
    tl.fromTo(".names__img", { clipPath: "inset(0 100% 0 0)", opacity: .2 }, { clipPath: "inset(0 0% 0 0)", opacity: 1, duration: 2.6, ease: "power1.inOut" }, .9);
    tl.from('.card__body > :not(.bismillah):not(.card__small):not(.names):not(.card__caps--top)', { opacity: 0, y: 18, stagger: .07, duration: .9, ease: 'power2.out' }, 2.6)
      .from('.card__corner .fl', { opacity: 0, scale: .6, transformOrigin: '50% 50%', stagger: .12, duration: 1.4, ease: 'power2.out' }, 1)
      .from('#scrollCue', { opacity: 0, duration: 1 }, 3.6);
    $$('.card__corner .vine').forEach(v => {
      const l = v.getTotalLength();
      tl.fromTo(v, { strokeDasharray: l, strokeDashoffset: l }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.out' }, .6);
    });
    $$('#cardFrame path').forEach((p, i) => {
      const l = p.getTotalLength();
      tl.fromTo(p, { strokeDasharray: l, strokeDashoffset: l }, { strokeDashoffset: 0, duration: 2.4, ease: 'power2.inOut', onComplete: () => { p.style.strokeDasharray = 'none'; } }, .4 + i * .25);
    });
  }

  /* ======================================================================
     ENVELOPE
     ====================================================================== */
  async function introIn() {
    await Promise.race([
      Promise.all([
        document.fonts.load('100px "Pinyon Script"'),
        document.fonts.load('20px "Cormorant Garamond"'),
        document.fonts.load('20px "Cinzel"'),
        lang === 'bn' ? document.fonts.load('40px "Galada"') : Promise.resolve()
      ]),
      wait(2500)
    ]);
    applyLang(lang);
    if (!hasG || reduce || opened) return;
    G.from('.hall', { opacity: 0, duration: 2, ease: 'power2.out' });
    G.from('.intro__kicker', { opacity: 0, y: 20, duration: 1.3, ease: 'power2.out', delay: .2 });
    G.from('.envelope', { opacity: 0, y: 40, scale: .95, duration: 1.5, ease: 'power3.out', delay: .4 });
    G.from('.intro__hint', { opacity: 0, duration: 1, delay: 1.4 });
  }

  let opened = false;
  function openInvite() {
    if (opened) return;
    opened = true;
    playMusic();

    const showMain = () => $('#main').classList.add('is-on');
    if (!hasG) { $('#intro').remove(); showMain(); unlock(); cardIn(); return; }
    G.killTweensOf(['.envelope', '.intro__kicker', '.intro__hint', '.hall']);
    G.set(['.envelope', '.intro__kicker', '.hall'], { clearProps: 'opacity,transform' });

    const tl = G.timeline({ onComplete: () => { $('#intro').remove(); unlock(); } });
    // the seal simply fades away, the flap opens and the letter rises out
    tl.to('.seal', { opacity: 0, scale: .85, duration: .45, ease: 'power2.out' })
      .set('.seal', { display: 'none' })
      .to('.intro__hint, .intro__kicker', { opacity: 0, duration: .5 }, 0)
      .to('.envelope__flap', { rotationX: 180, duration: 1, ease: 'power2.inOut' }, .3)
      .set('.envelope__flap', { zIndex: 1 }, .8)
      .to('.envelope__letter', { yPercent: -58, duration: 1.1, ease: 'power3.out' }, 1.1)
      .to('.envelope', { y: 40, duration: 1.1, ease: 'power3.out' }, 1.1)
      // then the envelope page gives way to the card
      .to('.intro__inner', { opacity: 0, scale: 1.08, duration: .9, ease: 'power2.in' }, 2.4)
      .to('.intro', { opacity: 0, duration: .6 }, 2.9)
      .add(() => { showMain(); cardIn(); }, 2.9);
  }
  $('#seal').addEventListener('click', openInvite);
  $('#envelope').addEventListener('click', openInvite);

  /* ======================================================================
     RESIZE — redraw the backdrop when the screen shape really changes
     ====================================================================== */
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const W = window.innerWidth, H = window.innerHeight;
      if (Math.abs(W - artW) / artW > .12 || Math.abs(H - artH) / artH > .25) buildArt();
    }, 350);
  });

  /* ======================================================================
     GO
     ====================================================================== */
  FX.init();
  FX.set({ petals: .8, fireflies: .35 });
  applyLang(lang);
  setupScroll();
  introIn();
})();

