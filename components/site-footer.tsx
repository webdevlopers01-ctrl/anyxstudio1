import Link from "next/link";

export function SiteFooter(){
  const email = process.env.NEXT_PUBLIC_STUDIO_EMAIL;
  const phone = process.env.NEXT_PUBLIC_STUDIO_PHONE;
  return (
    <footer className="border-t border-white/[.07] mt-20">
      <div className="container py-14 grid md:grid-cols-[1.4fr_.6fr_.8fr] gap-10">
        <div>
          <Link href="/" className="font-black tracking-[-.05em] text-lg"><span className="text-violet-400">ANYX</span> STUDIO</Link>
          <p className="muted mt-4 max-w-sm text-sm leading-7">A gaming creative studio for teams, creators and competitive communities. Posters, GFX, VFX, motion and digital assets—built to play loud.</p>
        </div>
        <div>
          <div className="font-bold text-sm mb-4">Explore</div>
          <div className="grid gap-3 text-sm text-zinc-500">
            <Link className="hover:text-white transition" href="/portfolio">Display</Link>
            <Link className="hover:text-white transition" href="/shop">Asset Shop</Link>
            <Link className="hover:text-white transition" href="/services">Services</Link>
          </div>
        </div>
        <div>
          <div className="font-bold text-sm mb-4">Connect</div>
          <div className="grid gap-2 text-sm leading-6 text-zinc-500">{phone && <a href={`tel:${phone}`}>{phone}</a>}{email && <a href={`mailto:${email}`}>{email}</a>}<Link href="/contact">Start a custom project</Link><Link href="/login">Customer login</Link></div>
        </div>
      </div>
      <div className="container border-t border-white/[.06] py-5 text-xs text-zinc-600 flex flex-col sm:flex-row gap-2 justify-between">
        <span>© {new Date().getFullYear()} ANYX Studio.</span>
        <span>Designed for the next match.</span>
      </div>
      <div className="container pb-7 text-center">
        <p className="text-[10px] uppercase tracking-[.22em] text-zinc-500">Designed &amp; Developed by</p>
        <p className="mt-2 text-sm font-semibold text-zinc-200">Shailendra Singh Rajawat <span className="text-violet-400 px-1">&amp;</span> Aradhya Singh Rathore</p>
        <p className="mt-1 text-xs text-zinc-500">Web Developers | Website Designers</p>
        <a href="tel:6350601541" className="mt-2 inline-flex text-xs text-violet-300 hover:text-violet-200 transition">6350601541</a>
      </div>
    </footer>
  );
}
