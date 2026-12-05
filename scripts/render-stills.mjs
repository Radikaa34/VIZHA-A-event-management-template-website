// Renders the placeholder imagery from the site's own 3D scenes. Start the dev/prod server first.
// Needs Playwright:  npm i -D playwright && npx playwright install chromium
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH ?? "playwright");
const base = process.env.BASE_URL ?? "http://localhost:3000";
const jobs = [
  ...[0.05, 0.25, 0.38, 0.5, 0.68, 0.82, 0.91, 1].map((p, i) => [`stage-${i + 1}`, `p=${p}`]),
  ...["weddings", "corporate", "private", "live"].map((s) => [`service-${s}`, `service=${s}&p=1`]),
  ...["hero", "golden", "gala", "florals", "arch", "table", "chandelier"].map((s) => [`shot-${s}`, `shot=${s}&p=1`]),
];
const only = process.argv[2];
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
page.on("pageerror", (e) => console.log("PAGEERROR", e.message));
for (const [name, query] of jobs) {
  if (only && !name.includes(only)) continue;
  await page.goto(`${base}/studio?${query}`);
  await page.waitForFunction(() => document.title === "ready", null, { timeout: 240000 });
  await page.addStyleTag({ content: "nextjs-portal,.loader,.cursor-dot,.cursor-ring,header{display:none!important}" });
  await page.screenshot({ path: `public/images/${name}.jpg`, type: "jpeg", quality: 82 });
  console.log("rendered", name);
}
await browser.close();
