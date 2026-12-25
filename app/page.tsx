import type { Metadata } from "next";
export const metadata: Metadata = {
  "title": "ANYX Studio | Gaming, Creative Design, GFX & VFX Studio",
  "description": "ANYX Studio creates gaming graphics, esports posters, GFX, VFX, motion design, streaming assets, branding and digital creative solutions for creators, teams and brands.",
  "alternates": {
    "canonical": "/"
  }
};

import Link from "next/link";
import { ArrowUpRight, ArrowRight, Sparkles } from "lucide-react";
import { games } from "@/lib/data";
import { CustomerHomeActions } from "@/components/customer-home-actions";
import { HomeMascot } from "@/components/home-mascot";
import { ChristmasHeroEffects } from "@/components/christmas-hero-effects";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const { data: homeMedia } = await supabase.from("home_media_slots").select("section_key,slot_number,image_url").order("slot_number", { ascending: true });
  const cardMedia = Array.from({ length: 18 }, (_, index) => homeMedia?.find(item => item.section_key === "card" && item.slot_number === index + 1)?.image_url || null);
  const logoMedia = Array.from({ length: 25 }, (_, index) => homeMedia?.find(item => item.section_key === "logo" && item.slot_number === index + 1)?.image_url || null);
  const visibleLogos = logoMedia.filter((src): src is string => Boolean(src));
  const rows = [cardMedia.slice(0, 6), cardMedia.slice(6, 12), cardMedia.slice(12, 18)];
  return <main className="anyx-reference-home">
    <section className="anyx-ref-hero" data-scrollfx="hero">
      <div className="anyx-ref-haze haze-one"/><div className="anyx-ref-haze haze-two"/><div className="anyx-ref-haze haze-three"/>
      <ChristmasHeroEffects />
      <div className="anyx-ref-availability" data-scrollfx-child><i/> Available for new drops <span>•</span> GFX · VFX · Motion</div>
      <div className="anyx-ref-hero-copy" data-scrollfx-child>
        <span className="anyx-ref-kicker"><Sparkles size={13}/> Built for the next match</span>
        <h1>ANYX <span>STUDIO</span></h1>
        <p className="anyx-ref-hero-tagline">Your game. Our creative.</p>
        <CustomerHomeActions />
      </div>
      <HomeMascot />
      <nav className="anyx-ref-dock" aria-label="Quick navigation" data-scrollfx-child><Link href="/services">Services</Link><Link href="/portfolio">Display</Link><Link href="/shop">Shop</Link><Link href="/about">About</Link><Link href="/contact" className="dock-cta">Let&apos;s talk <ArrowUpRight size={15}/></Link></nav>
    </section>

    <section className="anyx-logo-travel-section" aria-label="Studio logos">
      <style>{`
        .anyx-logo-travel-section{min-height:202px;width:100%;overflow:hidden;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:18px 0 14px;box-sizing:border-box;border-top:1px solid rgba(160,140,255,.16);border-bottom:1px solid rgba(160,140,255,.16);background:rgba(255,255,255,.015)}
        .anyx-client-heading{text-align:center;position:relative;z-index:1;padding:0 16px}
        .anyx-client-heading h2{margin:0;color:#172554;font-size:clamp(17px,2vw,23px);font-weight:900;letter-spacing:.13em;line-height:1.25;text-shadow:0 1px 0 rgba(255,255,255,.8)}
        .anyx-client-heading p{margin:7px 0 0;color:#475569;font-size:clamp(10px,1vw,12px);font-weight:600;letter-spacing:.025em;line-height:1.5;text-shadow:0 1px 0 rgba(255,255,255,.75)}
        .anyx-logo-travel-track{display:flex;align-items:center;width:max-content;animation:anyx-circle-travel 18s linear infinite;will-change:transform}
        .anyx-logo-travel-group{display:flex;align-items:center;justify-content:flex-start;gap:16px;width:max-content;min-width:0;flex:0 0 auto;padding:0 20px;box-sizing:border-box}
        .anyx-travel-logo,.anyx-travel-empty{display:flex;align-items:center;justify-content:center;width:clamp(64px,5.4vw,84px);height:clamp(64px,5.4vw,84px);flex:0 0 clamp(64px,5.4vw,84px);object-fit:cover;object-position:center;border-radius:50%;overflow:hidden;border:1px solid rgba(190,170,255,.42);background:rgba(255,255,255,.06);box-shadow:0 5px 22px rgba(0,0,0,.2)}
        @keyframes anyx-circle-travel{from{transform:translateX(0)}to{transform:translateX(-25%)}}
        @media(max-width:640px){
          .anyx-logo-travel-section{min-height:166px;padding:14px 0 10px;gap:10px}
          .anyx-client-heading h2{font-size:16px;letter-spacing:.09em}
          .anyx-client-heading p{font-size:10px;margin-top:5px}
          .anyx-logo-travel-group{gap:6px;padding:0 2vw;justify-content:flex-start;min-width:0;width:max-content}
          .anyx-travel-logo,.anyx-travel-empty{width:21vw;height:21vw;flex-basis:21vw;max-width:78px;max-height:78px}
        }
        @media(prefers-reduced-motion:reduce){.anyx-logo-travel-track{animation:none}}
      `}</style>
      <div className="anyx-client-heading"><h2>CLIENTS WE&apos;VE WORKED WITH</h2><p>A look at the brands and creators we&apos;ve had the pleasure of working with.</p></div>
      <div className="anyx-logo-travel-track" aria-hidden="true">
        {visibleLogos.length > 0 && [0,1,2,3].map(copy=><div className="anyx-logo-travel-group" key={copy}>{visibleLogos.map((src,index)=><img className="anyx-travel-logo" src={src} alt="" key={`${copy}-${index}`} loading="eager" decoding="async"/>)}</div>)}
      </div>
    </section>

    <section className="anyx-showcase" aria-label="Recent ANYX work"><div className="anyx-showcase-head"><span>RECENT WORK</span><h2>Built to stop<br/><em>the scroll.</em></h2><p>GFX, VFX, posters and motion work from the ANYX creative floor.</p></div><div className="anyx-showcase-rows">{rows.map((row,rowIndex)=> <div key={rowIndex} className={`anyx-showcase-row row-${rowIndex}`}><div className="anyx-showcase-track">{[...row,...row].map((src,index)=> <Link href="/portfolio" aria-label={`View ANYX work card ${rowIndex * 6 + (index % 6) + 1}`} className={`anyx-showcase-card card-${(index+rowIndex)%6}${src ? " has-image" : ""}`} key={`${rowIndex}-${index}`}>{src && <img src={src} alt="" loading="lazy" decoding="async"/>}<i/></Link>)}</div></div>)}</div></section>

    <section className="anyx-showcase-actions" data-scrollfx><p data-scrollfx-child>Want instant packs or a custom creative direction?</p><div data-scrollfx-child><Link href="/shop" className="anyx-ref-primary">Explore drops <ArrowUpRight size={17}/></Link><Link href="/contact" prefetch className="anyx-showcase-order">Customized work order <ArrowRight size={17}/></Link></div></section>

    <section className="anyx-ref-games"><span>BUILT FOR</span>{games.map(game=><b key={game}>{game}</b>)}</section>
  </main>;
}
