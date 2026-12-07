import { STAGES } from "@/lib/content/stages";
import { asset } from "@/lib/utils/asset";

/** Used for reduced motion and when WebGL is unavailable: the same story as a still sequence. */
export function StageFallback() {
  return (
    <section id="experience" className="bg-[#0b0a09] pt-24 text-ivory">
      {STAGES.map((s, i) => (
        <figure key={s.id} className="mx-auto max-w-6xl px-5 pb-16">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset(`/images/${s.still}.jpg`)} alt={`Stage build, step ${i + 1}: ${s.label.toLowerCase()}`} loading={i ? "lazy" : "eager"} className="aspect-[16/10] w-full object-cover" />
          <figcaption className="mt-4">
            <span className="text-[10px] tracking-[0.3em] text-gold">{String(i + 1).padStart(2, "0")} · {s.label}</span>
            {i === 0 ? <h1 className="mt-2 font-serif text-4xl md:text-6xl">{s.text}</h1> : <p className="mt-2 font-serif text-3xl md:text-5xl">{s.text}</p>}
          </figcaption>
        </figure>
      ))}
      <div className="pb-20 text-center"><p className="mb-6 font-serif text-3xl tracking-[0.25em]">VIZHA EVENTS</p><a href="#services" className="btn">EXPLORE OUR EXPERIENCES</a></div>
    </section>
  );
}
