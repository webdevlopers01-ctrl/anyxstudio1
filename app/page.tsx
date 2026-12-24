import Link from "next/link";
import { ArrowUpRight, ArrowRight, Sparkles } from "lucide-react";
import { games } from "@/lib/data";
import { CustomerHomeActions } from "@/components/customer-home-actions";
import { HomeMascot } from "@/components/home-mascot";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const { data: homeMedia } = await supabase.from("home_media_slots").select("section_key,slot_number,image_url").order("slot_number", { ascending: true });
  const cardMedia = Array.from({ length: 18 }, (_, index) => homeMedia?.find(item => item.section_key === "card" && item.slot_number === index + 1)?.image_url || null);
  const logoMedia = Array.from({ length: 8 }, (_, index) => homeMedia?.find(item => item.section_key === "logo" && item.slot_number === index + 1)?.image_url || null);
  const gallery = [
    ["Valorant", "Roster Reveal", "GFX"], ["BGMI", "Finals Poster", "POSTER"], ["Free Fire", "Velocity Edit", "MOTION"], ["Esports", "Team Identity", "BRANDING"], ["Stream", "Neon Overlay", "STREAM"], ["VFX", "Impact Frames", "VFX"],
  ];
  const rows = [cardMedia.slice(0, 6), cardMedia.slice(6, 12), cardMedia.slice(12, 18)];
  const showcaseImages = ["/assets/work/work-01.png", "/assets/work/work-02.jpg", "/assets/work/work-03.jpg", "/assets/work/work-04.jpg", "/assets/work/work-05.jpg", "/assets/work/work-06.jpg", "/assets/work/work-07.jpg", "/assets/work/work-08.jpg", "/assets/work/work-09.jpg", "/assets/work/work-10.jpg", "/assets/work/work-11.jpg"];
  return <><>{showcaseImages.map(image => <link key={image} rel="preload" as="image" href={image} />)}</><main className="anyx-reference-home">
    <section className="anyx-ref-hero" data-scrollfx="hero">
      <div className="anyx-ref-haze haze-one"/><div className="anyx-ref-haze haze-two"/><div className="anyx-ref-haze haze-three"/>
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
        .anyx-logo-travel-section{height:104px;width:100%;overflow:hidden;position:relative;display:flex;align-items:center;border-top:1px solid rgba(160,140,255,.16);border-bottom:1px solid rgba(160,140,255,.16);background:rgba(255,255,255,.015)}
        .anyx-logo-travel-track{display:flex;align-items:center;width:max-content;animation:anyx-circle-travel 18s linear infinite;will-change:transform}
        .anyx-logo-travel-group{display:flex;align-items:center;justify-content:space-around;gap:clamp(30px,5vw,76px);width:100vw;flex-shrink:0;padding:0 5vw;box-sizing:border-box}
        .anyx-travel-logo{display:flex;align-items:center;justify-content:center;width:clamp(64px,8vw,112px);height:58px;flex:0 0 clamp(64px,8vw,112px);object-fit:contain}
        .anyx-travel-circle{display:block;width:15px;height:15px;flex:0 0 15px;border-radius:50%;background:#a78bfa;box-shadow:0 0 18px rgba(167,139,250,.55)}
        .anyx-travel-circle:nth-child(2n){width:10px;height:10px;flex-basis:10px;opacity:.75}
        @keyframes anyx-circle-travel{from{transform:translateX(-50%)}to{transform:translateX(0)}}
        @media(prefers-reduced-motion:reduce){.anyx-logo-travel-track{animation:none}}
      `}</style>
      <div className="anyx-logo-travel-track" aria-hidden="true">
        {[0,1].map(copy=><div className="anyx-logo-travel-group" key={copy}>{logoMedia.map((src,index)=>src?<img className="anyx-travel-logo" src={src} alt="" key={index}/>:<i className="anyx-travel-circle" key={index}/>)}</div>)}
      </div>
    </section>

    <section className="anyx-showcase" aria-label="Recent ANYX work"><div className="anyx-showcase-head"><span>RECENT WORK</span><h2>Built to stop<br/><em>the scroll.</em></h2><p>GFX, VFX, posters and motion work from the ANYX creative floor.</p></div><div className="anyx-showcase-rows">{rows.map((row,rowIndex)=> <div key={rowIndex} className={`anyx-showcase-row row-${rowIndex}`}><div className="anyx-showcase-track">{[...row,...row].map((src,index)=> <Link href="/portfolio" aria-label={`View ANYX work card ${rowIndex * 6 + (index % 6) + 1}`} className={`anyx-showcase-card card-${(index+rowIndex)%6}`} style={src ? { backgroundImage: `url("${src}")`, backgroundSize: "cover", backgroundPosition: "center", backgroundRepeat: "no-repeat" } : undefined} key={`${rowIndex}-${index}`}><i/></Link>)}</div></div>)}</div></section>

    <section className="anyx-showcase-actions" data-scrollfx><p data-scrollfx-child>Want instant packs or a custom creative direction?</p><div data-scrollfx-child><Link href="/shop" className="anyx-ref-primary">Explore drops <ArrowUpRight size={17}/></Link><Link href="/contact" prefetch className="anyx-showcase-order">Customized work order <ArrowRight size={17}/></Link></div></section>

    <section className="anyx-ref-games"><span>BUILT FOR</span>{games.map(game=><b key={game}>{game}</b>)}</section>
  </main></>;
}
