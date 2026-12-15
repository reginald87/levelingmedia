import type { NavLink, SiteSettings } from "@prisma/client";
import Link from "next/link";
import { resolveBrandLogo } from "@/lib/brand";
import { BackToTop, ReplayIntro } from "./Motion";

const FALLBACK_LINKS = [
  { label: "Studio", href: "/studio" },
  { label: "Productions", href: "/productions" },
  { label: "News", href: "/news" },
  { label: "Videos", href: "/videos" },
  { label: "Partnerships", href: "/partnerships" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

export function SiteFooter({ settings, navLinks = [] }: { settings: SiteSettings; navLinks?: NavLink[] }) {
  const year = new Date().getFullYear();
  const rights = settings.footerRights.replace(/\{year\}/g, String(year));
  const logoUrl = resolveBrandLogo(settings.logoUrl);
  const links = (navLinks.length ? navLinks.map((l) => ({ label: l.label, href: l.href })) : FALLBACK_LINKS)
    .concat(FALLBACK_LINKS.filter((f) => ["Privacy", "Terms"].includes(f.label) && !(navLinks || []).some((n) => n.href === f.href)));

  return (
    <footer className="footer footer-pro">
      <div className="footer-main">
        <div className="footer-brand-block">
          <Link className="footer-brand" href="/">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="master-logo" src={logoUrl} alt="" />
            <span>
              {settings.siteName} <b>{settings.siteNameAccent}</b>
            </span>
          </Link>
          <p className="footer-tagline">{settings.footerTagline}</p>
        </div>
        <nav className="footer-nav" aria-label="Footer navigation">
          {links.map((link) => (
            link.href.startsWith("/") ? <Link key={`${link.href}-${link.label}`} href={link.href}>{link.label}</Link> : <a key={`${link.href}-${link.label}`} href={link.href}>{link.label}</a>
          ))}
        </nav>
        <div className="footer-actions">
          <ReplayIntro />
          <BackToTop label={settings.backToTopLabel} />
        </div>
      </div>
      <div className="footer-bottom">
        <small>{rights}</small>
        <small className="footer-note">{(settings as any).footerNote || "Independent film & television studio."}</small>
      </div>
    </footer>
  );
}
