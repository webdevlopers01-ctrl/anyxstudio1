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
          <article className="anyx-team-card anyx-owner-card"><span><ShieldCheck size={17} /> OWNER</span><div className="anyx-team-avatar">A</div><h3>Owner details</h3><p>This space is reserved for the founder&apos;s approved profile, creative vision and direct studio role.</p><small>Profile details coming soon</small></article>
          <article className="anyx-team-card"><span><BriefcaseBusiness size={17} /> ADMINS</span><div className="anyx-team-placeholder">+</div><h3>Admin team</h3><p>Approved studio administrators and their responsibilities will appear here.</p><small>Team details coming soon</small></article>
        </div>
      </div>
    </section>

    <section className="anyx-about-cta"><div className="container"><div><span>WORK WITH ANYX</span><h2>Have a direction?<br /><em>Let&apos;s make it loud.</em></h2></div><Link href="/contact">Start a project <ArrowUpRight size={18} /></Link></div></section>
  </main>;
}
