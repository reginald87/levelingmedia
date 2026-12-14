"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavLink, SiteSettings } from "@prisma/client";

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

  const close = () => setOpen(false);

  const isActive = (href: string) => {
    if (!href.startsWith("/")) return false;
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="site-header">
      <Link
        className="brand"
        href="/"
        aria-label={`${settings.siteName} ${settings.siteNameAccent} home`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={settings.logoUrl} alt="" />
        <span>
          {settings.siteName} <b>{settings.siteNameAccent}</b>
        </span>
      </Link>
      <button
        className="menu-toggle"
        id="menuToggle"
        type="button"
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <i />
        <i />
      </button>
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
