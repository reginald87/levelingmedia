"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { resolveBrandLogo } from "@/lib/brand";

type IntroProps = {
  name: string;
  accent: string;
  tagline: string;
  videoUrl?: string;
  autoDismissMs: number;
  initiallySeen?: boolean;
  logoUrl?: string;
  logoAlt?: string;
};

export function Intro({
  name,
  accent,
  tagline,
  videoUrl,
  autoDismissMs,
  logoUrl,
  logoAlt,
}: IntroProps) {
  const [hidden, setHidden] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(!videoUrl);
  const [videoFailed, setVideoFailed] = useState(false);
  const dismissed = useRef(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fallbackRef = useRef<number | null>(null);
  const resolvedLogoUrl = resolveBrandLogo(logoUrl);

  const hide = useCallback(() => {
    if (dismissed.current) return;
    dismissed.current = true;
    document.cookie = "lm_intro_v3_seen=1; path=/; samesite=lax; max-age=86400";
    videoRef.current?.pause();
    setHidden(true);
  }, []);

  const markReady = useCallback(() => {
    if (fallbackRef.current !== null) {
      window.clearTimeout(fallbackRef.current);
      fallbackRef.current = null;
    }
    setReady(true);
  }, []);

  useEffect(() => {
    setMounted(true);
    if (typeof document !== "undefined" && document.cookie.includes("lm_intro_v3_seen=1")) {
      setHidden(true);
      return;
    }
  }, []);

  useEffect(() => {
    if (!mounted || hidden) return;
    if (!videoUrl) {
      setReady(true);
      return;
    }
    fallbackRef.current = window.setTimeout(() => {
      fallbackRef.current = null;
      setVideoFailed(true);
      setReady(true);
    }, 8000);
    return () => {
      if (fallbackRef.current !== null) {
        window.clearTimeout(fallbackRef.current);
        fallbackRef.current = null;
      }
    };
  }, [videoUrl, mounted, hidden]);

  useEffect(() => {
    if (!mounted || hidden || !ready || !videoUrl || videoFailed) return;
    const video = videoRef.current;
    if (!video) return;
    const play = async () => {
      try {
        await video.play();
      } catch {
        // Autoplay may be blocked; keep overlay visible and allow manual enter.
      }
    };
    void play();
  }, [ready, videoUrl, videoFailed, mounted, hidden]);

  useEffect(() => {
    if (!mounted || hidden || !ready) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) {
      videoRef.current?.pause();
      const timer = window.setTimeout(hide, 700);
      return () => window.clearTimeout(timer);
    }

    const dismissMs = autoDismissMs > 0 ? autoDismissMs : 13000;

    if (!videoUrl || videoFailed) {
      const timer = window.setTimeout(hide, dismissMs);
      return () => window.clearTimeout(timer);
    }

    const timer = window.setTimeout(hide, dismissMs);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
        window.clearTimeout(timer);
        hide();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [ready, hide, mounted, hidden, videoUrl, videoFailed, autoDismissMs]);

  return (
    <div
      className={`intro${hidden ? " hidden" : ""}${ready ? " is-ready" : " is-loading"}`}
      id="intro"
      aria-label="LEVELING MEDIA studio ident"
      aria-hidden={hidden}
      onClick={() => {
        if (ready) hide();
      }}
    >
      {videoUrl && !videoFailed ? (
        <video
          ref={videoRef}
          className={`intro-video${ready ? " is-visible" : ""}`}
          src={videoUrl}
          autoPlay
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
          tabIndex={-1}
          onLoadedData={markReady}
          onCanPlay={markReady}
          onPlaying={markReady}
          onError={() => {
            setVideoFailed(true);
            markReady();
          }}
        />
      ) : null}
      {videoUrl && !videoFailed ? <div className="intro-veil" /> : null}
      <div className="intro-grain" />
      <div className="intro-center">
        <div className="intro-loader" aria-hidden={!ready ? "false" : "true"}>
          {resolvedLogoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="intro-loader-logo master-logo" src={resolvedLogoUrl} alt={logoAlt || name} />
          ) : (
            <span className="intro-loader-mark">{name.charAt(0)}{accent.charAt(0)}</span>
          )}
          <span className="intro-loader-line"><span /></span>
          <span className="intro-loader-text">{videoUrl && !videoFailed ? "Loading studio ident" : "Loading"}</span>
        </div>
        {(!videoUrl || videoFailed) ? (
          <div className="intro-fallback-copy">
            <div className="intro-light" />
            {resolvedLogoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="intro-mark master-logo" src={resolvedLogoUrl} alt={logoAlt || name} />
            ) : null}
            <div className="intro-name">
              {name} <span>{accent}</span>
            </div>
            <div className="intro-rule" />
            <p className="intro-tagline">{tagline}</p>
          </div>
        ) : null}
      </div>
      <button
        className="skip-intro"
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          hide();
        }}
      >
        {ready ? "Enter site" : "Skip"} <span>{"\u2197"}</span>
      </button>
    </div>
  );
}

