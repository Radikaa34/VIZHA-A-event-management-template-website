# VIZHA Events

"Every celebration has a story." A scroll-driven site where an event stage is built in real time.

## Setup
Requires Node 20.9 or newer.

    npm install
    npm run dev        # http://localhost:3000
    npm run build && npm start

## Stack
Next.js (App Router), TypeScript, Tailwind CSS 4, GSAP + ScrollTrigger, Lenis, Three.js, React Three Fiber, Drei, Framer Motion, Lucide.

## Layout
- `components/stage-experience/` 3D stage: Hall, StageStructure, LightingRig, Curtains, FloralInstallation, Chandeliers, Decorations, SceneLights, CameraRig, StageTimeline
- `components/{services,about,process,portfolio,testimonials,contact,footer,navigation,animations}/`
- `lib/content/` editable copy, projects, stage captions, form validation
- `lib/three/` camera shot list, flower geometry, textures, scroll progress

## How the scroll works
One GSAP timeline of duration 1 is pinned and scrubbed. It writes `progress` (0..1). Every 3D element derives its state from that number, so scrolling back reverses the build.

| Progress | Scene |
|---|---|
| 0–.12 | Empty venue |
| .12–.25 | Foundation |
| .25–.38 | Lighting rig |
| .38–.50 | Curtains and backdrop |
| .50–.68 | Florals |
| .68–.82 | Chandeliers and décor |
| .82–.945 | Lighting activation |
| .945–1 | Grand reveal |

## Customising
| Change | File |
|---|---|
| Services, projects, process, testimonials, nav | `lib/content/site.ts` |
| Stage captions and labels | `lib/content/stages.ts` (scene timings live in each component's `at` values) |
| Camera moves | `lib/three/shots.ts` |
| Flower colours and placement | `FloralInstallation.tsx` (`IVORY`, `CLUSTERS`) |
| Curtain colours | `Curtains.tsx` props |
| Light levels | `SceneLights.tsx` |
| Brand colours and fonts | `app/globals.css` |
| Scroll length | `StageTimeline.tsx` (`end`) |

## Enquiry form (not connected)
No backend is included. Without configuration the form validates, says the enquiry was **not sent**, and offers to copy it.
To connect: copy `.env.example` to `.env.local`, set `NEXT_PUBLIC_ENQUIRY_ENDPOINT` to a URL accepting a JSON POST (allow CORS), and rebuild. See `lib/content/enquiry.ts`. Validate and rate-limit on the server too.

## Assets and licensing
- All 3D geometry (flowers, trusses, fixtures, curtains, chandeliers, furniture) is generated in code. Wood, marble and glow textures are drawn on canvas. Reflections use three.js `RoomEnvironment`. No third-party models or HDRs.
- `public/images/*.jpg` are **renders of these 3D scenes, not photographs**. Replace them with real event photography (same filenames) before launch. The reduced-motion / no-WebGL fallback uses `stage-1…8.jpg`.
- Fonts: Cormorant Garamond and Manrope via Fontsource (SIL OFL).
- GSAP is under GreenSock's standard licence; check it fits your use. Lenis is used for smooth scrolling instead of ScrollSmoother.
- Projects, locations and testimonials are fictional. Replace them before publishing.

To regenerate renders (with the site running):

    npm i -D playwright && npx playwright install chromium
    npm run renders

`/studio` is the internal render route; delete `app/studio` for production once you use real photos.

## Responsiveness and performance
- Quality tiers by width and core count: flower density, curtain resolution, particles, fixtures, shadows (high tier only), pixel ratio.
- Mobile: lighter scene, shorter pin, services shown as stills, vertical portfolio.
- Canvases stop rendering off screen. Reduced motion or missing WebGL2 gives a still sequence (`?nowebgl` forces it).

## Known limits
- Models are stylised procedural geometry, not scanned or authored GLB assets. For photoreal florals or furniture, add licensed GLBs in `public/models`.
- Beams and glows are additive geometry and sprites, not true volumetrics or post-process bloom. Curtains are procedural, not a cloth solver.
- Tested in headless Chrome with software rendering. Frame rate on real hardware, Safari, Firefox, physical phones and memory profiling are untested.
