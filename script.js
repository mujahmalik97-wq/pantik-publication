
// =================================
// PANTIK — INTERACTIVE EXPERIENCE
// =================================

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

// EFEK PERSPEKTIF PADA HERO
const hero = document.querySelector(".hero");
const scene = document.querySelector(".hero-scene");

if (hero && scene && !reducedMotion) {
  hero.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;

    const rect = hero.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    const rotateX = (0.5 - y) * 18;
    const rotateY = (x - 0.5) * 22;

    scene.style.setProperty("--scene-x", `${rotateX}deg`);
    scene.style.setProperty("--scene-y", `${rotateY}deg`);
  });

  hero.addEventListener("pointerleave", () => {
    scene.style.setProperty("--scene-x", "0deg");
    scene.style.setProperty("--scene-y", "0deg");
  });
}

// EFEK 3D PADA KARTU KATEGORI
if (!reducedMotion) {
  document.querySelectorAll(".category").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;

      const rect = card.getBoundingClientRect();

      if (!rect.width || !rect.height) return;

      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;

      const rotateY = (x - 0.5) * 12;
      const rotateX = (0.5 - y) * 12;

      card.style.transform =
        `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}

// ANIMASI SAAT BAGIAN HALAMAN MASUK KE LAYAR
const revealItems = document.querySelectorAll(
  ".intro, .works, .archive, .contribute"
);

if ("IntersectionObserver" in window && !reducedMotion) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12
  });

  revealItems.forEach((item) => {
    item.classList.add("reveal");
    observer.observe(item);
  });
} else {
  revealItems.forEach((item) => {
    item.classList.add("visible");
  });
}

console.log("PANTIK — Ruang interaktif berhasil dimuat.");
