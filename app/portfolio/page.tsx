import type { Metadata } from "next";
export const metadata: Metadata = {
  "title": "Creative Portfolio | Gaming Posters, GFX & VFX | ANYX Studio",
  "description": "Explore selected ANYX Studio projects across gaming posters, esports visuals, GFX, VFX, motion design and creator assets.",
  "alternates": {
    "canonical": "/portfolio"
  }
};

import Link from "next/link";import {ArrowUpRight} from "lucide-react";import { WorkPosts } from "@/components/work-posts";export default function Portfolio(){return <main className="anyx-editorial-page"><section className="anyx-page-hero work-page-hero"><div className="container"><span>ANYX WORK / SELECTED DROPS</span><h1>ANYX<br/><em>DISPLAY</em></h1><p>Every frame is made for a scroll stop, a stream reveal or a win screen.</p></div></section><WorkPosts/><section className="anyx-service-end"><span>YOUR TURN</span><h2>READY FOR YOUR<br/>NEXT <em>DROP?</em></h2><Link href="/contact">Start a project <ArrowUpRight size={17}/></Link></section></main>}
