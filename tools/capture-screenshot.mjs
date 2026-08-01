import { chromium } from "playwright";

const url = process.env.GAME_URL ?? "http://127.0.0.1:4173";
const executablePath = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";
const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: ["--no-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
const errors = [];
page.on("console", (message) => {
  if (message.type() === "error") errors.push(message.text());
});
page.on("pageerror", (error) => errors.push(error.message));

await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(2500);
await page.screenshot({ path: "screenshots/title-screen.png" });
await browser.close();

if (errors.length > 0)
  throw new Error(`Browser console errors:\n${errors.join("\n")}`);
console.log(
  "Saved screenshots/title-screen.png with no browser console errors.",
);
