import type { Metadata } from "next";
export const metadata: Metadata = {
  "title": "Creative & Gaming Design Services | GFX, VFX, Motion | ANYX",
  "description": "Explore ANYX Studio services: gaming posters, esports graphics, GFX, VFX, motion design, streaming assets and custom creative work for teams and brands.",
  "alternates": {
    "canonical": "/services"
  }
};

import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { services } from "@/lib/data";

export default function Services(){return <main className="anyx-editorial-page"><section className="anyx-page-hero service-page-hero"><div className="container"><span>ANYX DISPLAY / BRAND IDENTITY</span><h1>YOUR BRAND.<br/>YOUR IDENTITY.<br/><em>OUR SIGNATURE.</em></h1><p>From brand identity to bold gaming visuals and motion-led design, we make your presence impossible to ignore.</p></div><div className="service-hero-stamp">ANYX<br/>DISPLAY<br/>01</div></section><section className="anyx-services-list">{services.map(([name,description],i)=><article key={name}><div className="service-list-number">0{i+1}</div><div><h2>{name}</h2><p>{description}</p></div><div className="service-list-meta"><span><Check size={15}/> Custom creative direction</span><span><Check size={15}/> Fast review workflow</span><span><Check size={15}/> Ready to publish</span></div><Link href="/contact" className="service-list-action">Explore <ArrowUpRight size={19}/></Link></article>)}</section><section className="anyx-service-end"><span>HAVE A BRIEF?</span><h2>WE&apos;LL TURN IT<br/>INTO A VISUAL <em>WEAPON.</em></h2><Link href="/contact">Start a project <ArrowUpRight size={17}/></Link></section></main>}
