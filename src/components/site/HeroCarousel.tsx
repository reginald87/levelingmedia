"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { Project, Section } from "@prisma/client";

const AUTOPLAY_MS = 7000;
const SWIPE_THRESHOLD = 48;

type HeroCarouselProps = {
  section: Section;
  projects: Project[];
};

type Slide = {
  id: string;
  kind: "studio" | "project";
  navLabel: string;
  kicker: string;
  eyebrow: string;
  title: string;
  titleHtml: string;
  body: string;
  bodyHtml: string;
  note: string;
  meta: string[];
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  imageUrl: string;
  artLetter: string;
  theme: string;
  accent: string;
};

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function firstImage(value: string) {
  const line = value
    .split(/\r?\n/)
    .map((item) => item.trim())
    .find(Boolean);
  if (!line) return "";
  return line.split("|")[0].trim();
}

function stripActions(html: string) {
  return html
    .replace(/<div class="hero-actions">[\s\S]*?<\/div>/gi, "")
    .trim();
}

export function HeroCarousel({
  section,
  projects,
}: HeroCarouselProps) {
  const slides = useMemo<Slide[]>(() => {
    const studio: Slide = {
      id: "studio",
      kind: "studio",
      navLabel: "Studio",
      kicker: section.kicker || "LEVELING MEDIA",
      eyebrow: section.eyebrow,
      title: "Studio",
      titleHtml: section.heading || "LEVELING MEDIA",
      body: "",
      bodyHtml: stripActions(section.body),
      note: section.note,
      meta: [],
      primaryLabel: section.ctaLabel || "Discover the studio",
      primaryHref: section.ctaHref || "/studio",
      secondaryLabel: "Explore productions",
      secondaryHref: "/productions",
      imageUrl: "",
      artLetter: "",
      theme: "studio",
      accent: "#c9a15e",
    };

    const projectSlides: Slide[] = projects.map((project) => ({
      id: project.id,
      kind: "project",
      navLabel: project.title,
      kicker: project.code || "LEVELING MEDIA",
      eyebrow: project.type,
      title: project.title,
      titleHtml: project.title,
      body:
        project.logline ||
        project.tagline ||
        project.detail ||
        "A LEVELING MEDIA production.",
      bodyHtml: "",
      note: [project.code, project.status].filter(Boolean).join(" \u00b7 "),
      meta: Array.from(
        new Set([project.status, project.releaseWindow].filter(Boolean)),
      ),
      primaryLabel: "View project",
      primaryHref: `/productions/${project.slug}`,
      secondaryLabel: "All productions",
      secondaryHref: "/productions",
      imageUrl: project.heroImageUrl || firstImage(project.gallery),
      artLetter: project.artLetter || project.title.charAt(0),
      theme: ["trance", "dome", "fallax"].includes(project.theme)
        ? project.theme
        : "default",
      accent: project.accent || "#c9a15e",
    }));

    return [studio, ...projectSlides];
  }, [section, projects]);

  const total = slides.length;
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);

  const current = total > 0 ? Math.min(index, total - 1) : 0;
  const active = slides[current];

  const goTo = useCallback(
    (next: number) => {
      if (total < 1) return;
      setIndex(((next % total) + total) % total);
    },
    [total],
  );

  const next = useCallback(() => goTo(current + 1), [goTo, current]);
  const prev = useCallback(() => goTo(current - 1), [goTo, current]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduce(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const onVisibility = () => setHidden(document.visibilityState === "hidden");
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    const intro = document.getElementById("intro");
    if (!intro || intro.classList.contains("hidden")) {
      setIntroDone(true);
      return;
    }

    const observer = new MutationObserver(() => {
      if (intro.classList.contains("hidden")) {
        setIntroDone(true);
        observer.disconnect();
      }
    });
    observer.observe(intro, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (index >= total) setIndex(0);
  }, [index, total]);

  const paused = hovered || focused || hidden || userPaused || reduce || !introDone;

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      next();
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      prev();
    } else if (event.key === "Home") {
      event.preventDefault();
      goTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      goTo(total - 1);
    }
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointerStart.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) < Math.abs(dy)) return;

    if (dx < 0) next();
    else prev();
  };

  return (
    <section
      className="carousel"
      id="home"
      aria-roledescription="carousel"
      aria-label="LEVELING MEDIA featured slate"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFocused(false);
        }
      }}
    >
      <p className="carousel-sr" aria-live="polite">
        Slide {current + 1} of {total}: {active.navLabel}
      </p>

      <div className="carousel-stage">
        {slides.map((slide, slideIndex) => {
          const isActive = slideIndex === current;
          return (
            <article
              key={slide.id}
              className={`carousel-slide carousel-${slide.kind} carousel-theme-${slide.theme}${isActive ? " is-active" : ""}`}
              style={
                slide.accent
                  ? ({ "--slide-accent": slide.accent } as CSSProperties)
                  : undefined
              }
              aria-hidden={!isActive}
              aria-roledescription="slide"
              aria-label={`${slideIndex + 1} of ${total}`}
            >
              <div
                className="carousel-bg"
                style={
                  slide.imageUrl
                    ? {
                        backgroundImage: `url("${slide.imageUrl.replace(/"/g, '\\"')}")`,
                      }
                    : undefined
                }
              />
              <div className="carousel-veil" />
              <div className="carousel-pattern" />

              {slide.kind !== "studio" ? (
                <span className="carousel-art" aria-hidden="true">
                  {slide.artLetter}
                </span>
              ) : null}

              <div className="carousel-inner">
                <div className="carousel-copy">
                  <div className="carousel-topline">
                    <span>{slide.kicker}</span>
                    <span className="carousel-topline-rule" />
                    <span>
                      {pad(slideIndex + 1)} / {pad(total)}
                    </span>
                  </div>

                  {slide.eyebrow ? (
                    <p className="eyebrow">
                      <span className="eyebrow-line" /> {slide.eyebrow}
                    </p>
                  ) : null}

                  {slide.kind === "studio" ? (
                    <h1
                      className="carousel-title"
                      dangerouslySetInnerHTML={{ __html: slide.titleHtml }}
                    />
                  ) : (
                    <h1 className="carousel-title">{slide.title}</h1>
                  )}

                  {slide.kind === "studio" ? (
                    <div
                      className="carousel-body"
                      dangerouslySetInnerHTML={{ __html: slide.bodyHtml }}
                    />
                  ) : (
                    <p className="carousel-body">{slide.body}</p>
                  )}

                  {slide.meta.length > 0 ? (
                    <div className="carousel-meta">
                      {slide.meta.map((item) => (
                        <span key={item}>{item}</span>
                      ))}
                    </div>
                  ) : null}

                  <div className="carousel-actions">
                    <Link
                      className="button button-gold"
                      href={slide.primaryHref}
                    >
                      {slide.primaryLabel} <span>{"\u2197"}</span>
                    </Link>
                    <Link className="under-link" href={slide.secondaryHref}>
                      {slide.secondaryLabel} <span>{"\u2197"}</span>
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <nav className="carousel-rail" aria-label="Choose a slide">
        <span className="carousel-rail-title">THE SLATE</span>
        <div className="carousel-rail-list">
          {slides.map((slide, slideIndex) => {
            const isActive = slideIndex === current;
            return (
              <button
                key={slide.id}
                type="button"
                className={`carousel-rail-item${isActive ? " is-active" : ""}`}
                onClick={() => goTo(slideIndex)}
                aria-label={`Go to ${slide.navLabel}`}
                aria-current={isActive ? "true" : undefined}
              >
                <span className="carousel-rail-bar">
                  {isActive && total > 1 ? (
                    <span
                      key={`fill-${current}`}
                      className="carousel-rail-fill"
                      style={{
                        animationDuration: `${AUTOPLAY_MS}ms`,
                        animationPlayState: paused ? "paused" : "running",
                      }}
                      onAnimationEnd={() => goTo(current + 1)}
                    />
                  ) : null}
                </span>
                <span className="carousel-rail-num">
                  {pad(slideIndex + 1)}
                </span>
                <span className="carousel-rail-label">{slide.navLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <div className="carousel-foot">
        <div className="carousel-foot-left">
          {total > 1 && !reduce ? (
            <button
              type="button"
              className="carousel-pause"
              onClick={() => setUserPaused((value) => !value)}
              aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
            >
              <span
                className={`carousel-pause-icon${userPaused ? " is-play" : ""}`}
                aria-hidden="true"
              />
              {userPaused ? "Play" : "Pause"}
            </button>
          ) : null}
          <span className="carousel-note">{active.note}</span>
        </div>
        <div className="carousel-foot-right">
          <span className="carousel-hint">Swipe or use arrow keys</span>
          <span className="carousel-count">
            <b>{pad(current + 1)}</b> <i>/</i> {pad(total)}
          </span>
        </div>
      </div>
    </section>
  );
}
