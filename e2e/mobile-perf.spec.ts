import { expect, test, chromium, devices } from "@playwright/test";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";

/**
 * MOBILE-3D (phase 021): emulated phone frame time on the home scene. CPU is throttled 4x through CDP; the GPU is the host's,
 * so the numbers are an emulated measurement and never device FPS. Run with MOBILE_PERF_LABEL=baseline|after.
 * MOBILE_PERF_FORCE_PORTRAIT=1 stubs the portrait media query to false, so the scene can be measured in portrait on a build
 * that still gates it off.
 */
const evidence = "artifacts/evidence/mobile-3d-022";
const label = process.env.MOBILE_PERF_LABEL ?? "adhoc";
const SECONDS = 20;

const pct = (sorted: number[], p: number) => sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))]!;

for (const orientation of ["portrait", "landscape"] as const) {
  test(`MOBILE-3D: frame time on an emulated Pixel 7 in ${orientation}`, async () => {
    test.skip(!process.env.MOBILE_PERF_LABEL, "measurement only; set MOBILE_PERF_LABEL");
    test.setTimeout(120_000);
    const browser = await chromium.launch({ channel: "chrome", args: ["--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=d3d11"] });
    const base = devices["Pixel 7"];
    const viewport = orientation === "portrait" ? base.viewport : { width: base.viewport.height, height: base.viewport.width };
    const context = await browser.newContext({ ...base, viewport, screen: viewport });
    if (process.env.MOBILE_PERF_FORCE_PORTRAIT === "1") {
      await context.addInitScript(() => {
        const original = window.matchMedia.bind(window);
        window.matchMedia = (q: string) => (q.includes("max-aspect-ratio: 1/1") ? ({ ...original(q), matches: false } as MediaQueryList) : original(q));
      });
    }
    await context.route("**/api/**", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ state: "asleep", startAvailable: false, runs: [] }) }));
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.goto("/");
    const canvas = page.locator("canvas.scene");
    const on = await page.locator("canvas.scene.on").waitFor({ timeout: 25_000 }).then(() => true, () => false);
    const scene = on ? await canvas.getAttribute("data-scene") : null;
    const gpu = await page.evaluate(() => {
      const gl = document.createElement("canvas").getContext("webgl");
      const ext = gl?.getExtension("WEBGL_debug_renderer_info");
      return ext ? String(gl!.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "unknown";
    });
    let frames: number[] = [];
    if (on) {
      await page.waitForTimeout(3000);
      await page.evaluate(() => {
        const w = window as unknown as { __ft: number[]; __run: boolean };
        w.__ft = []; w.__run = true;
        let last = performance.now();
        const tick = (now: number) => { w.__ft.push(now - last); last = now; if (w.__run) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      });
      const end = Date.now() + SECONDS * 1000;
      let dir = 1;
      while (Date.now() < end) {
        await page.mouse.wheel(0, 240 * dir);
        await page.waitForTimeout(400);
        const atEnd = await page.evaluate(() => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4);
        if (atEnd) dir = -1;
      }
      frames = await page.evaluate(() => { const w = window as unknown as { __ft: number[]; __run: boolean }; w.__run = false; return w.__ft.slice(1); });
    }
    const sorted = [...frames].sort((a, b) => a - b);
    const result = {
      label, orientation, viewport, cpuThrottle: 4, gpu, forcePortrait: process.env.MOBILE_PERF_FORCE_PORTRAIT === "1",
      scene, sceneOn: on, quality: on ? await canvas.getAttribute("data-quality") : null,
      frames: frames.length,
      p50ms: frames.length ? Number(pct(sorted, 50).toFixed(1)) : null,
      p95ms: frames.length ? Number(pct(sorted, 95).toFixed(1)) : null,
      fpsMean: frames.length ? Number((1000 / (frames.reduce((a, b) => a + b, 0) / frames.length)).toFixed(1)) : null,
      measured: new Date().toISOString(), kind: "emulated (Playwright Chrome, CPU 4x, host GPU); not device FPS",
    };
    mkdirSync(evidence, { recursive: true });
    const file = `${evidence}/${label}.json`;
    const all = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
    all[orientation] = result;
    writeFileSync(file, JSON.stringify(all, null, 2));
    await page.screenshot({ path: `${evidence}/${label}-${orientation}.png` });
    await browser.close();
    expect(result).toBeTruthy();
  });
}

test("MOBILE-3D: a portrait phone sees the sign on the stage and reads the card in the panel under it", async ({ browser }) => {
  const context = await browser.newContext({ ...devices["Pixel 7"] });
  await context.route("**/api/**", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ state: "asleep", startAvailable: false, runs: [] }) }));
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("canvas.scene.on")).toBeVisible({ timeout: 25_000 });
  await expect(page.locator("canvas.scene")).toHaveAttribute("data-cards", "flow");
  // Rest on the second stop (its station), then wait for the camera to settle on its sign.
  const second = page.locator("[data-page='home'] section.stop").nth(1);
  const station = await second.evaluate((el) => Number((el as HTMLElement).dataset.stationY));
  await page.evaluate((y) => window.scrollTo(0, y - window.innerHeight / 2), station);
  await page.waitForTimeout(2500);
  mkdirSync(evidence, { recursive: true });
  await page.screenshot({ path: `${evidence}/window-portrait.png` });
  // No card is inert or hidden by the scene in the flow layout.
  const inert = await page.locator(".stop-card").evaluateAll((els) => els.filter((e) => (e as HTMLElement).inert || getComputedStyle(e).opacity === "0").length);
  expect(inert).toBe(0);
  // Read on: further down the card the stage still shows the same sign.
  await page.evaluate(() => window.scrollBy(0, 220));
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${evidence}/card-portrait.png` });
  await context.close();
});
