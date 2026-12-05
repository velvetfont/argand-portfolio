// Takes a 1440x810 screenshot of every project in lib/projects.ts
// and saves it to public/projects/<id>.jpg.
//
//   npm run screenshots            all projects
//   npm run screenshots -- 004     one project (or several: 004 009)
//
// First time on a new machine: npx playwright install chromium
// Requires Node 22.18+ (it imports the .ts file directly).

import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";
import { projects } from "../lib/projects.ts";

const SIZE = { width: 1440, height: 810 };
const OUT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "projects");

// Sites whose age gate covers the page: the script answers "Sí" before the capture.
// Cru Cru (004) then asks "tienda o sitio", and the script picks "Sitio".
// Only these ids; nothing is clicked on any other site.
const AGE_GATE_IDS = ["004", "007"];

const ids = process.argv.slice(2);
const unknown = ids.filter((id) => !projects.some((p) => p.id === id));
if (unknown.length) {
  console.error(`Unknown project id: ${unknown.join(", ")}`);
  process.exit(1);
}
const selected = ids.length ? projects.filter((p) => ids.includes(p.id)) : projects;

await mkdir(OUT_DIR, { recursive: true });
const browser = await chromium.launch();
const failed = [];

for (const project of selected) {
  const label = `${project.id} ${project.client} (${project.url})`;
  const context = await browser.newContext({ viewport: SIZE, locale: "es-MX" });
  try {
    const page = await context.newPage();
    const response = await page.goto(project.url, { waitUntil: "domcontentloaded", timeout: 60_000 });
    // An error page is not saved, so a previous good capture is never overwritten.
    if (!response || !response.ok()) throw new Error(`HTTP ${response?.status() ?? "no response"}`);

    // Some sites never go idle, so these waits are allowed to time out.
    await page.waitForLoadState("load", { timeout: 30_000 }).catch(() => {});
    await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});

    // If the button is not found the project fails and the previous capture is kept.
    if (AGE_GATE_IDS.includes(project.id)) {
      const yes = page.getByText(/^\s*s[ií]\s*$/i).filter({ visible: true });
      await yes.click({ timeout: 15_000 });
      await yes.waitFor({ state: "hidden", timeout: 15_000 });
    }
    if (project.id === "004") {
      const site = page.getByText(/^\s*sitio\s*$/i).filter({ visible: true });
      await site.click({ timeout: 15_000 });
      await site.waitFor({ state: "hidden", timeout: 15_000 });
    }

    // Scroll down and back up to trigger lazy-loaded images.
    await page.mouse.wheel(0, SIZE.height * 2);
    await page.waitForTimeout(1500);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    // Give preloaders, sliders and entrance animations time to finish.
    await page.waitForTimeout(6000);

    const png = await page.screenshot();
    await sharp(png)
      .jpeg({ quality: 80, mozjpeg: true })
      .toFile(path.join(OUT_DIR, `${project.id}.jpg`));
    console.log(`OK    ${label} -> ${page.url()}`);
  } catch (error) {
    failed.push(project.id);
    console.log(`FAIL  ${label}: ${error.message.split("\n")[0]}`);
  } finally {
    await context.close();
  }
}

await browser.close();
console.log(`\n${selected.length - failed.length}/${selected.length} captured.`);
if (failed.length) {
  console.log(`Failed: ${failed.join(" ")}`);
  process.exitCode = 1;
}
