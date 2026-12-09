// Depth layer: 3D motion on top of script.js. Load after script.js.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // One scroll loop for every scroll-driven effect
  const jobs = [];
  let ticking = false;
  const run = () => { ticking = false; const vh = innerHeight; jobs.forEach((j) => j(vh)); };
  const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);

  /* ---------- Pinned photo streams fold through the centre ---------- */
  $$(".pin-scroll").forEach((sec) => {
    const imgs = $$(".pin-col img", sec);
    jobs.push((vh) => {
      const r = sec.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      imgs.forEach((img) => {
        const b = img.getBoundingClientRect();
        const d = clamp((b.top + b.height / 2 - vh / 2) / vh, -1.2, 1.2); // -1 above .. 1 below
        const side = img.parentElement.classList.contains("a") ? 1 : -1;
        img.style.transform =
          `perspective(1200px) rotateY(${(side * 7).toFixed(1)}deg) rotateX(${(-d * 24).toFixed(2)}deg) ` +
          `translateZ(${(-Math.abs(d) * 90).toFixed(1)}px)`;
        img.style.filter = `brightness(${(1 - Math.min(Math.abs(d), 1) * 0.35).toFixed(3)})`;
      });
    });
    if (fine) {
      const h2 = sec.querySelector(".pin-title h2"), stage = sec.querySelector(".pin-stage");
      if (h2 && stage) {
        stage.addEventListener("pointermove", (e) => {
          const b = stage.getBoundingClientRect();
          const mx = (e.clientX - b.left) / b.width - 0.5, my = (e.clientY - b.top) / b.height - 0.5;
          h2.style.transform = `rotateY(${(mx * 12).toFixed(2)}deg) rotateX(${(-my * 9).toFixed(2)}deg) translateZ(30px)`;
        });
        stage.addEventListener("pointerleave", () => { h2.style.transform = ""; });
      }
    }
  });

  /* ---------- Ring gallery turns as you scroll ---------- */
  $$("[data-ring]").forEach((sec) => {
    const scene = sec.querySelector(".ring-scene"), ring = sec.querySelector(".ring");
    const cards = $$(".ring-card", sec);
    if (!scene || !ring || !cards.length) return;
    const n = cards.length, step = 360 / n;
    let radius = 0;
    const layout = () => {
      const w = scene.offsetWidth;
      radius = Math.round((w / 2) / Math.tan(Math.PI / n) * 1.12);
      cards.forEach((c, i) => { c.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`; });
    };
    layout();
    addEventListener("resize", layout);
    jobs.push((vh) => {
      const r = sec.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = clamp(-r.top / Math.max(1, sec.offsetHeight - vh), 0, 1);
      const rot = -p * 360 * 0.85;
      ring.style.transform = `translateZ(${-radius}px) rotateX(-6deg) rotateY(${rot.toFixed(2)}deg)`;
      cards.forEach((c, i) => {
        const a = (((i * step + rot) % 360) + 540) % 360 - 180; // -180..180, 0 = facing you
        c.style.setProperty("--shade", (Math.abs(a) / 180 * 0.7).toFixed(3));
      });
    });
    // Open the site's lightbox
    const box = document.getElementById("lightbox");
    cards.forEach((c) => c.addEventListener("click", () => {
      if (!box) return;
      const img = c.querySelector("img"), big = box.querySelector("img");
      big.src = img.dataset.full || img.src; big.alt = img.alt;
      box.classList.add("open");
    }));
  });

  /* ---------- Book-fold call to action ---------- */
  $$(".cta-band").forEach((band) => {
    const src = band.querySelector(":scope > img");
    if (!src) return;
    const url = src.currentSrc || src.getAttribute("src");
    const leaves = document.createElement("div");
    leaves.className = "d-leaves";
    leaves.setAttribute("aria-hidden", "true");
    leaves.innerHTML = '<div class="d-leaf l"></div><div class="d-leaf r"></div>';
    $$(".d-leaf", leaves).forEach((l) => { l.style.backgroundImage = `url("${url}")`; });
    src.insertAdjacentElement("afterend", leaves);
    band.classList.add("d-fold");
    const [l, rt] = $$(".d-leaf", leaves);
    jobs.push((vh) => {
      const r = band.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      // 0 while entering from below, 1 once its centre reaches the middle of the screen
      const p = clamp((vh - r.top) / (vh * 0.75), 0, 1);
      const ang = (1 - p) * 78;
      l.style.transform = `rotateY(${(-ang).toFixed(2)}deg)`;
      rt.style.transform = `rotateY(${ang.toFixed(2)}deg)`;
      const s = ((1 - p) * 0.6).toFixed(3);
      l.style.setProperty("--shade", s); rt.style.setProperty("--shade", s);
    });
  });

  /* ---------- Tilt with glare (mouse and trackpad only) ---------- */
  if (fine) {
    const targets = [
      [".trio figure", 9], [".collage", 6], [".tier", 4], [".card", 6],
      [".mosaic figure", 7],
    ];
    targets.forEach(([sel, max]) => $$(sel).forEach((el) => {
      el.classList.add("d-tilt");
      const glare = document.createElement("span");
      glare.className = "d-glare";
      el.appendChild(glare);
      el.addEventListener("pointermove", (e) => {
        const b = el.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
        el.classList.add("d-moving");
        el.style.transform = `perspective(900px) rotateX(${((0.5 - y) * max).toFixed(2)}deg) rotateY(${((x - 0.5) * max).toFixed(2)}deg)`;
        el.style.setProperty("--gx", (x * 100).toFixed(1) + "%");
        el.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
      });
      el.addEventListener("pointerleave", () => { el.classList.remove("d-moving"); el.style.transform = ""; });
    }));

    // Hero statement leans toward the pointer
    const hero = document.querySelector(".hero"), h1 = hero && hero.querySelector("h1");
    if (hero && h1) {
      hero.addEventListener("pointermove", (e) => {
        if (!document.body.classList.contains("hero-in")) return;
        const mx = e.clientX / innerWidth - 0.5, my = e.clientY / innerHeight - 0.5;
        h1.style.transform = `rotateY(${(mx * 8).toFixed(2)}deg) rotateX(${(-my * 6).toFixed(2)}deg)`;
      });
      hero.addEventListener("pointerleave", () => { h1.style.transform = ""; });
    }
  }

  run();
})();
