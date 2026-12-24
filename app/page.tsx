import Link from "next/link";
import { ArrowUpRight, ArrowRight, Sparkles } from "lucide-react";
import { games } from "@/lib/data";
import { CustomerHomeActions } from "@/components/customer-home-actions";
import { HomeMascot } from "@/components/home-mascot";

export default async function Home() {
  const gallery = [
    ["Valorant", "Roster Reveal", "GFX"], ["BGMI", "Finals Poster", "POSTER"], ["Free Fire", "Velocity Edit", "MOTION"], ["Esports", "Team Identity", "BRANDING"], ["Stream", "Neon Overlay", "STREAM"], ["VFX", "Impact Frames", "VFX"],
  ];
  const rows = [gallery, [...gallery].reverse(), [...gallery.slice(2), ...gallery.slice(0,2)]];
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

    <section className="anyx-logo-travel-section relative h-24 w-full overflow-hidden" aria-label="Logo travel section"><div className="anyx-logo-travel-track h-full w-full" /></section>

    <section className="anyx-showcase" aria-label="Recent ANYX work"><div className="anyx-showcase-head"><span>RECENT WORK</span><h2>Built to stop<br/><em>the scroll.</em></h2><p>GFX, VFX, posters and motion work from the ANYX creative floor.</p></div><div className="anyx-showcase-rows">{rows.map((row,rowIndex)=>{ const displayRow = rowIndex === 1 ? row.slice(0, 5) : row; return <div key={rowIndex} className={`anyx-showcase-row row-${rowIndex}`}><div className="anyx-showcase-track">{[...displayRow,...displayRow].map((_,index)=>{ const imageIndex = rowIndex === 0 ? index % 6 : rowIndex === 1 ? 6 + (index % 5) : null; return <Link href="/portfolio" aria-label="View ANYX portfolio" className={`anyx-showcase-card card-${(index+rowIndex)%6}${imageIndex !== null ? ` work-photo work-photo-${imageIndex + 1}` : ""}`} key={`${rowIndex}-${index}`}><i/></Link>; })}</div></div>; })}</div></section>

    <section className="anyx-showcase-actions" data-scrollfx><p data-scrollfx-child>Want instant packs or a custom creative direction?</p><div data-scrollfx-child><Link href="/shop" className="anyx-ref-primary">Explore drops <ArrowUpRight size={17}/></Link><Link href="/contact" prefetch className="anyx-showcase-order">Customized work order <ArrowRight size={17}/></Link></div></section>

    <section className="anyx-ref-games"><span>BUILT FOR</span>{games.map(game=><b key={game}>{game}</b>)}</section>
  </main></>;
}
