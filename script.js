// Paste your Formspree form URL here (for example "https://formspree.io/f/abcdwxyz").
// Until it is set, the enquiry form opens the visitor's email app instead.
const FORM_ENDPOINT = "";
const EMAIL = "info@lunaticstudio.ca";

document.getElementById("year").textContent = new Date().getFullYear();

// Cinematic reveal on scroll
const revealEls = document.querySelectorAll("section .wrap, .gallery-block, .post, .cta-band .wrap");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.08 });
  revealEls.forEach((el) => { el.classList.add("reveal"); io.observe(el); });
}

// Mobile menu
const toggle = document.querySelector(".menu-toggle");
const nav = document.getElementById("nav");
if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
    toggle.textContent = open ? "Close" : "Menu";
  });
}

// Lightbox for portfolio images
const box = document.getElementById("lightbox");
document.querySelectorAll(".mosaic img").forEach((im) => {
  im.addEventListener("click", () => {
    box.querySelector("img").src = im.dataset.full || im.src;
    box.querySelector("img").alt = im.alt;
    box.classList.add("open");
  });
});
if (box) {
  box.addEventListener("click", () => box.classList.remove("open"));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") box.classList.remove("open"); });
}

// Enquiry form
const form = document.getElementById("enquiry-form");
if (form) {
  const params = new URLSearchParams(location.search);
  const preset = params.get("date");
  if (preset && /^\d{4}-\d{2}-\d{2}$/.test(preset)) form.wedding_date.value = preset;

  const status = document.getElementById("form-status");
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
