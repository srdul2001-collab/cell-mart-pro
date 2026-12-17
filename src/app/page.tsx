import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BatteryCharging,
  Check,
  ChevronRight,
  Headphones,
  Laptop,
  Menu,
  PackageCheck,
  ShieldCheck,
  Smartphone,
  Tablet,
  Truck,
  Watch,
  Zap,
} from "lucide-react";
import CartLink from "@/components/cart-link";

const categories = [
  { name: "Smartphones", detail: "Find your next phone", icon: Smartphone },
  { name: "Tablets", detail: "Big ideas, bigger screens", icon: Tablet },
  { name: "Smart watches", detail: "Stay connected on the go", icon: Watch },
  { name: "Accessories", detail: "The essentials that fit", icon: Headphones },
];

const benefits = [
  { icon: ShieldCheck, title: "Shop with confidence", copy: "A carefully selected range of devices and accessories." },
  { icon: Truck, title: "Islandwide delivery", copy: "Convenient delivery options across Sri Lanka." },
  { icon: Headphones, title: "Here to help", copy: "Friendly support when you need a hand." },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#070b14] text-white">
      <div className="bg-blue-600 px-4 py-2 text-center text-xs font-semibold tracking-wide text-white sm:text-sm">
        Your next tech upgrade starts at Cell Mart Pro
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="flex min-h-[76px] items-center justify-between border-b border-white/10">
          <a href="#home" className="flex items-center gap-3" aria-label="Cell Mart Pro home">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500 text-white shadow-lg shadow-blue-500/25">
              <Smartphone size={22} />
            </span>
            <span className="text-lg font-black tracking-tight sm:text-xl">CELL MART <span className="text-blue-400">PRO</span></span>
          </a>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-300 md:flex" aria-label="Main navigation">
            <a className="transition hover:text-white" href="#categories">Categories</a>
            <a className="transition hover:text-white" href="#featured">Featured</a>
            <a className="transition hover:text-white" href="#benefits">Why shop with us</a>
          </nav>

          <div className="flex items-center gap-2"><CartLink /><Link href="/products" className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-blue-100 sm:px-5 sm:text-sm">
            Explore store <ArrowUpRight size={16} />
          </Link></div>
          <a href="#categories" className="ml-2 rounded-lg border border-white/15 p-2 text-slate-200 md:hidden" aria-label="Browse categories">
            <Menu size={20} />
          </a>
        </header>

        <section id="home" className="relative grid items-center gap-10 py-14 sm:py-20 lg:min-h-[620px] lg:grid-cols-[1.05fr_.95fr] lg:gap-8">
          <div className="pointer-events-none absolute -left-40 top-10 h-80 w-80 rounded-full bg-blue-600/15 blur-[100px]" />
          <div className="relative z-10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-400/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[.2em] text-blue-200 sm:text-xs">
              <Zap size={14} /> Technology for everyday life
            </div>
            <h1 className="max-w-2xl text-[2.8rem] font-black leading-[1.04] tracking-[-.055em] sm:text-6xl xl:text-7xl">
              Find the tech that moves <span className="bg-gradient-to-r from-blue-300 via-sky-400 to-cyan-200 bg-clip-text text-transparent">you forward.</span>
            </h1>
            <p className="mt-6 max-w-xl text-sm leading-7 text-slate-400 sm:text-base sm:leading-8">
              Discover smartphones, smart devices and everyday tech essentials at Cell Mart Pro. Your next upgrade is just a few clicks away.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="inline-flex items-center justify-center gap-3 rounded-full bg-blue-500 px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-blue-500/25 transition hover:-translate-y-0.5 hover:bg-blue-400">
                Browse categories <ArrowRight size={17} />
              </Link>
              <Link href="/products" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-6 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-blue-400/50 hover:bg-white/5">
                Discover more <ChevronRight size={17} />
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-slate-400">
              <span className="flex items-center gap-2"><Check size={15} className="text-cyan-300" /> Carefully selected tech</span>
              <span className="flex items-center gap-2"><Check size={15} className="text-cyan-300" /> Support you can reach</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[540px]">
            <div className="absolute inset-8 rounded-full bg-blue-500/20 blur-[90px]" />
            <div className="relative aspect-[1/1] overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_50%_38%,#1d4e89_0%,#10213d_34%,#091222_72%)] shadow-2xl shadow-blue-950/50 sm:rounded-[2.5rem]">
              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "linear-gradient(rgba(180,210,255,.16) 1px,transparent 1px),linear-gradient(90deg,rgba(180,210,255,.16) 1px,transparent 1px)", backgroundSize: "38px 38px" }} />
              <div className="absolute left-6 top-6 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[.2em] text-blue-100 backdrop-blur sm:left-8 sm:top-8">CELL MART PRO • TECH STORE</div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="absolute h-[72%] w-[72%] rounded-full border border-blue-200/15" />
                <div className="absolute h-[58%] w-[58%] rounded-full border border-blue-200/20" />
                <div className="absolute h-[45%] w-[45%] rounded-full bg-cyan-300/10 blur-2xl" />
                <div className="relative h-[69%] w-[34%] rotate-[-11deg] rounded-[2.4rem] border-[5px] border-slate-500 bg-gradient-to-br from-slate-500 via-slate-950 to-black p-2 shadow-[24px_35px_70px_rgba(0,0,0,.7)] sm:rounded-[2.8rem]">
                  <div className="relative h-full overflow-hidden rounded-[1.9rem] border border-white/10 bg-gradient-to-br from-[#1d5da1] via-[#0b1b35] to-black">
                    <div className="absolute -right-12 top-8 h-44 w-44 rounded-full bg-cyan-300/30 blur-3xl" />
                    <div className="absolute -bottom-8 -left-10 h-44 w-44 rounded-full bg-blue-400/30 blur-3xl" />
                    <div className="absolute left-1/2 top-2.5 h-4 w-16 -translate-x-1/2 rounded-full bg-black" />
                    <div className="absolute inset-x-2 top-[38%] text-center">
                      <Zap className="mx-auto text-cyan-100" size={30} />
                      <p className="mt-3 text-[8px] font-bold uppercase tracking-[.28em] text-blue-100/80 sm:text-[9px]">Power your world</p>
                    </div>
                    <div className="absolute bottom-5 left-1/2 h-1 w-14 -translate-x-1/2 rounded-full bg-white/60" />
                  </div>
                </div>
              </div>
              <div className="absolute bottom-5 left-5 rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 backdrop-blur-xl sm:bottom-7 sm:left-7">
                <p className="text-[9px] uppercase tracking-[.18em] text-slate-400">Make it yours</p>
                <p className="mt-1 text-xs font-bold sm:text-sm">Your next upgrade.</p>
              </div>
              <div className="absolute right-5 top-20 rounded-2xl border border-white/10 bg-slate-950/60 p-3 backdrop-blur-xl sm:right-7 sm:top-24">
                <BatteryCharging className="text-cyan-200" size={22} />
              </div>
              <div className="absolute bottom-8 right-5 rounded-xl border border-white/10 bg-blue-500/20 px-3 py-2 text-[9px] font-semibold text-blue-100 backdrop-blur sm:right-8">Explore the collection</div>
            </div>
          </div>
        </section>

        <section id="benefits" className="grid gap-3 border-y border-white/10 py-6 sm:grid-cols-3 sm:py-8">
          {benefits.map(({ icon: Icon, title, copy }) => (
            <div key={title} className="flex items-center gap-4 px-2 py-2 sm:px-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-500/10 text-blue-300"><Icon size={21} /></span>
              <div><p className="text-sm font-bold text-white">{title}</p><p className="mt-1 text-xs leading-5 text-slate-400">{copy}</p></div>
            </div>
          ))}
        </section>

        <section id="categories" className="py-16 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.24em] text-blue-400 sm:text-xs">Find what you need</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Shop by category</h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-slate-400">Explore the essentials and discover the right device for your everyday life.</p>
            </div>
            <span className="hidden items-center gap-1 text-xs font-semibold text-slate-400 sm:inline-flex">Cell Mart Pro <ArrowUpRight size={14} /></span>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 lg:grid-cols-4">
            {categories.map(({ name, detail, icon: Icon }) => (
              <Link href="/products" key={name} className="group rounded-2xl border border-white/10 bg-[#0c1525] p-3 transition duration-300 hover:-translate-y-1 hover:border-blue-400/40 hover:bg-[#101f35] sm:rounded-3xl sm:p-5">
                <div className="flex aspect-[1.25/1] items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-blue-500/20 via-blue-500/5 to-cyan-300/10 sm:rounded-2xl">
                  <Icon className="text-blue-200 transition duration-300 group-hover:scale-110 group-hover:text-cyan-200" size={42} strokeWidth={1.35} />
                </div>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <div><p className="text-sm font-bold sm:text-base">{name}</p><p className="mt-1 text-[10px] text-slate-500 sm:text-xs">{detail}</p></div>
                  <ArrowUpRight className="shrink-0 text-slate-500 transition group-hover:text-cyan-300" size={17} />
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section id="featured" className="pb-16 sm:pb-20">
          <div className="overflow-hidden rounded-[1.8rem] border border-blue-400/20 bg-[linear-gradient(115deg,rgba(37,99,235,.22),rgba(12,28,52,.96)_55%,rgba(8,145,178,.12))] p-6 sm:rounded-[2.2rem] sm:p-10 lg:p-12">
            <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
              <div className="max-w-2xl">
                <p className="text-[10px] font-bold uppercase tracking-[.24em] text-cyan-200 sm:text-xs">Coming into focus</p>
                <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-4xl">The right device. The right experience.</h2>
                <p className="mt-4 text-sm leading-7 text-slate-300">Browse the live Cell Mart Pro catalogue to explore active products, product details and current prices. The collection updates automatically as the store catalogue is maintained.</p>
                <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-200/10 px-4 py-2 text-[10px] font-bold text-cyan-100 sm:text-xs"><PackageCheck size={15} /> Explore the product catalogue</span>
              </div>
              <div className="hidden h-36 w-36 items-center justify-center rounded-full border border-white/10 bg-white/5 text-blue-200 lg:flex">
                <div className="flex h-24 w-24 items-center justify-center rounded-full border border-blue-300/20 bg-blue-400/10"><Laptop size={42} strokeWidth={1.2} /></div>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-14 grid gap-3 rounded-2xl border border-white/10 bg-white/[.03] p-5 sm:grid-cols-3 sm:p-7">
          <div className="flex items-center gap-3"><BadgeCheck className="text-cyan-300" size={20} /><span className="text-xs font-semibold text-slate-300">A smarter way to shop</span></div>
          <div className="flex items-center gap-3"><ShieldCheck className="text-cyan-300" size={20} /><span className="text-xs font-semibold text-slate-300">Customer-first service</span></div>
          <div className="flex items-center gap-3"><Truck className="text-cyan-300" size={20} /><span className="text-xs font-semibold text-slate-300">Delivery across Sri Lanka</span></div>
        </section>

        <footer className="flex flex-col justify-between gap-3 border-t border-white/10 py-7 text-[10px] text-slate-500 sm:flex-row sm:text-xs">
          <p>© {new Date().getFullYear()} Cell Mart Pro. All rights reserved.</p>
          <p>Technology for everyday life.</p>
        </footer>
      </div>
    </main>
  );
}
