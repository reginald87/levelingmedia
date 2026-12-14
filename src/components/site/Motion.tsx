"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function ScrollProgress() {
  return (
    <div className="scroll-progress" aria-hidden="true">
      <span id="lm-progress" />
    </div>
  );
}

export function GrainOverlay() {
  return <div className="grain-overlay" aria-hidden="true" />;
}

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="page-transition">
      {children}
    </div>
  );
}

export function BackToTop({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="back-top"
      onClick={() =>
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        })
      }
    >
      {label}
    </button>
  );
}

export function ReplayIntro({ label = "REPLAY INTRO" }: { label?: string }) {
  return (
    <button
      type="button"
      className="replay-intro"
      onClick={() => {
        document.cookie =
          "lm_intro_v3_seen=; path=/; max-age=0; samesite=lax";
        window.location.reload();
      }}
    >
      {label}
    </button>
  );
}

export function ScrollEffects() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const revealEls = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );

    if (reduce) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.14, rootMargin: "0px 0px -6% 0px" },
      );
      revealEls.forEach((el) => {
        if (!el.classList.contains("is-visible")) observer.observe(el);
      });
    }

    const parallaxEls = Array.from(
      document.querySelectorAll<HTMLElement>("[data-parallax]"),
    );
    const progress = document.getElementById("lm-progress");

    let frame = 0;
    const update = () => {
      frame = 0;
      const scrollY = window.scrollY;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (progress) {
        const ratio = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
        progress.style.transform = `scaleX(${ratio})`;
      }

      if (reduce) return;

      const viewport = window.innerHeight;
      parallaxEls.forEach((el) => {
        const speed = Number(el.dataset.parallax ?? "0.16") || 0.16;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -viewport || rect.top > viewport * 2) return;
        const center = rect.top + rect.height / 2 - viewport / 2;
        const shift = -center * speed;
        el.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0)`;
      });
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return null;
}
