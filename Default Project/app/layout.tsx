import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "PulseWire — Free Live Headlines, Sports & Economy News",
    template: "%s · PulseWire",
  },
  description:
    "PulseWire brings you free live headlines across news, sports and the economy — aggregated from trusted newsrooms and refreshed every 10 minutes.",
  applicationName: "PulseWire",
  keywords: [
    "news headlines",
    "sports news",
    "economy news",
    "business news",
    "free news aggregator",
    "live headlines",
    "RSS news",
  ],
  openGraph: {
    type: "website",
    siteName: "PulseWire",
    title: "PulseWire — Free Live Headlines, Sports & Economy News",
    description:
      "Free live headlines across news, sports and the economy — refreshed every 10 minutes from trusted newsrooms.",
  },
  twitter: {
    card: "summary_large_image",
    title: "PulseWire — Free Live Headlines, Sports & Economy News",
    description:
      "Free live headlines across news, sports and the economy — refreshed every 10 minutes from trusted newsrooms.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f2ea" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1015" },
  ],
};

const themeScript = `(function(){try{var t=localStorage.getItem('pulsewire-theme');if(t!=='dark'&&t!=='light'){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.dataset.theme=t;}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://ichef.bbci.co.uk" />
        <link rel="dns-prefetch" href="https://i.dawn.com" />
        <link rel="dns-prefetch" href="https://static01.nyt.com" />
        <link rel="dns-prefetch" href="https://e0.365dm.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400..800;1,6..72,400..700&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body suppressHydrationWarning>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="main">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
