export type Enquiry = { name: string; email: string; phone: string; eventType: string; eventDate: string; guests: string; location: string; budget: string; message: string };
export const EMPTY: Enquiry = { name: "", email: "", phone: "", eventType: "", eventDate: "", guests: "", location: "", budget: "", message: "" };

export function validate(v: Enquiry): Partial<Record<keyof Enquiry, string>> {
  const e: Partial<Record<keyof Enquiry, string>> = {};
  const today = new Date(); const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  if (v.name.trim().length < 2) e.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = "Please enter a valid email address.";
  const digits = v.phone.replace(/\D/g, "");
  if (!/^[+\d\s()-]+$/.test(v.phone) || digits.length < 8 || digits.length > 15) e.phone = "Please enter a valid phone number.";
  if (!v.eventType) e.eventType = "Choose an event type.";
  if (!v.eventDate || v.eventDate < iso) e.eventDate = "Choose a date from today onwards.";
  const g = Number(v.guests);
  if (!Number.isInteger(g) || g < 1 || g > 100000) e.guests = "Enter a guest count of 1 or more.";
  if (v.location.trim().length < 2) e.location = "Where will the event be?";
  if (!v.budget) e.budget = "Choose a budget range.";
  if (v.message.trim().length < 10) e.message = "Tell us a little more (10 characters or more).";
  return e;
}

/**
 * INTEGRATION POINT. Set NEXT_PUBLIC_ENQUIRY_ENDPOINT to a URL that accepts a JSON POST.
 * With no endpoint configured, nothing is sent and the UI says so.
 */
export async function submitEnquiry(v: Enquiry): Promise<"sent" | "not-connected"> {
  const url = process.env.NEXT_PUBLIC_ENQUIRY_ENDPOINT;
  if (!url) return "not-connected";
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
  if (!res.ok) throw new Error(`Enquiry endpoint returned ${res.status}`);
  return "sent";
}
