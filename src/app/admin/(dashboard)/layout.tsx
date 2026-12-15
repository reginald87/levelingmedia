import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { logout } from "@/lib/actions";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/inbox", label: "Inbox" },
  { href: "/admin/sections", label: "Page content" },
  { href: "/admin/projects", label: "Productions" },
  { href: "/admin/news", label: "News" },
  { href: "/admin/videos", label: "Videos" },
  { href: "/admin/principles", label: "Principles" },
  { href: "/admin/founders", label: "Founders" },
  { href: "/admin/navigation", label: "Navigation" },
  { href: "/admin/contact", label: "Contact details" },
  { href: "/admin/settings", label: "Site settings" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/audit", label: "Audit log" },
  { href: "/admin/account", label: "Account" },
];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession();

  return (
    <div className="cms-shell">
      <aside className="cms-sidebar">
        <Link className="cms-brand cms-brand-sidebar" href="/admin">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="cms-brand-mark master-logo"
            src="/assets/leveling-media-master-logo-transparent.png"
            alt=""
          />
          <span className="cms-brand-text">
            <span>
              LEVELING <b>MEDIA</b>
            </span>
            <small>CONTENT SYSTEM</small>
          </span>
        </Link>

        <AdminNav items={NAV_ITEMS} />

        <div className="cms-sidebar-foot">
          <div className="cms-user">
            <strong>{session.name}</strong>
            <small>{session.email}</small>
          </div>
          <form action={logout}>
            <button type="submit" className="cms-btn cms-btn-ghost cms-btn-block">
              Sign out
            </button>
          </form>
          <Link href="/" target="_blank" className="cms-view-site">
            View live site {"\u2197"}
          </Link>
        </div>
      </aside>

      <div className="cms-main">
        <header className="cms-topbar">
          <span className="cms-topbar-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="cms-topbar-logo master-logo"
              src="/assets/leveling-media-master-logo-transparent.png"
              alt=""
            />
            <span>LEVELING MEDIA CMS</span>
          </span>
          <Link href="/" target="_blank">
            View live site {"\u2197"}
          </Link>
        </header>
        <main className="cms-content">{children}</main>
      </div>
    </div>
  );
}
