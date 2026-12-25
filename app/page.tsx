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
  const rows = [cardMedia.slice(0, 6), cardMedia.slice(6, 12), cardMedia.slice(12, 18)];
  return <main className="anyx-reference-home">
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
        .anyx-logo-travel-section{height:124px;width:100%;overflow:hidden;position:relative;display:flex;align-items:center;border-top:1px solid rgba(160,140,255,.16);border-bottom:1px solid rgba(160,140,255,.16);background:rgba(255,255,255,.015)}
        .anyx-logo-travel-track{display:flex;align-items:center;width:max-content;animation:anyx-circle-travel 18s linear infinite;will-change:transform}
        .anyx-logo-travel-group{display:flex;align-items:center;justify-content:space-evenly;gap:18px;width:100vw;flex-shrink:0;padding:0 24px;box-sizing:border-box}
        .anyx-travel-logo{display:block;width:clamp(76px,9vw,124px);height:clamp(76px,9vw,124px);flex:0 0 clamp(76px,9vw,124px);object-fit:cover;object-position:center;border-radius:50%;overflow:hidden;border:1px solid rgba(190,170,255,.34);background:rgba(255,255,255,.06);box-shadow:0 5px 22px rgba(0,0,0,.2)}
        @keyframes anyx-circle-travel{from{transform:translateX(-50%)}to{transform:translateX(0)}}
        @media(max-width:640px){
          .anyx-logo-travel-section{height:112px}
          .anyx-logo-travel-group{gap:8px;padding:0 12px;justify-content:space-between}
          .anyx-travel-logo{width:min(20vw,84px);height:min(20vw,84px);flex-basis:min(20vw,84px)}
        }
        @media(prefers-reduced-motion:reduce){.anyx-logo-travel-track{animation:none}}
      `}</style>
      <div className="anyx-logo-travel-track" aria-hidden="true">
        {[0,1].map(copy=><div className="anyx-logo-travel-group" key={copy}>{logoMedia.map((src,index)=>src?<img className="anyx-travel-logo" src={src} alt="" key={index}/>:null)}</div>)}
      </div>
    </section>

    <section className="anyx-showcase" aria-label="Recent ANYX work"><div className="anyx-showcase-head"><span>RECENT WORK</span><h2>Built to stop<br/><em>the scroll.</em></h2><p>GFX, VFX, posters and motion work from the ANYX creative floor.</p></div><div className="anyx-showcase-rows">{rows.map((row,rowIndex)=> <div key={rowIndex} className={`anyx-showcase-row row-${rowIndex}`}><div className="anyx-showcase-track">{[...row,...row].map((src,index)=> <Link href="/portfolio" aria-label={`View ANYX work card ${rowIndex * 6 + (index % 6) + 1}`} className={`anyx-showcase-card card-${(index+rowIndex)%6}`} style={src ? { backgroundImage: `url("${src}")`, backgroundSize: "cover", backgroundPosition: "center", backgroundRepeat: "no-repeat" } : undefined} key={`${rowIndex}-${index}`}><i/></Link>)}</div></div>)}</div></section>

    <section className="anyx-showcase-actions" data-scrollfx><p data-scrollfx-child>Want instant packs or a custom creative direction?</p><div data-scrollfx-child><Link href="/shop" className="anyx-ref-primary">Explore drops <ArrowUpRight size={17}/></Link><Link href="/contact" prefetch className="anyx-showcase-order">Customized work order <ArrowRight size={17}/></Link></div></section>

    <section className="anyx-ref-games"><span>BUILT FOR</span>{games.map(game=><b key={game}>{game}</b>)}</section>
  </main>;
}
