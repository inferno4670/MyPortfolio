import type { Metadata, Viewport } from "next";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/inter";
import "@fontsource/jetbrains-mono/400.css";
import "./globals.css";
import { fontStack, getSiteSettings, googleFontUrl } from "@/lib/settings";

export async function generateMetadata(): Promise<Metadata> {
  const { identity } = await getSiteSettings();

  return {
    metadataBase: new URL(identity.url),
    title: {
      default: `${identity.name} — Engineering Portfolio`,
      template: `%s · ${identity.name}`,
    },
    description: identity.description,
    keywords: [
      identity.name,
      "backend engineering",
      "cloud engineering",
      "distributed systems",
      "FastAPI",
      "PostgreSQL",
      "embedded systems",
      "portfolio",
    ],
    authors: [{ name: identity.name }],
    creator: identity.name,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      url: "/",
      siteName: identity.name,
      title: `${identity.name} — Engineering Portfolio`,
      description: identity.description,
    },
    twitter: {
      card: "summary_large_image",
      title: `${identity.name} — Engineering Portfolio`,
      description: identity.description,
    },
    robots: { index: true, follow: true },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const { appearance } = await getSiteSettings();
  return { themeColor: appearance.colorPaper, colorScheme: "light" };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { appearance } = await getSiteSettings();

  const fontUrls = [
    googleFontUrl(appearance.displayFont),
    googleFontUrl(appearance.bodyFont),
    googleFontUrl(appearance.monoFont),
  ].filter((url, index, all): url is string => Boolean(url) && all.indexOf(url) === index);

  const theme = {
    "--color-paper": appearance.colorPaper,
    "--color-ink": appearance.colorInk,
    "--color-ink-soft": appearance.colorInkSoft,
    "--color-muted": appearance.colorMuted,
    "--color-line": appearance.colorLine,
    "--color-accent": appearance.colorAccent,
    "--color-night": appearance.colorNight,
    "--color-night-line": appearance.colorNightLine,
    "--color-night-muted": appearance.colorNightMuted,
    "--font-display": fontStack("display", appearance.displayFont),
    "--font-sans": fontStack("body", appearance.bodyFont),
    "--font-mono": fontStack("mono", appearance.monoFont),
  } as React.CSSProperties;

  return (
    <html lang="en" style={theme}>
      <body className="overflow-x-hidden">
        {fontUrls.map((url) => (
          <link key={url} rel="stylesheet" href={url} precedence="default" />
        ))}
        {children}
      </body>
    </html>
  );
}
