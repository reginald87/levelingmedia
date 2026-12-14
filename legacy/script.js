document.addEventListener("DOMContentLoaded", () => {
  const intro = document.getElementById("intro");
  const skipIntro = document.getElementById("skipIntro");
  const menuToggle = document.getElementById("menuToggle");
  const nav = document.getElementById("nav");
  const yearEl = document.getElementById("year");

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  if (intro) {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dismissed = false;
    const hideIntro = () => {
      if (dismissed) return;
      dismissed = true;
      intro.classList.add("hidden");
      intro.setAttribute("aria-hidden", "true");
    };
    const timer = window.setTimeout(hideIntro, prefersReducedMotion ? 400 : 4800);
    if (skipIntro) skipIntro.addEventListener("click", () => {
      window.clearTimeout(timer);
      hideIntro();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !dismissed) {
        window.clearTimeout(timer);
        hideIntro();
      }
    });
  }

  if (menuToggle && nav) {
    const closeNav = () => {
      nav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
    };
    menuToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });
    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeNav));
    window.addEventListener("resize", () => {
      if (window.innerWidth > 650) closeNav();
    });
  }
});
