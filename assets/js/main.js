/* Emergency Dentist Birmingham AL - site behaviour (no dependencies) */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Current page in the nav ---------- */
  const page = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
  $$("[data-nav]").forEach((a) => {
    if (a.dataset.nav === page) a.setAttribute("aria-current", "page");
  });

  /* ---------- Footer year ---------- */
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- Header: solid after scrolling, hides on scroll down ---------- */
  const header = $("#site-header");
  if (header) {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      header.classList.toggle("is-scrolled", y > 60);
      const menuOpen = $("#mobile-menu")?.classList.contains("is-open");
      header.classList.toggle("is-hidden", !menuOpen && y > 400 && y > lastY);
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Full-screen mobile menu ---------- */
  const menu = $("#mobile-menu");
  const openBtn = $("[data-menu-open]");
  if (menu && openBtn) {
    const closeBtns = $$("[data-menu-close]", menu);
    const setOpen = (open) => {
      menu.classList.toggle("is-open", open);
      menu.setAttribute("aria-hidden", String(!open));
      openBtn.setAttribute("aria-expanded", String(open));
      document.documentElement.classList.toggle("overflow-hidden", open);
      $$(".menu-item", menu).forEach((el, i) => (el.style.transitionDelay = open ? `${150 + i * 60}ms` : "0ms"));
      if (open) setTimeout(() => closeBtns[0]?.focus(), 50);
      else openBtn.focus();
    };
    openBtn.addEventListener("click", () => setOpen(true));
    closeBtns.forEach((b) => b.addEventListener("click", () => setOpen(false)));
    $$("a", menu).forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.classList.contains("is-open")) setOpen(false);
    });
  }

  /* ---------- Split hero heading into words ---------- */
  $$("[data-split]").forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", el.textContent.trim());
    el.innerHTML = words
      .map((w, i) => `<span class="split-word" aria-hidden="true"><span style="transition-delay:${200 + i * 70}ms">${w}</span></span>`)
      .join(" ");
  });
  requestAnimationFrame(() => setTimeout(() => document.body.classList.add("is-ready"), 60));

  /* ---------- Scroll reveals ---------- */
  const revealEls = $$("[data-reveal], .img-reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = Number(el.dataset.delay || 0);
          setTimeout(() => el.classList.add("is-in"), delay);
          io.unobserve(el);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------- Hero image slider with timeline bar ---------- */
  $$("[data-hero-slider]").forEach((slider) => {
    const slides = $$(".hero-slide", slider);
    const bar = $("[data-hero-timeline]", slider.closest("section") || document);
    const dots = $$("[data-hero-dot]", slider.closest("section") || document);
    const time = Number(slider.dataset.interval || 6000);
    if (slides.length < 2) return;
    let i = 0;
    let timer;
    const show = (n) => {
      slides[i].classList.remove("is-active");
      dots[i]?.setAttribute("aria-current", "false");
      i = (n + slides.length) % slides.length;
      slides[i].classList.add("is-active");
      dots[i]?.setAttribute("aria-current", "true");
      if (bar) {
        bar.style.animation = "none";
        void bar.offsetWidth; // restart animation
        bar.style.animation = `timeline ${time}ms linear forwards`;
      }
    };
    const play = () => {
      clearInterval(timer);
      if (!reduceMotion) timer = setInterval(() => show(i + 1), time);
    };
    dots.forEach((d, n) => d.addEventListener("click", () => { show(n); play(); }));
    show(0);
    play();
    document.addEventListener("visibilitychange", () => (document.hidden ? clearInterval(timer) : play()));
  });

  /* ---------- Subtle parallax on hero background ---------- */
  const parallax = $$("[data-parallax]");
  if (parallax.length && !reduceMotion) {
    const run = () => {
      const y = window.scrollY;
      parallax.forEach((el) => {
        const speed = Number(el.dataset.parallax || 0.2);
        el.style.transform = `translate3d(0, ${y * speed}px, 0)`;
      });
    };
    window.addEventListener("scroll", () => requestAnimationFrame(run), { passive: true });
  }

  /* ---------- Count-up numbers ---------- */
  const counters = $$("[data-count]");
  const countUp = (el) => {
    const end = Number(el.dataset.count);
    if (reduceMotion) { el.textContent = end; return; }
    const dur = 1600;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => cio.observe(c));
  } else counters.forEach((c) => (c.textContent = c.dataset.count));

  /* ---------- FAQ accordion ---------- */
  $$(".faq-item").forEach((item) => {
    const btn = $("button", item);
    btn?.addEventListener("click", () => {
      const open = !item.classList.contains("is-open");
      $$(".faq-item.is-open", item.parentElement).forEach((o) => {
        o.classList.remove("is-open");
        $("button", o).setAttribute("aria-expanded", "false");
      });
      item.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  /* ---------- Date fields: no past dates ---------- */
  $$("[data-min-today]").forEach((el) => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    el.min = d.toISOString().slice(0, 10);
  });

  /* ---------- Contact + appointment forms: open the visitor's email app ---------- */
  $$("[data-mail-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const d = new FormData(form);
      const name = d.get("name") || d.get("Name") || "website visitor";
      let subject, body;
      if (form.dataset.subject) {
        // Generic: list every filled field as "Label: value"
        subject = `${form.dataset.subject} - ${name}`;
        body = [...d.entries()].filter(([, v]) => String(v).trim()).map(([k, v]) => `${k}: ${v}`).join("\n");
      } else {
        subject = `Dental enquiry from ${name}`;
        body = [
          `Name: ${d.get("name")}`,
          `Phone: ${d.get("phone")}`,
          `Email: ${d.get("email") || "-"}`,
          `Problem: ${d.get("problem")}`,
          "",
          d.get("message") || "",
        ].join("\n");
      }
      window.location.href = `mailto:${form.dataset.mailForm}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const note = $("[data-form-note]", form);
      if (note) note.hidden = false;
    });
  });
})();
