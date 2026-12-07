import { Heading, Motion, Words as WordsInline }
 from "../animations/Reveal";
 import { asset } from "@/lib/utils/asset";

/* eslint-disable @next/next/no-img-element */
const Img = ({ name, alt, ratio }: { name: string; alt: string; ratio: string }) => <img src={asset(`/images/${name}.jpg`)} alt={alt} loading="lazy" className={`w-full object-cover ${ratio}`} />;

export function About() {
  return (
    <section id="about" className="overflow-hidden bg-ivory px-6 py-28 text-charcoal md:px-14 md:py-44">
      <p className="eyebrow mb-8">The art of creating moments</p>
      <Heading text="We believe the smallest details create the biggest memories." className="max-w-6xl text-[clamp(2.6rem,7.4vw,7.4rem)]" />
      <div className="mt-20 grid gap-y-14 md:mt-32 md:grid-cols-12">
        <Motion fx="clip-up" className="md:col-span-7"><Img name="shot-florals" alt="Close view of a floral installation" ratio="aspect-[4/5] md:aspect-[5/6]" /></Motion>
        <div className="md:col-span-4 md:col-start-9 md:pt-40">
          <Motion fx="words"><p className="font-serif text-3xl italic leading-snug">{<WordsInline text="A celebration is not a set. It is a room where people feel something." />}</p></Motion>
          <Motion fx="line" className="my-8 h-px bg-gold" />
          <p className="leading-relaxed text-charcoal/70">VIZHA designs, plans and produces events end to end. We draw every stage before we build it, light it for the faces in the room rather than the camera alone, and keep one team responsible from first sketch to final strike.</p>
          <Motion fx="parallax" speed={90} className="relative z-10 mt-16 md:-ml-48"><Motion fx="clip-iris"><Img name="shot-table" alt="Candlelit table with gold chairs" ratio="aspect-[4/3]" /></Motion></Motion>
        </div>
        <Motion fx="parallax" speed={50} className="md:col-span-8 md:col-start-3 md:-mt-10"><Motion fx="clip-side"><Img name="shot-chandelier" alt="Crystal chandelier above a decorated stage" ratio="aspect-[16/9]" /></Motion></Motion>
      </div>
      <dl className="mt-28 grid gap-10 md:grid-cols-3">
        {[["Story", "Every brief begins with your people and what matters to them."], ["Craft", "Materials, proportion and light, resolved before the truck is loaded."], ["Calm", "A written run-of-show, named owners, and no surprises on the day."]].map(([t, d], i) => (
          <div key={t} style={{ marginTop: `${i * 3}rem` }}><Motion fx="line" className="mb-5 h-px bg-charcoal/30" /><dt className="font-serif text-5xl">{t}</dt><dd className="mt-3 max-w-xs text-sm text-charcoal/70">{d}</dd></div>
        ))}
      </dl>
    </section>
  );
}
