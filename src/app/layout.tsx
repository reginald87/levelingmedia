import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./site-extras.css";
import "./site-pages.css";
import { getSettings } from "@/lib/content";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://levelingmedia.com";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const title =
    settings?.metaTitle ?? "LEVELING MEDIA \u2014 We Bring Stories to Life";
  const description =
    settings?.metaDescription ??
    "LEVELING MEDIA is an independent film and television studio bringing scripts to life through distinctive cinematic storytelling.";
  const icon =
    settings?.logoUrl ?? "/assets/leveling-media-master-logo-transparent.png";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: "%s",
    },
    description,
    icons: { icon },
    openGraph: {
      type: "website",
      siteName: `${settings?.siteName ?? "LEVELING"} ${settings?.siteNameAccent ?? "MEDIA"}`.trim(),
      title,
      description,
      images: icon ? [{ url: icon, alt: settings?.logoAlt ?? "LEVELING MEDIA" }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: icon ? [icon] : undefined,
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#070707",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSettings();

  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content={settings?.themeColor ?? "#070707"} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
