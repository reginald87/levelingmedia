"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavLink, SiteSettings } from "@prisma/client";
import { resolveBrandLogo } from "@/lib/brand";

type SiteHeaderProps = {
  settings: SiteSettings;
  navLinks: NavLink[];
};

export function SiteHeader({ settings, navLinks }: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 650) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const close = () => setOpen(false);

  const isActive = (href: string) => {
    if (!href.startsWith("/")) return false;
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const logoUrl = resolveBrandLogo(settings.logoUrl);

  return (
    <header className={`site-header${open ? " nav-open" : ""}`}>
      <Link
        className="brand"
        href="/"
        aria-label={`${settings.siteName} ${settings.siteNameAccent} home`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="master-logo" src={logoUrl} alt="" />
        <span>
          {settings.siteName} <b>{settings.siteNameAccent}</b>
        </span>
      </Link>
      <button
        className={`menu-toggle${open ? " is-open" : ""}`}
        id="menuToggle"
        type="button"
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        aria-controls="nav"
        onClick={() => setOpen((value) => !value)}
      >
        <i />
        <i />
      </button>
      <button
        type="button"
        className={`nav-backdrop${open ? " open" : ""}`}
        aria-label="Close navigation"
        tabIndex={open ? 0 : -1}
        onClick={close}
      />
      <nav className={`nav${open ? " open" : ""}`} id="nav">
        {navLinks.map((link) => {
          const active = isActive(link.href);
          const className = [
            link.isCta ? "nav-contact" : "",
            active ? "nav-active" : "",
          ]
            .filter(Boolean)
            .join(" ");

          if (link.href.startsWith("/")) {
            return (
              <Link
                key={link.id}
                href={link.href}
                className={className || undefined}
                aria-current={active ? "page" : undefined}
                onClick={close}
              >
                {link.label}
                {link.isCta ? <span>{" \u2197"}</span> : null}
              </Link>
            );
          }

          return (
            <a
              key={link.id}
              href={link.href}
              className={className || undefined}
              onClick={close}
            >
              {link.label}
              {link.isCta ? <span>{" \u2197"}</span> : null}
            </a>
          );
        })}
      </nav>
    </header>
  );
}
