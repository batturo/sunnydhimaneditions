// Paste your Formspree form URL here (for example "https://formspree.io/f/abcdwxyz").
// Until it is set, the enquiry form opens the visitor's email app instead.
const FORM_ENDPOINT = "";
const EMAIL = "info@lunaticstudio.ca";

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  document.documentElement.classList.add("js");

  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Full-screen menu ---------- */
  const menu = $("#menu");
  const menuBtn = $(".menu-btn");
  const preview = $(".menu-preview img");
  let lastFocus = null;
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle("open", open);
    menu.setAttribute("aria-hidden", String(!open));
    if (menuBtn) menuBtn.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("locked", open);
    if (open) {
      lastFocus = document.activeElement;
      setTimeout(() => { const a = $(".menu-links a", menu); if (a) a.focus({ preventScroll: true }); }, 250);
    } else if (lastFocus) {
      lastFocus.focus({ preventScroll: true });
    }
  }
  if (menuBtn) menuBtn.addEventListener("click", () => setMenu(true));
  const menuClose = $(".menu-close");
  if (menuClose) menuClose.addEventListener("click", () => setMenu(false));
  $$(".menu-links a").forEach((a) => {
    a.addEventListener("mouseenter", () => {
      if (!preview || !a.dataset.img || preview.getAttribute("src") === a.dataset.img) return;
      preview.style.opacity = "0";
      setTimeout(() => {
        preview.onload = () => { preview.style.opacity = "1"; };
        preview.src = a.dataset.img;
      }, 180);
    });
    a.addEventListener("click", () => setMenu(false));
  });
  if (menu) {
    menu.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const f = $$("a, button", menu);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---------- Scroll-driven effects (read everything, then write) ---------- */
  const effects = [];
  const layouts = [];
  let ticking = false;
  function requestTick() {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }
  function frame() {
    ticking = false;
    const vh = innerHeight;
    for (const e of effects) e.read(vh);
    for (const e of effects) e.write(vh);
  }

  // Header turns solid after the hero; mobile enquiry bar appears.
  const header = $(".site-header");
  const firstSplit = $(".split");
  const mobileCta = $(".mobile-cta");
  const hs = { solid: false, past: false };
  effects.push({
    read(vh) {
      const end = firstSplit ? firstSplit.getBoundingClientRect().bottom : 0;
      hs.solid = end < 90;
      hs.past = end < vh * 0.4;
    },
    write() {
      if (header) header.classList.toggle("solid", hs.solid);
      if (mobileCta) mobileCta.classList.toggle("show", hs.past);
    },
  });

  // Split hero: two columns roll in opposite directions like folding 3D panels.
  $$(".split:not(.static)").forEach((sec) => {
    if (reduce) return;
    const stage = $(".split-stage", sec);
    const cols = $$(".split-col", sec).map((col) => ({
      track: $(".split-track", col),
      tiles: $$(".split-tile", col),
      down: col.classList.contains("b"),
    }));
    const w1 = $(".w1", sec), w2 = $(".w2", sec), cue = $(".scroll-cue", sec);
    const st = { p: 0, H: 1, W: 1, vis: true };
    effects.push({
      read(vh) {
        const r = sec.getBoundingClientRect();
        st.H = stage.clientHeight;
        st.W = stage.clientWidth;
        const total = r.height - st.H;
        st.p = total > 0 ? clamp(-r.top / total, 0, 1) : 0;
        st.vis = r.bottom > -50 && r.top < vh + 50;
      },
      write() {
        if (!st.vis) return;
        const { p, H, W } = st;
        for (const c of cols) {
          const span = (c.tiles.length - 1) * H;
          const y = c.down ? -(1 - p) * span : -p * span;
          c.track.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
          c.tiles.forEach((t, i) => {
            const o = (i * H + y) / H; // 0 = filling the column, -1/1 = fully off
            if (o <= -1 || o >= 1) return;
            t.style.transformOrigin = o < 0 ? "50% 100%" : "50% 0%";
            t.style.transform = Math.abs(o) < 0.002 ? "none" : `rotateX(${(-o * 32).toFixed(2)}deg)`;
            t.style.setProperty("--s", Math.abs(o).toFixed(3));
          });
        }
        const q = easeOut(clamp(p / 0.6, 0, 1));
        const off = (1 - q) * W * 0.2;
        if (w1) w1.style.transform = `translate3d(${(-off).toFixed(1)}px,0,${(q * 50).toFixed(1)}px)`;
        if (w2) w2.style.transform = `translate3d(${off.toFixed(1)}px,0,${(q * 90).toFixed(1)}px)`;
        if (cue) cue.style.opacity = String(1 - clamp(p * 6, 0, 1));
      },
    });
    if (fine) {
      const depth = $(".title-depth", sec);
      stage.addEventListener("pointermove", (e) => {
        const mx = e.clientX / innerWidth - 0.5, my = e.clientY / innerHeight - 0.5;
        depth.style.transform = `rotateY(${(mx * 10).toFixed(2)}deg) rotateX(${(-my * 8).toFixed(2)}deg)`;
      });
      stage.addEventListener("pointerleave", () => { depth.style.transform = ""; });
    }
  });

  // 3D photo ring that turns as you scroll.
  $$("[data-ring]").forEach((sec) => {
    if (reduce) return;
    const scene = $(".ring-scene", sec), ring = $(".ring", sec), core = $(".ring-core", sec);
    const cards = $$(".ring-card", sec);
    const n = cards.length, step = 360 / n;
    let radius = 400;
    const st = { p: 0, vis: false };
    const layout = () => {
      const cw = scene.clientWidth;
      radius = Math.round((cw / 2 / Math.tan(Math.PI / n)) * 1.5);
      cards.forEach((c, i) => { c.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`; });
      if (core) core.style.transform = `translateZ(${-radius}px)`;
    };
    layout();
    layouts.push(layout);
    effects.push({
      read(vh) {
        const r = sec.getBoundingClientRect();
        const total = r.height - vh;
        st.p = total > 0 ? clamp(-r.top / total, 0, 1) : 0;
        st.vis = r.bottom > 0 && r.top < vh;
      },
      write() {
        if (!st.vis) return;
        const rot = 18 - st.p * 300;
        ring.style.transform = `translateZ(${-radius}px) rotateX(-7deg) rotateY(${rot.toFixed(2)}deg)`;
        cards.forEach((c, i) => {
          const a = ((i * step + rot) * Math.PI) / 180;
          c.style.opacity = (0.3 + 0.7 * (Math.cos(a) + 1) / 2).toFixed(3);
        });
      },
    });
  });

  // Book-fold call to action: two photographs open like the pages of an album.
  $$("[data-fold]").forEach((sec) => {
    if (reduce) return;
    const l = $(".leaf.l", sec), r = $(".leaf.r", sec);
    const st = { a: 40, vis: false };
    effects.push({
      read(vh) {
        const rc = sec.getBoundingClientRect();
        const d = (rc.top + rc.height / 2 - vh / 2) / vh;
        st.a = 5 + clamp(d, 0, 1) * 42;
        st.vis = rc.bottom > 0 && rc.top < vh;
      },
      write() {
        if (!st.vis) return;
        l.style.transform = `rotateY(${st.a.toFixed(2)}deg)`;
        r.style.transform = `rotateY(${(-st.a).toFixed(2)}deg)`;
      },
    });
  });

  // Depth parallax: layers move at their own speed.
  $$("[data-depth]").forEach((el) => {
    if (reduce) return;
    const k = parseFloat(el.dataset.depth) || 0.1;
    const ref = el.parentElement;
    const st = { y: 0, vis: false };
    effects.push({
      read(vh) {
        const r = ref.getBoundingClientRect();
        st.vis = r.bottom > -300 && r.top < vh + 300;
        st.y = (r.top + r.height / 2 - vh / 2) * k;
      },
      write() {
        if (st.vis) el.style.transform = `translate3d(0,${st.y.toFixed(1)}px,0)`;
      },
    });
  });

  addEventListener("scroll", requestTick, { passive: true });
  addEventListener("resize", () => { layouts.forEach((f) => f()); requestTick(); });
  addEventListener("load", () => { layouts.forEach((f) => f()); requestTick(); });
  requestTick();

  /* ---------- Reveal from depth ---------- */
  const revealEls = $$("[data-reveal]");
  if (reduce || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------- Tilt with glare ---------- */
  if (fine && !reduce) {
    $$("[data-tilt]").forEach((el) => {
      const max = parseFloat(el.dataset.tilt) || 8;
      let raf = 0, rect = null;
      const g = document.createElement("span");
      g.className = "glare";
      el.appendChild(g);
      el.addEventListener("pointerenter", () => { rect = el.getBoundingClientRect(); });
      el.addEventListener("pointermove", (e) => {
        if (!rect) rect = el.getBoundingClientRect();
        const x = clamp((e.clientX - rect.left) / rect.width, 0, 1);
        const y = clamp((e.clientY - rect.top) / rect.height, 0, 1);
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          el.classList.add("is-moving");
          el.style.transform = `perspective(1000px) rotateX(${((0.5 - y) * max).toFixed(2)}deg) rotateY(${((x - 0.5) * max * 1.2).toFixed(2)}deg) scale3d(1.02,1.02,1)`;
          el.style.setProperty("--gx", (x * 100).toFixed(1) + "%");
          el.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
        });
      });
      el.addEventListener("pointerleave", () => {
        cancelAnimationFrame(raf);
        rect = null;
        el.classList.remove("is-moving");
        el.style.transform = "";
      });
    });
    addEventListener("scroll", () => { $$(".tilt.is-moving").forEach((el) => el.dispatchEvent(new Event("pointerleave"))); }, { passive: true });
  }

  /* ---------- Offerings: floating 3D photo follows the cursor ---------- */
  const offers = $(".offers");
  if (offers && fine && !reduce) {
    const fl = $(".offer-float", offers);
    const links = $$(".offer-list a", offers);
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0, primed = false;
    const loop = () => {
      const px = x;
      x = lerp(x, tx, 0.14);
      y = lerp(y, ty, 0.14);
      const vx = x - px;
      const w = fl.offsetWidth, h = fl.offsetHeight;
      const ox = tx > innerWidth * 0.62 ? -w - 36 : 36;
      fl.style.transform = `translate3d(${(x + ox).toFixed(1)}px,${(y - h * 0.6).toFixed(1)}px,0) perspective(700px) rotateY(${clamp(vx * 1.4, -28, 28).toFixed(2)}deg) rotate(${clamp(vx * 0.35, -9, 9).toFixed(2)}deg)`;
      raf = Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3 ? requestAnimationFrame(loop) : 0;
    };
    offers.addEventListener("pointerenter", (e) => {
      if (!primed) { primed = true; links.forEach((a) => { new Image().src = a.dataset.img; }); }
      x = tx = e.clientX; y = ty = e.clientY;
    });
    offers.addEventListener("pointermove", (e) => {
      tx = e.clientX; ty = e.clientY;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    links.forEach((a) => {
      a.addEventListener("pointerenter", () => {
        if (fl.getAttribute("src") !== a.dataset.img) fl.src = a.dataset.img;
        fl.classList.add("on");
        if (!raf) raf = requestAnimationFrame(loop);
      });
      a.addEventListener("pointerleave", () => fl.classList.remove("on"));
    });
  }

  /* ---------- Counting numbers ---------- */
  const counters = $$("[data-count]");
  if (counters.length && !reduce && "IntersectionObserver" in window) {
    const run = (el) => {
      const to = parseFloat(el.dataset.count), suf = el.dataset.suffix || "";
      const t0 = performance.now(), dur = 1800;
      const step = (now) => {
        const t = clamp((now - t0) / dur, 0, 1);
        el.textContent = Math.round(to * easeOut(t)) + suf;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io2 = new IntersectionObserver((es) => {
      es.forEach((en) => { if (en.isIntersecting) { run(en.target); io2.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach((el) => { el.textContent = "0" + (el.dataset.suffix || ""); io2.observe(el); });
  }

  /* ---------- Portfolio tabs follow the section in view ---------- */
  const tabs = $$(".tabs a");
  if (tabs.length && "IntersectionObserver" in window) {
    const io3 = new IntersectionObserver((es) => {
      es.forEach((en) => {
        if (en.isIntersecting) tabs.forEach((t) => t.classList.toggle("active", t.getAttribute("href") === "#" + en.target.id));
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    $$(".gallery-block").forEach((b) => io3.observe(b));
  }

  /* ---------- Lightbox ---------- */
  const lb = $("#lightbox");
  const lbImg = lb ? $("img", lb) : null;
  const lbCount = lb ? $(".lb-count", lb) : null;
  let group = [], idx = 0, token = 0;
  function show(i) {
    idx = (i + group.length) % group.length;
    const el = group[idx];
    const inner = el.tagName === "IMG" ? el : $("img", el);
    const src = el.dataset.full || (inner && (inner.currentSrc || inner.src));
    const mine = ++token;
    lbImg.classList.remove("ready");
    const im = new Image();
    im.onload = () => {
      if (mine !== token) return;
      lbImg.src = src;
      lbImg.alt = inner ? inner.alt : "";
      requestAnimationFrame(() => requestAnimationFrame(() => lbImg.classList.add("ready")));
    };
    im.src = src;
    if (lbCount) lbCount.textContent = group.length > 1 ? `${idx + 1} / ${group.length}` : "";
  }
  function openLightbox(el) {
    const g = el.dataset.lightbox;
    group = g ? $$(`[data-lightbox="${g}"]`) : [el];
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
    document.body.classList.add("locked");
    show(Math.max(0, group.indexOf(el)));
    $(".lb-close", lb).focus({ preventScroll: true });
  }
  function closeLightbox() {
    if (!lb || !lb.classList.contains("open")) return;
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    document.body.classList.remove("locked");
    lbImg.classList.remove("ready");
  }
  if (lb) {
    document.addEventListener("click", (e) => {
      const t = e.target.closest("[data-lightbox]");
      if (t) { e.preventDefault(); openLightbox(t); }
    });
    lb.addEventListener("click", (e) => { if (e.target === lb || e.target === lbImg) closeLightbox(); });
    $(".lb-close", lb).addEventListener("click", closeLightbox);
    $(".lb-prev", lb).addEventListener("click", (e) => { e.stopPropagation(); show(idx - 1); });
    $(".lb-next", lb).addEventListener("click", (e) => { e.stopPropagation(); show(idx + 1); });
    let sx = null;
    lb.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", (e) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }
  document.addEventListener("keydown", (e) => {
    if (lb && lb.classList.contains("open")) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
      return;
    }
    if (e.key === "Escape" && menu && menu.classList.contains("open")) setMenu(false);
  });

  /* ---------- Enquiry form ---------- */
  const form = $("#enquiry-form");
  if (form) {
    const params = new URLSearchParams(location.search);
    const preset = params.get("date");
    if (preset && /^\d{4}-\d{2}-\d{2}$/.test(preset)) form.wedding_date.value = preset;

    const status = $("#form-status");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.email.value || !form.email.checkValidity()) {
        status.textContent = "Please add a valid email so Sunny can reply.";
        form.email.focus();
        return;
      }
      const data = new FormData(form);
      const subject = `Wedding enquiry: ${data.get("wedding_date") || "date to confirm"}${data.get("venue") ? ", " + data.get("venue") : ""}`;

      if (!FORM_ENDPOINT) {
        const lines = [];
        for (const [k, v] of data.entries()) if (v && k !== "_gotcha") lines.push(`${k.replace("_", " ")}: ${v}`);
        location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
        return;
      }

      data.append("_subject", subject);
      status.textContent = "Sending...";
      try {
        const res = await fetch(FORM_ENDPOINT, { method: "POST", body: data, headers: { Accept: "application/json" } });
        if (!res.ok) throw new Error();
        form.reset();
        status.textContent = "Thank you. Sunny will reply personally within 48 hours.";
      } catch {
        status.textContent = `Something went wrong. Please email ${EMAIL} directly.`;
      }
    });
  }
})();
