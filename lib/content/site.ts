// All editable copy lives here. Projects and testimonials are fictional placeholders.
export const NAV = [["experience", "Experience"], ["services", "Services"], ["about", "About"], ["process", "Process"], ["portfolio", "Portfolio"], ["contact", "Contact"]] as const;
export const SERVICES = [
  { id: "weddings", n: "01", title: "Weddings", line: "Drapes part, flowers gather, and the mandap glows.", points: ["Stage & mandap design", "Floral architecture", "Guest experience"], tint: "#75464d" },
  { id: "corporate", n: "02", title: "Corporate Events", line: "Screens wake, light sharpens, the room is ready to listen.", points: ["Conferences & summits", "LED & show control", "Brand environments"], tint: "#2c4577" },
  { id: "private", n: "03", title: "Private Celebrations", line: "Birthdays and anniversaries, composed like a favourite evening.", points: ["Tablescapes", "Balloon & floral installs", "Ambient lighting"], tint: "#8a4a5e" },
  { id: "live", n: "04", title: "Live Productions", line: "Truss, beam and LED, engineered for a crowd.", points: ["Concert staging", "Lighting design", "Technical direction"], tint: "#4a2b6b" },
];
export const PROJECTS = [
  { title: "The Ivory Affair", cat: "Wedding", place: "Chennai", img: "shot-hero", note: "Ivory roses on a gilded arch" },
  { title: "The Grand Assembly", cat: "Corporate Gala", place: "Bengaluru", img: "service-corporate", note: "A cool-lit summit stage" },
  { title: "Midnight in Bloom", cat: "Private Celebration", place: "Kochi", img: "service-private", note: "Blush balloons and candle brass" },
  { title: "The Golden Hour", cat: "Wedding", place: "Mahabalipuram", img: "shot-golden", note: "Marigold-toned florals, champagne silk" },
  { title: "Beyond the Stage", cat: "Live Production", place: "Hyderabad", img: "service-live", note: "Twelve moving heads, three LED walls" },
  { title: "A Night to Remember", cat: "Corporate Event", place: "Coimbatore", img: "shot-gala", note: "An indigo dinner under crystal" },
];
export const PROCESS = [
  { n: "01", title: "Imagine", text: "We listen first: the people, the occasion, the feeling you want guests to leave with. A moodboard takes shape." },
  { n: "02", title: "Design", text: "Floor plans, sightlines and stage drawings turn the mood into measurable decisions." },
  { n: "03", title: "Create", text: "Structures rise, fabric is hung, flowers are conditioned and placed by hand." },
  { n: "04", title: "Celebrate", text: "Cues run, doors open, and you get to be a guest at your own event." },
];
export const QUOTES = [
  { q: "We walked in and forgot it was the same hall we had visited a week earlier.", who: "Ananya & Karthik", what: "Wedding", img: "shot-arch" },
  { q: "Not one cue was late. Our leadership team still talks about the opening.", who: "R. Meenakshi", what: "Annual Gala", img: "shot-chandelier" },
  { q: "They heard one story about my parents and built an entire evening around it.", who: "Farhan S.", what: "40th Anniversary", img: "shot-table" },
];
