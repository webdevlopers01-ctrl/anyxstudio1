import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { RoamingRocket } from "@/components/roaming-rocket";
import { RouteMeta } from "@/components/route-meta";
import { CustomerQuickControls } from "@/components/customer-home-actions";
import { AuthRoleProvider } from "@/components/auth-role-provider";
import { PanelShortcut } from "@/components/panel-shortcut";
import { ChristmasTheme } from "@/components/christmas-theme";
import { ChristmasGlobalSanta } from "@/components/christmas-global-santa";
import type { Metadata } from "next";
import Script from "next/script";

export const metadata: Metadata = {
  metadataBase: new URL("https://anyxstudio1.vercel.app"),
  title: { default: "ANYX Studio — Gaming Creative Studio", template: "%s | ANYX Studio" },
  description: "Gaming posters, GFX, VFX, stream assets and esports creative by ANYX Studio.",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><Script id="anyx-image-loading" strategy="beforeInteractive" dangerouslySetInnerHTML={{__html: `(function(){function tune(root){var list=root.querySelectorAll?root.querySelectorAll("img"):[];list.forEach(function(img){if(img.dataset.anyxLoadTuned)return;img.dataset.anyxLoadTuned="1";var first=img.closest(".anyx-ref-hero")||img.closest("header")||img.closest(".site-header");img.loading=first?"eager":"lazy";img.decoding="async";if(first)img.fetchPriority="high";});}tune(document);var observer=new MutationObserver(function(records){records.forEach(function(record){record.addedNodes.forEach(function(node){if(node.nodeType===1){if(node.tagName==="IMG")tune(node.parentNode||document);else tune(node);}});});});observer.observe(document.documentElement,{childList:true,subtree:true});})();`}}/><ChristmasTheme/><ChristmasGlobalSanta/><AuthRoleProvider><RouteMeta/><div className="global-bg" aria-hidden="true"><div className="global-bg-overlay"/><div className="global-bg-wind"/><div className="global-bg-wind-two"/></div><RoamingRocket/><SiteHeader/>{children}<SiteFooter/><CustomerQuickControls/><PanelShortcut/></AuthRoleProvider></body></html>;
}
