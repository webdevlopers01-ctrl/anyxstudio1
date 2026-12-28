import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { RoamingRocket } from "@/components/roaming-rocket";
import { RouteMeta } from "@/components/route-meta";
import { CustomerQuickControls } from "@/components/customer-home-actions";
import { AuthRoleProvider } from "@/components/auth-role-provider";
import { PanelShortcut } from "@/components/panel-shortcut";
import { ScrollReveal } from "@/components/scroll-reveal";
import type { Metadata } from "next";
import Script from "next/script";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.anyxstudio.in"),
  title: {
    default: "ANYX Studio | Gaming Design, GFX, VFX & Creative Services",
    template: "%s | ANYX Studio",
  },
  description: "ANYX Studio creates gaming posters, esports graphics, GFX, VFX, streaming assets and digital creative products for gamers, creators and brands.",
  applicationName: "ANYX Studio",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "https://www.anyxstudio.in/",
    siteName: "ANYX Studio",
    title: "ANYX Studio | Gaming Design, GFX, VFX & Creative Services",
    description: "Gaming posters, esports graphics, GFX, VFX, streaming assets and digital creative products by ANYX Studio.",
    locale: "en_IN",
    images: [{ url: "/anyx-studio-logo.png", width: 1200, height: 630, alt: "ANYX Studio — Gaming, GFX, VFX and Creative Design" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/anyx-studio-logo.png"],
    title: "ANYX Studio | Gaming Design, GFX, VFX & Creative Services",
    description: "Gaming posters, esports graphics, GFX, VFX and streaming assets by ANYX Studio.",
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  manifest: "/manifest.webmanifest?v=20261226-purple",
  icons: {
    icon: [
      { url: "/icon.png?v=20261226-purple", type: "image/png", sizes: "32x32" },
      { url: "/icon.png?v=20261226-purple", type: "image/png", sizes: "64x64" },
    ],
    shortcut: ["/icon.png?v=20261226-purple"],
    apple: [{ url: "/apple-icon.png?v=20261226-purple", type: "image/png", sizes: "32x32" }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" style={{ backgroundColor: "#070312" }}><head><link rel="preload" href="/fonts/SpotifyMix-Bold.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/><link rel="preload" href="/icon.png?v=20261226-purple" as="image" type="image/png"/></head><body style={{ backgroundColor: "#070312" }}><script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify([{"@context":"https://schema.org","@type":"Organization","name":"ANYX Studio","url":"https://www.anyxstudio.in/","description":"Gaming and creative design studio specializing in gaming posters, esports graphics, GFX, VFX, motion design and streaming assets."},{"@context":"https://schema.org","@type":"WebSite","name":"ANYX Studio","url":"https://www.anyxstudio.in/","inLanguage":"en-IN"}])}}/><AuthRoleProvider><RouteMeta/><div className="global-bg" aria-hidden="true"><div className="global-bg-overlay"/><div className="global-bg-wind"/><div className="global-bg-wind-two"/></div><RoamingRocket/><ScrollReveal/><SiteHeader/>{children}<SiteFooter/><CustomerQuickControls/><PanelShortcut/></AuthRoleProvider></body></html>;
}
