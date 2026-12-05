"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { NAV } from "@/lib/content/site";
import { ScrollTrigger } from "@/lib/animations/gsap";
import { scrollToId, setScrollLock } from "../animations/SmoothScroll";

export function Nav() {
  const [open, setOpen] = useState(false), [hidden, setHidden] = useState(false), [solid, setSolid] = useState(false);
  useEffect(() => {
    const st = ScrollTrigger.create({ start: 0, end: "max", onUpdate: (s) => {
      const hero = document.getElementById("services")?.getBoundingClientRect().top ?? 1;
      setSolid(hero < 80); setHidden(hero < 0 && s.direction === 1);
    } });
    return () => st.kill();
  }, []);
  useEffect(() => {
    if (!open) return;
    setScrollLock(true);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => { setScrollLock(false); window.removeEventListener("keydown", esc); };
  }, [open]);
  const go = (id: string) => { setOpen(false); setScrollLock(false); requestAnimationFrame(() => scrollToId(id)); };
  const link = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); go(id); };
  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 flex items-center justify-between px-6 py-5 transition-[transform,background-color] duration-700 md:px-14 ${hidden && !open ? "-translate-y-full" : ""} ${solid && !open ? "bg-charcoal/90 text-ivory" : "text-ivory"}`}>
        <a href="#experience" onClick={link("experience")} className="font-serif text-2xl tracking-[0.35em]">VIZHA</a>
        <nav className="hidden gap-9 lg:flex" aria-label="Main">
          {NAV.slice(1).map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={link(id)} className="group relative text-[11px] uppercase tracking-[0.28em]">{label}<span className="absolute -bottom-2 left-0 h-px w-full origin-right scale-x-0 bg-gold transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" /></a>
          ))}
        </nav>
        <button className="lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}>{open ? <X /> : <Menu />}</button>
      </header>
      <AnimatePresence>
        {open && (
          <motion.nav aria-label="Mobile" className="fixed inset-0 z-40 flex flex-col justify-center gap-2 bg-burgundy px-8" initial={{ clipPath: "circle(0% at 92% 5%)" }} animate={{ clipPath: "circle(150% at 92% 5%)" }} exit={{ clipPath: "circle(0% at 92% 5%)" }} transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}>
            {NAV.map(([id, label], i) => (
              <span key={id} className="overflow-hidden"><motion.a href={`#${id}`} onClick={link(id)} className="flex items-baseline gap-4 py-1 font-serif text-5xl" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ delay: 0.25 + i * 0.06, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}><small className="font-sans text-[10px] text-champagne">0{i + 1}</small>{label}</motion.a></span>
            ))}
            <p className="mt-10 font-serif italic text-champagne">Every celebration has a story.</p>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
