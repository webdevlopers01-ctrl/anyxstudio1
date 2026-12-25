import type { Metadata } from "next";
export const metadata: Metadata = {
  "title": "About ANYX Studio | Gaming & Creative Design Team",
  "description": "Meet ANYX Studio, a creative team producing gaming visuals, esports branding, graphic design, GFX, VFX, motion and digital content.",
  "alternates": {
    "canonical": "/about"
  }
};

import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness, ShieldCheck, Sparkles } from "lucide-react";

export default function About() {
  return <main className="anyx-about-page">
    <section className="anyx-about-intro">
      <div className="container">
        <span className="anyx-about-kicker"><Sparkles size={13} /> ABOUT ANYX</span>
        <h1>ANYX<br /><em>STUDIO.</em></h1>
        <p>ANYX Studio is a gaming creative studio built for teams, creators and communities that want every visual to feel impossible to scroll past.</p>
      </div>
    </section>

    <section className="anyx-about-story">
      <div className="container anyx-about-story-grid">
        <span>WHAT WE DO</span>
        <div>
          <h2>Creative direction for the <em>next match.</em></h2>
          <p>We turn ideas, campaigns and gaming moments into posters, GFX, VFX, stream assets, motion and esports creative. From the first reference to the final delivery, the studio works around a single goal: make the work feel worth stopping for.</p>
          <div className="anyx-about-services"><b>GFX</b><b>VFX</b><b>MOTION</b><b>POSTERS</b><b>STREAM ASSETS</b><b>ESPORTS CREATIVE</b></div>
        </div>
      </div>
    </section>

    <section className="anyx-about-team">
      <div className="container">
        <div className="anyx-about-team-head"><div><span>THE PEOPLE</span><h2>Studio leadership.</h2></div><p>Team details are added only when they are confirmed by the studio.</p></div>
        <div className="anyx-about-team-grid">
          <article className="anyx-team-card anyx-owner-card"><span><ShieldCheck size={17} /> FOUNDER &amp; OWNER</span><div className="anyx-team-avatar"><img src="/assets/anish-sharma.jpg" alt="Anish Sharma" /></div><h3>Anish Sharma</h3><b className="anyx-team-role">Founder &amp; Owner · GFX Artist</b><p>Anish Sharma is the founder of ANYX Studio and a professional GFX artist with 3.5+ years of experience in the esports and creative industry. Specializing in esports branding, graphic design, tournament visuals and digital content, he focuses on high-quality creative solutions and strong visual identities for gaming organizations and brands.</p><small>ANYX Studio leadership</small></article>
          <article className="anyx-team-card"><span><BriefcaseBusiness size={17} /> ADMINS</span><div className="anyx-team-placeholder">+</div><h3>Admin team</h3><p>Approved studio administrators and their responsibilities will appear here.</p><small>Team details coming soon</small></article>
        </div>
      </div>
    </section>

    <section className="anyx-about-cta"><div className="container"><div><span>WORK WITH ANYX</span><h2>Have a direction?<br /><em>Let&apos;s make it loud.</em></h2></div><Link href="/contact">Start a project <ArrowUpRight size={18} /></Link></div></section>
  </main>;
}
