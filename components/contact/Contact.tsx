"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { gsap, useIsoLayoutEffect } from "@/lib/animations/gsap";
import { EMPTY, submitEnquiry, validate, type Enquiry } from "@/lib/content/enquiry";
import { Heading } from "../animations/Reveal";
import { scrollToId } from "../animations/SmoothScroll";
import { asset } from "@/lib/utils/asset";

const FIELDS: { k: keyof Enquiry; label: string; type?: string; auto?: string; options?: string[] }[] = [
  { k: "name", label: "Name", auto: "name" }, { k: "email", label: "Email", type: "email", auto: "email" },
  { k: "phone", label: "Phone", type: "tel", auto: "tel" }, { k: "eventType", label: "Event type", options: ["Wedding", "Corporate event", "Private celebration", "Live production", "Other"] },
  { k: "eventDate", label: "Event date", type: "date" }, { k: "guests", label: "Number of guests", type: "number" },
  { k: "location", label: "Location" }, { k: "budget", label: "Budget", options: ["Under ₹5 lakh", "₹5–15 lakh", "₹15–50 lakh", "Above ₹50 lakh", "Not sure yet"] },
  { k: "message", label: "Message" },
];

export function Contact() {
  const root = useRef<HTMLElement>(null);
  const [v, setV] = useState<Enquiry>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Enquiry, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "not-connected" | "error">("idle");
  const [copied, setCopied] = useState(false);

  useIsoLayoutEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(".venue", { clipPath: "inset(14% 12% 14% 12%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: ".scene", start: "top bottom", end: "top top", scrub: true } });
      gsap.timeline({ scrollTrigger: { trigger: ".scene", start: "top top", end: "bottom bottom", scrub: true } })
        .fromTo(".venue img", { scale: 1.18 }, { scale: 1, ease: "none" }, 0)
        .fromTo(".dim", { opacity: 0.1 }, { opacity: 0.82, ease: "none" }, 0)
        .fromTo(".final-cta", { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0 }, 0.35);
    });
    return () => mm.revert();
  }, []);

  const text = () => FIELDS.map((f) => `${f.label}: ${v[f.k]}`).join("\n");
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validate(v); setErrors(err);
    const first = Object.keys(err)[0];
    if (first) { document.getElementById(`f-${first}`)?.focus(); return; }
    setStatus("sending");
    try { setStatus(await submitEnquiry(v)); } catch { setStatus("error"); }
  }
  const change = (k: keyof Enquiry) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const next = { ...v, [k]: e.target.value }; setV(next); setStatus("idle"); setCopied(false);
    if (errors[k]) setErrors({ ...errors, [k]: validate(next)[k] });
  };

  return (
    <section ref={root} id="contact" className="bg-[#0b0a09]">
      <div className="scene relative h-[200svh] motion-reduce:h-[100svh]">
        <div className="venue sticky top-0 h-[100svh] overflow-hidden">
          <img src={asset("/images/shot-hero.jpg")} alt="An illuminated event venue" loading="lazy" className="h-full w-full object-cover" />
          <div className="dim absolute inset-0 bg-black opacity-50" />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <Heading text="Let's create something unforgettable." className="max-w-5xl text-[clamp(2.8rem,8vw,8rem)] drop-shadow-[0_4px_30px_#000]" />
            <div className="final-cta mt-10"><button className="btn bg-black/30" onClick={() => scrollToId("enquiry")}>START PLANNING YOUR EVENT <ArrowRight size={15} /></button></div>
          </div>
        </div>
      </div>
      <form id="enquiry" noValidate onSubmit={onSubmit} className="mx-auto grid max-w-5xl scroll-mt-20 gap-x-12 gap-y-8 px-6 py-28 md:grid-cols-2">
        <h3 className="font-serif text-5xl md:col-span-2">Tell us about your event</h3>
        {FIELDS.map((f) => {
          const common = { id: `f-${f.k}`, name: f.k, value: v[f.k], onChange: change(f.k), className: "field", required: true, "aria-invalid": !!errors[f.k], "aria-describedby": errors[f.k] ? `e-${f.k}` : undefined };
          return (
            <div key={f.k} className={f.k === "message" ? "md:col-span-2" : ""}>
              <label htmlFor={`f-${f.k}`} className="eyebrow">{f.label}</label>
              {f.options ? <select {...common}><option value="">Select…</option>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
                : f.k === "message" ? <textarea {...common} rows={4} /> : <input {...common} type={f.type ?? "text"} autoComplete={f.auto} min={f.type === "number" ? 1 : undefined} />}
              {errors[f.k] && <p id={`e-${f.k}`} className="mt-2 text-sm text-[#e79aa0]">{errors[f.k]}</p>}
            </div>
          );
        })}
        <div className="md:col-span-2">
          <button type="submit" disabled={status === "sending"} className="btn">{status === "sending" ? "SENDING…" : "SEND ENQUIRY"} <ArrowRight size={15} /></button>
          <div role="status" className="mt-6 text-champagne">
            {status === "sent" && <p>Thank you. Your enquiry has been sent.</p>}
            {status === "error" && <p>Sending failed. Your details are still here; please try again.</p>}
            {status === "not-connected" && <div className="border border-gold p-5"><p>Your details are valid, but <strong>this enquiry has not been sent</strong>: online enquiries are not connected yet.</p><button type="button" className="btn mt-4" onClick={() => navigator.clipboard?.writeText(text()).then(() => setCopied(true))}>{copied ? "COPIED" : "COPY MY ENQUIRY"}</button></div>}
          </div>
        </div>
      </form>
    </section>
  );
}
