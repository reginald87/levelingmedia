import type { SiteSettings } from "@prisma/client";
import Link from "next/link";
import { resolveBrandLogo } from "@/lib/brand";
import { BackToTop, ReplayIntro } from "./Motion";

const LINKS = [
  { label: "Studio", href: "/studio" },
  { label: "Productions", href: "/productions" },
  { label: "News", href: "/news" },
  { label: "Videos", href: "/videos" },
  { label: "Partnerships", href: "/partnerships" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();
  const rights = settings.footerRights.replace(/\{year\}/g, String(year));
  const logoUrl = resolveBrandLogo(settings.logoUrl);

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
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="footer-actions">
          <ReplayIntro />
          <BackToTop label={settings.backToTopLabel} />
        </div>
      </div>
      <div className="footer-bottom">
        <small>{rights}</small>
        <small className="footer-note">Independent film &amp; television studio.</small>
      </div>
    </footer>
  );
}
