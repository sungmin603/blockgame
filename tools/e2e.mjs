import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
const url = "http://127.0.0.1:4173";
const server = spawn(
  "./node_modules/.bin/vite",
  ["--host", "127.0.0.1", "--port", "4173"],
  { stdio: "ignore" },
);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
for (let attempt = 0; attempt < 40; attempt++) {
  try {
    if ((await fetch(url)).ok) break;
  } catch {
    // The server may still be starting; retry until the bounded loop ends.
  }
  await sleep(200);
}
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome",
  args: ["--no-sandbox"],
});
await mkdir("screenshots", { recursive: true });
const errors = [];
const listen = (page) => {
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
};
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  listen(page);
  await page.goto(url);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await sleep(800);
  assert.equal(await page.locator("canvas").count(), 1);
  await page.mouse.click(480, 356);
  await sleep(200);
  await page.mouse.click(180, 150);
  await sleep(300);
  await page.keyboard.down("ArrowRight");
  await sleep(9700);
  await page.keyboard.up("ArrowRight");
  await sleep(700);
  const stage1 = JSON.parse(
    await page.evaluate(() => localStorage.getItem("block-buddy-save-v2")),
  );
  assert(stage1.completedStageIds.includes("stage-1"));
  await page.mouse.click(300, 290);
  await sleep(400);
  assert.equal(await page.locator("canvas").count(), 1);
  const save = {
    ...stage1,
    completedStageIds: ["stage-1", "stage-3", "stage-4"],
    unlockedStageIds: [
      "stage-1",
      "stage-2",
      "stage-3",
      "stage-4",
      "stage-5",
      "stage-6",
    ],
    discoveredNumbers: Array.from({ length: 20 }, (_, index) => index + 1),
    settings: { ...stage1.settings, soundEnabled: false },
  };
  await page.evaluate(
    (value) =>
      localStorage.setItem("block-buddy-save-v2", JSON.stringify(value)),
    save,
  );
  await page.goto(url);
  await sleep(800);
  await page.mouse.click(480, 356);
  await sleep(150);
  await page.mouse.click(480, 150);
  await sleep(250);
  await page.keyboard.down("ArrowRight");
  await sleep(10800);
  await page.keyboard.up("ArrowRight");
  await sleep(500);
  const afterTwo = JSON.parse(
    await page.evaluate(() => localStorage.getItem("block-buddy-save-v2")),
  );
  assert(afterTwo.completedStageIds.includes("stage-2"));
  await page.goto(url);
  await sleep(800);
  await page.mouse.click(480, 356);
  await sleep(150);
  await page.mouse.click(480, 290);
  await sleep(250);
  await page.keyboard.down("ArrowRight");
  await sleep(12000);
  await page.keyboard.up("ArrowRight");
  await sleep(500);
  const afterFive = JSON.parse(
    await page.evaluate(() => localStorage.getItem("block-buddy-save-v2")),
  );
  assert(afterFive.completedStageIds.includes("stage-5"));
  await page.goto(url);
  await sleep(800);
  await page.mouse.click(480, 356);
  await sleep(150);
  await page.mouse.click(780, 290);
  await sleep(250);
  await page.keyboard.down("ArrowRight");
  await sleep(18000);
  await page.keyboard.up("ArrowRight");
  await sleep(500);
  const afterSix = JSON.parse(
    await page.evaluate(() => localStorage.getItem("block-buddy-save-v2")),
  );
  assert(afterSix.completedStageIds.includes("stage-6"));
  await page.screenshot({ path: "screenshots/e2e-desktop.png" });
  const mobile = await browser.newContext({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  });
  const mobilePage = await mobile.newPage();
  listen(mobilePage);
  await mobilePage.goto(url);
  await sleep(800);
  await mobilePage.touchscreen.tap(422, 257);
  await sleep(200);
  await mobilePage.touchscreen.tap(205, 108);
  await sleep(400);
  const cdp = await mobile.newCDPSession(mobilePage);
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [
      { x: 345, y: 360, id: 1 },
      { x: 700, y: 360, id: 2 },
    ],
  });
  await sleep(250);
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  assert.equal(await mobilePage.locator("canvas").count(), 1);
  await mobilePage.screenshot({ path: "screenshots/e2e-mobile.png" });
  await mobile.close();
  const portrait = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  const portraitPage = await portrait.newPage();
  listen(portraitPage);
  await portraitPage.goto(url);
  await sleep(700);
  assert(await portraitPage.locator("#portrait").isVisible());
  await portraitPage.screenshot({ path: "screenshots/e2e-portrait.png" });
  await portrait.close();
  assert.deepEqual(errors, []);
  console.log(
    "E2E passed: Stage 1/2/5/6, retry, mobile multi-touch, portrait, zero browser errors.",
  );
} finally {
  await browser.close();
  server.kill("SIGTERM");
}
