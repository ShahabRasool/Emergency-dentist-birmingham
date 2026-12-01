/* Emergency Dentist Birmingham AL — homepage concept (Bold Swiss Modern)
 * All behaviour lives here. Web Animations API, transform / opacity only.
 * Respects prefers-reduced-motion; infinite animations pause offscreen.
 */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => RM.matches;
  const EASE = 'cubic-bezier(.2,.8,.2,1)';
  const SNAP = 'cubic-bezier(.7,0,.2,1)';
  const TZ = 'America/Chicago';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- Non-blocking Google Fonts + year ---------- */
  const gf = document.getElementById('gfonts');
  if (gf) gf.media = 'all';
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ---------- Helper: play infinite animations only while visible ---------- */
  function playWhenVisible(el, anims) {
    const list = [].concat(anims);
    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(([e]) => list.forEach((a) => (e.isIntersecting ? a.play() : a.pause()))).observe(el);
  }

  /* =====================================================================
     SCROLL ENGINE: progress bar, hide-on-scroll header, parallax,
     kinetic text, section indicator (one rAF loop)
     ===================================================================== */
  const bar = $('[data-scroll-progress]');
  const header = $('[data-header]');
  const parallax = $$('[data-parallax]');
  const ind = $('[data-section-ind]');
  let lastY = window.scrollY, headerHidden = false, ticking = false, indShown = false;

  function setHeader(hide) {
    if (hide === headerHidden || !header) return;
    headerHidden = hide;
    header.animate([{ transform: hide ? 'translateY(-100%)' : 'translateY(0)' }],
      { duration: reduced() ? 0 : 280, easing: SNAP, fill: 'forwards' });
  }

  const heroImg = $('[data-hero-img]');
  let heroIntro = false;

  // Kinetic statement: split into words
  const kinetic = $('[data-kinetic]');
  let kWords = [];
  if (kinetic && !reduced()) {
    const words = kinetic.textContent.trim().split(/\s+/);
    kinetic.setAttribute('aria-label', kinetic.textContent.trim());
    kinetic.textContent = '';
    words.forEach((w, i) => {
      const s = document.createElement('span');
      s.textContent = w + (i < words.length - 1 ? ' ' : '');
      s.setAttribute('aria-hidden', 'true');
      s.style.opacity = '0.14';
      kinetic.appendChild(s);
    });
    kWords = Array.from(kinetic.children);
  }

  function onScroll() {
    const y = window.scrollY;
    const vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? clamp(y / max) : 0})`;

    // Header: hide on scroll down, show on scroll up (never while menu open)
    const menuOpen = $('[data-menu-toggle]')?.getAttribute('aria-expanded') === 'true';
    if (!menuOpen) {
      if (y > 320 && y - lastY > 6) setHeader(true);
      else if (lastY - y > 6 || y < 120) setHeader(false);
    }
    lastY = y;

    // Parallax (hero only)
    if (!reduced()) parallax.forEach((el) => {
      if (y < vh * 1.4) el.style.transform = `translate3d(0, ${y * Number(el.dataset.parallax)}px, 0)`;
    });

    // Hero image: slow inner parallax (image is pre-scaled so edges never show)
    if (heroImg && !reduced() && y < vh * 1.4 && !heroIntro) heroImg.style.transform = `scale(1.12) translate3d(0, ${y * 0.05}px, 0)`;

    // Kinetic words
    if (kWords.length) {
      const r = kinetic.getBoundingClientRect();
      const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.4));
      const lit = p * kWords.length * 1.15;
      kWords.forEach((w, i) => { w.style.opacity = String(0.14 + 0.86 * clamp(lit - i)); });
    }

    // Section indicator
    if (ind) {
      const show = y > vh * 0.9;
      if (show !== indShown) {
        indShown = show;
        ind.animate([{ opacity: show ? 1 : 0, transform: show ? 'none' : 'translateY(12px)' }],
          { duration: reduced() ? 0 : 250, easing: EASE, fill: 'forwards' });
        ind.style.pointerEvents = show ? 'auto' : 'none';
      }
    }
    ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  if (ind) ind.style.pointerEvents = 'none';
  onScroll();
  // Show header when keyboard focus moves into it
  header?.addEventListener('focusin', () => setHeader(false));

  /* ---------- Scrollspy (nav underline + section indicator) ---------- */
  const spyLinks = $$('[data-spy-link]');
  const spyBars = spyLinks.map((a) => $('[data-spy-bar]', a));
  spyBars.forEach((b) => { b.style.transform = 'scaleX(0)'; });
  const SECTIONS = [
    ['top', '00', 'Top'], ['process', '01', 'How it works'], ['gallery', '01', 'Around the clock'], ['services', '02', 'Services'],
    ['reviews', '02', 'Reviews'], ['faq', '03', 'FAQ'], ['book', '—', 'Book'], ['contact', '04', 'Contact']
  ];
  let activeId = null;
  function setActive(id) {
    if (id === activeId) return;
    activeId = id;
    spyLinks.forEach((a, i) => {
      const on = a.getAttribute('href') === `#${id}`;
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      spyBars[i].animate([{ transform: `scaleX(${on ? 1 : 0})` }], { duration: reduced() ? 0 : 320, easing: SNAP, fill: 'forwards' });
    });
    const meta = SECTIONS.find((s) => s[0] === id);
    if (ind && meta) { $('[data-ind-num]', ind).textContent = meta[1]; $('[data-ind-label]', ind).textContent = meta[2]; }
  }
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    SECTIONS.forEach(([id]) => { const el = document.getElementById(id); if (el) spy.observe(el); });
  }

  /* ---------- Mobile menu ---------- */
  const toggle = $('[data-menu-toggle]');
  const menu = $('[data-mobile-menu]');
  if (toggle && menu) {
    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      $('[data-menu-label]', toggle).textContent = open ? 'Close menu' : 'Open menu';
      $('[data-menu-icon-open]', toggle).classList.toggle('hidden', open);
      $('[data-menu-icon-close]', toggle).classList.toggle('hidden', !open);
      menu.hidden = !open;
      if (open) {
        setHeader(false);
        if (!reduced()) {
          menu.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: EASE });
          $$('[data-menu-item]', menu).forEach((li, i) =>
            li.animate([{ opacity: 0, transform: 'translateX(-24px)' }, { opacity: 1, transform: 'none' }],
              { duration: 320, delay: 60 + i * 50, easing: EASE, fill: 'backwards' }));
        }
      }
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    $$('[data-menu-link]', menu).forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', (m) => { if (m.matches) setOpen(false); });
  }

  /* ---------- Open-now badge + live clock (posted hours: 24/7, clinic time zone) ---------- */
  // Live site: "Call us Anytime 24/7" / "open 24 hours a day, 7 days a week".
  // Minutes-from-midnight ranges per weekday (0 = Sunday). Edit if hours change.
  const HOURS = { 0: [[0, 1440]], 1: [[0, 1440]], 2: [[0, 1440]], 3: [[0, 1440]], 4: [[0, 1440]], 5: [[0, 1440]], 6: [[0, 1440]] };
  function clinicNow() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t).value;
    return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday')), minutes: Number(get('hour')) * 60 + Number(get('minute')) };
  }
  function updateOpen() {
    const { day, minutes } = clinicNow();
    const open = (HOURS[day] || []).some(([a, b]) => minutes >= a && minutes < b);
    const time = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }).format(new Date());
    const txt = $('[data-open-text]');
    if (txt) txt.innerHTML = open ? `Open now · 24/7<span class="hidden sm:inline"> · ${time} CT</span>` : `Closed now<span class="hidden sm:inline"> · ${time} CT</span>`;
    $$('[data-clock]').forEach((c) => { c.textContent = time; });
    $$('[data-hours-list] [data-day]').forEach((li) => {
      const today = Number(li.dataset.day) === day;
      li.classList.toggle('text-[#d1001f]', today);
      if (today) li.setAttribute('aria-current', 'date'); else li.removeAttribute('aria-current');
    });
  }
  updateOpen();
  setInterval(updateOpen, 30000);
  const dot = $('[data-open-dot]');
  if (dot && !reduced()) {
    playWhenVisible(dot, dot.animate([{ transform: 'scale(1)', opacity: 0.8 }, { transform: 'scale(2.6)', opacity: 0 }],
      { duration: 1400, iterations: Infinity, easing: 'ease-out' }));
  }

  /* ---------- Hero headline: per-letter rise ---------- */
  const splits = $$('[data-split]');
  if (splits.length && !reduced()) {
    let n = 0;
    splits.forEach((line) => {
      const text = line.textContent;
      line.textContent = '';
      [...text].forEach((ch) => {
        const s = document.createElement('span');
        s.textContent = ch;
        s.className = 'inline-block';
        line.appendChild(s);
        s.animate([{ transform: 'translateY(105%)', opacity: 0 }, { transform: 'none', opacity: 1 }],
          { duration: 650, delay: 120 + n * 32, easing: EASE, fill: 'backwards' });
        n += 1;
      });
    });
  }

  /* ---------- Hero image: red wipe reveal + tiles snap in ---------- */
  const heroFrame = $('[data-hero-frame]');
  if (heroFrame && heroImg) {
    if (!reduced()) {
      heroIntro = true;
      const wipe = document.createElement('span');
      wipe.setAttribute('aria-hidden', 'true');
      wipe.className = 'absolute inset-0 z-[5] bg-[#ff3b30]';
      heroFrame.appendChild(wipe);
      wipe.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-101%)' }],
        { duration: 900, delay: 350, easing: SNAP, fill: 'forwards' }).finished.then(() => wipe.remove()).catch(() => {});
      heroImg.animate([{ transform: 'scale(1.35)' }, { transform: 'scale(1.12)' }],
        { duration: 1500, delay: 350, easing: EASE, fill: 'backwards' })
        .finished.then(() => { heroIntro = false; onScroll(); }).catch(() => {});
      $$('[data-hero-tile]').forEach((t, i) =>
        t.animate([{ opacity: 0, transform: `translateX(${i ? 28 : -28}px)` }, { opacity: 1, transform: 'none' }],
          { duration: 520, delay: 1000 + i * 140, easing: SNAP, fill: 'backwards' }));
    }
  }

  /* ---------- Scroll reveal ---------- */
  const reveals = $$('[data-reveal]');
  if (reveals.length && 'IntersectionObserver' in window && !reduced()) {
    reveals.forEach((el) => { el.style.opacity = '0'; });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        const sibs = reveals.filter((r) => r.parentElement === e.target.parentElement);
        e.target.animate([{ opacity: 0, transform: 'translateY(32px)' }, { opacity: 1, transform: 'none' }],
          { duration: 460, delay: Math.max(0, sibs.indexOf(e.target)) * 70, easing: EASE, fill: 'forwards' })
          .finished.then((a) => { e.target.style.opacity = ''; a.commitStyles?.(); a.cancel(); e.target.style.transform = ''; }).catch(() => {});
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach((el) => io.observe(el));
  }

  /* ---------- Count-up (real numbers only: 24 / 7 / 365) ---------- */
  const counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !reduced()) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        const el = e.target, to = Number(el.dataset.count), dur = 1200, t0 = performance.now();
        const step = (t) => {
          const k = Math.min((t - t0) / dur, 1);
          el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
          if (k < 1) requestAnimationFrame(step);
        };
        el.textContent = '0';
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => io.observe(c));
  }

  /* ---------- Process line draw ---------- */
  const line = $('[data-line]');
  if (line && 'IntersectionObserver' in window && !reduced()) {
    line.style.transform = 'scaleX(0)';
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      line.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 1300, easing: SNAP, fill: 'forwards' });
    }, { threshold: 0.6 });
    io.observe(line.parentElement);
  }

  /* ---------- Marquees (direction + scroll-velocity boost) ---------- */
  const marqueeAnims = [];
  if (!reduced()) {
    $$('[data-marquee]').forEach((m) => {
      const half = m.children.length / 2;
      const shift = m.children[half].offsetLeft - m.children[0].offsetLeft;
      const speed = Number(m.dataset.speed) || 1;
      const frames = speed > 0
        ? [{ transform: 'translateX(0)' }, { transform: `translateX(-${shift}px)` }]
        : [{ transform: `translateX(-${shift}px)` }, { transform: 'translateX(0)' }];
      const anim = m.animate(frames, { duration: (shift * 16) / Math.abs(speed), iterations: Infinity, easing: 'linear' });
      marqueeAnims.push(anim);
      playWhenVisible(m.parentElement, anim);
    });
    let vY = window.scrollY, boostT;
    window.addEventListener('scroll', () => {
      const v = Math.abs(window.scrollY - vY); vY = window.scrollY;
      const rate = 1 + Math.min(v / 18, 3);
      marqueeAnims.forEach((a) => { a.playbackRate = rate; });
      clearTimeout(boostT);
      boostT = setTimeout(() => marqueeAnims.forEach((a) => { a.updatePlaybackRate ? a.updatePlaybackRate(1) : (a.playbackRate = 1); }), 140);
    }, { passive: true });
  }

  /* ---------- Hover spotlight on service tiles ---------- */
  $$('[data-spotlight]').forEach((tile) => {
    const spot = $('[data-spot]', tile);
    tile.addEventListener('pointermove', (e) => {
      const r = tile.getBoundingClientRect();
      spot.style.setProperty('--x', `${e.clientX - r.left}px`);
      spot.style.setProperty('--y', `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Hero slider (index list, progress, ken burns, swipe, keys) ---------- */
  const slider = $('[data-slider]');
  if (slider) {
    const slides = $$('[data-slide]', slider);
    const bars = $$('[data-progress]', slider);
    const gotos = $$('[data-goto]', slider);
    const pauseBtn = $('[data-pause]', slider);
    const live = $('[data-slider-live]', slider);
    const DURATION = Number(slider.dataset.autoplay) || 5500;
    let index = 0, userPaused = false, hoverPaused = false, visible = true, barAnim = null, kb = null;

    bars.forEach((b) => { b.style.transform = 'scaleX(0)'; });
    $('[data-slide-total]', slider).textContent = slides.length;
    const running = () => !userPaused && !hoverPaused && visible && !reduced();

    function kenBurns() {
      if (kb) kb.cancel();
      if (reduced()) return;
      kb = $('img', slides[index]).animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }],
        { duration: DURATION + 800, easing: 'linear', fill: 'forwards' });
      if (!running()) kb.pause();
    }
    function startBar() {
      if (barAnim) barAnim.cancel();
      bars.forEach((b, i) => { b.style.transform = `scaleX(${i < index ? 1 : 0})`; });
      barAnim = bars[index].animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: DURATION, easing: 'linear', fill: 'forwards' });
      barAnim.onfinish = () => go(index + 1);
      if (!running()) barAnim.pause();
    }
    function markIndex() {
      gotos.forEach((g, i) => {
        const on = i === index;
        g.classList.toggle('text-white', on);
        g.classList.toggle('text-white/40', !on);
        if (on) g.setAttribute('aria-current', 'true'); else g.removeAttribute('aria-current');
      });
    }
    function go(next, dir = 1, announce = false) {
      const prev = index;
      index = (next + slides.length) % slides.length;
      if (prev !== index) {
        const out = slides[prev], inn = slides[index];
        out.setAttribute('aria-hidden', 'true');
        inn.removeAttribute('aria-hidden');
        const img = $('img', inn);
        if (img.loading === 'lazy') img.loading = 'eager';
        slides.forEach((s) => { s.style.zIndex = s === inn ? '2' : '1'; });
        inn.style.opacity = '1';
        if (reduced()) {
          out.style.opacity = '0';
        } else {
          // Swiss "wipe": incoming slide slides in over the outgoing one
          inn.animate([{ transform: `translateX(${100 * dir}%)` }, { transform: 'none' }], { duration: 560, easing: SNAP });
          out.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-30 * dir}%)`, opacity: 0.4 }],
            { duration: 560, easing: SNAP }).finished.then(() => { out.style.opacity = '0'; }).catch(() => {});
        }
      }
      $('[data-slide-current]', slider).textContent = index + 1;
      if (announce) live.textContent = `Slide ${index + 1} of ${slides.length}: ${gotos[index].textContent.replace(/\s+/g, ' ').trim()}`;
      markIndex();
      startBar();
      kenBurns();
    }
    function sync() {
      [barAnim, kb].forEach((a) => { if (a) (running() ? a.play() : a.pause()); });
    }

    $('[data-next]', slider).addEventListener('click', () => go(index + 1, 1, true));
    $('[data-prev]', slider).addEventListener('click', () => go(index - 1, -1, true));
    gotos.forEach((g, i) => g.addEventListener('click', () => { if (i !== index) go(i, i > index ? 1 : -1, true); }));
    pauseBtn.addEventListener('click', () => {
      userPaused = !userPaused;
      pauseBtn.setAttribute('aria-pressed', String(userPaused));
      pauseBtn.setAttribute('aria-label', userPaused ? 'Play slideshow' : 'Pause slideshow');
      $('[data-icon-pause]', pauseBtn).classList.toggle('hidden', userPaused);
      $('[data-icon-play]', pauseBtn).classList.toggle('hidden', !userPaused);
      sync();
    });
    slider.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hoverPaused = true; sync(); } });
    slider.addEventListener('pointerleave', () => { hoverPaused = false; sync(); });
    slider.addEventListener('focusin', () => { hoverPaused = true; sync(); });
    slider.addEventListener('focusout', (e) => { if (!slider.contains(e.relatedTarget)) { hoverPaused = false; sync(); } });
    slider.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1, 1, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1, -1, true); }
    });

    const track = $('[data-track]', slider);
    track.style.touchAction = 'pan-y';
    let sx = null, sy = null;
    track.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
    track.addEventListener('pointerup', (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1, true);
      sx = sy = null;
    });

    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(slider);
    document.addEventListener('visibilitychange', () => { visible = !document.hidden; sync(); });
    RM.addEventListener('change', sync);

    slides.forEach((s, i) => { s.style.zIndex = i === 0 ? '2' : '1'; });
    go(0);
  }

  /* ---------- Quick-book triage notes (text taken from the live site) ---------- */
  const NOTES = {
    'Toothache': "Pain that eases on its own will return if the problem isn't treated.",
    'Knocked-out tooth': 'We are here for every dental emergency — call us as soon as possible.',
    'Broken tooth': 'Chipped, cracked or broken teeth can be repaired or rebuilt.',
    'Abscess / swelling': 'Swelling can come from infection, disease, cavities or injury — get it examined.',
    'Lost filling / crown': 'Lost or fractured crowns can be replaced.',
    'Extraction': "Need an emergency extraction? Call right away — don't wait.",
    'Broken dentures': 'We are here for every dental emergency.',
    'Other': "Don't see it listed? We can handle any emergency — call 205-596-2889."
  };
  const qb = $('[data-quickbook]');
  const note = $('[data-triage-note]');
  if (qb && note) {
    qb.addEventListener('change', (e) => {
      if (e.target.name !== 'qb-service') return;
      note.textContent = NOTES[e.target.value] || '';
      if (!reduced()) note.animate([{ opacity: 0, transform: 'translateX(-12px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: EASE });
    });
  }

  /* ---------- Reviews slider ---------- */
  const reviews = $('[data-reviews]');
  if (reviews) {
    const track = $('[data-rev-track]', reviews);
    const items = $$('[data-review]', reviews);
    const status = $('[data-rev-status]');
    const pauseBtn = $('[data-rev-pause]');
    const DURATION = Number(reviews.dataset.autoplay) || 7000;
    let index = 0, timer = null, userPaused = false, hover = false, visible = true;
    const perView = () => (window.innerWidth >= 1024 ? 3 : window.innerWidth >= 768 ? 2 : 1);
    const maxIndex = () => Math.max(0, items.length - perView());

    function render(animate = true) {
      const x = -(items[index].offsetLeft - items[0].offsetLeft);
      if (animate && !reduced()) {
        const from = getComputedStyle(track).transform;
        track.animate([{ transform: from === 'none' ? 'translateX(0)' : from }, { transform: `translateX(${x}px)` }], { duration: 480, easing: SNAP });
      }
      track.style.transform = `translateX(${x}px)`;
      const pv = perView();
      items.forEach((it, i) => {
        const shown = i >= index && i < index + pv;
        it.toggleAttribute('inert', !shown);
        it.setAttribute('aria-hidden', String(!shown));
      });
      const last = Math.min(index + pv, items.length);
      status.textContent = last - index > 1 ? `Reviews ${index + 1}–${last} of ${items.length}` : `Review ${index + 1} of ${items.length}`;
    }
    const go = (n) => { const m = maxIndex(); index = n > m ? 0 : n < 0 ? m : n; render(); };
    const running = () => !userPaused && !hover && visible && !reduced() && maxIndex() > 0;
    const schedule = () => { clearInterval(timer); if (running()) timer = setInterval(() => go(index + 1), DURATION); };

    $('[data-rev-next]').addEventListener('click', () => { go(index + 1); schedule(); });
    $('[data-rev-prev]').addEventListener('click', () => { go(index - 1); schedule(); });
    pauseBtn.addEventListener('click', () => {
      userPaused = !userPaused;
      pauseBtn.setAttribute('aria-pressed', String(userPaused));
      pauseBtn.setAttribute('aria-label', userPaused ? 'Play reviews' : 'Pause reviews');
      $('[data-icon-pause]', pauseBtn).classList.toggle('hidden', userPaused);
      $('[data-icon-play]', pauseBtn).classList.toggle('hidden', !userPaused);
      schedule();
    });
    reviews.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = true; schedule(); } });
    reviews.addEventListener('pointerleave', () => { hover = false; schedule(); });
    reviews.addEventListener('focusin', () => { hover = true; schedule(); });
    reviews.addEventListener('focusout', (e) => { if (!reviews.contains(e.relatedTarget)) { hover = false; schedule(); } });
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; schedule(); }).observe(reviews);
    let rT; window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { index = Math.min(index, maxIndex()); render(false); schedule(); }, 150); });

    items.forEach((card) => {
      const p = $('[data-clamp]', card), btn = $('[data-clamp-toggle]', card);
      if (!p || !btn) return;
      const check = () => { if (btn.getAttribute('aria-expanded') !== 'true') btn.classList.toggle('hidden', p.scrollHeight <= p.clientHeight + 2); };
      check(); window.addEventListener('resize', check);
      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(open));
        p.classList.toggle('line-clamp-4', !open);
        btn.textContent = open ? 'Show less' : 'Read full review';
        if (open) { userPaused = true; schedule(); }
      });
    });
    render(false);
    schedule();
  }

  /* ---------- FAQ: animate answer in ---------- */
  $$('[data-faq] details').forEach((d) => {
    d.addEventListener('toggle', () => {
      if (!d.open || reduced()) return;
      $('[data-faq-body]', d).animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: EASE });
    });
  });

  /* ---------- Booking form (preview only) ---------- */
  const form = $('[data-booking]');
  const success = $('[data-success]');
  const formBar = $('[data-form-progress]');
  if (form) {
    const todayCT = new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());
    form.elements.date.min = todayCT;
    const qbDate = qb && qb.elements['qb-date'];
    if (qbDate) qbDate.min = todayCT;

    const f = form.elements;
    const checks = {
      service: () => !!form.querySelector('input[name="service"]:checked'),
      name: () => f.name.value.trim().length >= 2,
      phone: () => /^1?\d{10}$/.test(f.phone.value.replace(/\D/g, '')),
      date: () => !!f.date.value && f.date.value >= todayCT,
      time: () => !!f.time.value
    };
    const showErr = (name, on) => {
      $(`[data-error="${name}"]`, form)?.classList.toggle('hidden', !on);
      if (name !== 'service') f[name].setAttribute('aria-invalid', String(on));
    };

    // Step tracker + progress bar
    if (formBar) formBar.style.transform = 'scaleX(0)';
    let lastP = 0;
    function updateSteps() {
      const steps = { service: checks.service(), details: checks.name() && checks.phone(), when: checks.date() && checks.time() };
      Object.entries(steps).forEach(([k, done]) => {
        const li = $(`[data-step="${k}"]`);
        if (!li) return;
        li.classList.toggle('text-white', done);
        li.classList.toggle('text-white/60', !done);
        $('[data-step-mark]', li).textContent = done ? '●' : '○';
      });
      const p = Object.values(steps).filter(Boolean).length / 3;
      if (formBar && p !== lastP) {
        formBar.animate([{ transform: `scaleX(${lastP})` }, { transform: `scaleX(${p})` }], { duration: reduced() ? 0 : 420, easing: SNAP, fill: 'forwards' });
        lastP = p;
      }
    }
    form.addEventListener('input', updateSteps);
    form.addEventListener('change', (e) => { if (e.target.name === 'service') showErr('service', false); updateSteps(); });

    ['name', 'phone', 'date', 'time'].forEach((n) => {
      f[n].addEventListener('blur', () => { if (f[n].value || form.dataset.tried) showErr(n, !checks[n]()); });
      f[n].addEventListener('input', () => { if (f[n].getAttribute('aria-invalid') === 'true' && checks[n]()) showErr(n, false); });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      form.dataset.tried = '1';
      const failed = Object.keys(checks).filter((k) => !checks[k]());
      Object.keys(checks).forEach((k) => showErr(k, failed.includes(k)));
      if (failed.length) {
        (failed[0] === 'service' ? form.querySelector('input[name="service"]') : f[failed[0]]).focus();
        if (!reduced()) form.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 260 });
        return;
      }
      success.hidden = false; // Preview only: nothing is sent.
      if (!reduced()) {
        success.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EASE });
        $('[data-success-mark]', success).animate([{ transform: 'scale(0) rotate(-12deg)' }, { transform: 'scale(1.15) rotate(0)' }, { transform: 'scale(1)' }], { duration: 520, delay: 150, easing: EASE, fill: 'backwards' });
      }
      $('[data-success-reset]', success).focus();
    });

    $('[data-success-reset]', success).addEventListener('click', () => {
      form.reset();
      delete form.dataset.tried;
      Object.keys(checks).forEach((k) => showErr(k, false));
      success.hidden = true;
      updateSteps();
      f.name.focus();
    });

    // Quick-book → prefill
    if (qb) {
      qb.addEventListener('submit', (e) => {
        e.preventDefault();
        const svc = qb.querySelector('input[name="qb-service"]:checked')?.value;
        const radio = form.querySelector(`input[name="service"][value="${svc}"]`);
        if (radio) radio.checked = true;
        if (qb.elements['qb-date'].value) f.date.value = qb.elements['qb-date'].value;
        updateSteps();
        $('#book').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
        setTimeout(() => f.name.focus({ preventScroll: true }), reduced() ? 0 : 700);
      });
    }
    updateSteps();
  }
})();
