import type { Metadata } from "next";
import "./admin.css";

export const metadata: Metadata = {
  title: "CMS \u2014 LEVELING MEDIA",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="cms-app">{children}</div>;
}
