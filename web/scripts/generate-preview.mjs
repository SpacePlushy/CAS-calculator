import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
:root {
  color-scheme: dark;
  --background: #0b0d10;
  --foreground: #e4f0ff;
  --saber-primary: #ffe81f;
  --saber-secondary: #51e2f5;
}
* {
  box-sizing: border-box;
}
body {
  margin: 0;
  min-height: 100vh;
  font-family: "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px;
  background-color: var(--background);
  background-image:
    radial-gradient(circle at 20% 20%, rgba(255, 255, 255, 0.12) 0, transparent 50%),
    radial-gradient(circle at 80% 30%, rgba(81, 226, 245, 0.08) 0, transparent 45%),
    radial-gradient(circle at 50% 75%, rgba(255, 232, 31, 0.08) 0, transparent 48%),
    linear-gradient(160deg, #05070a 0%, #0b0d10 40%, #111622 100%);
  color: var(--foreground);
}
.holotable {
  width: min(960px, 100%);
  border-radius: 24px;
  border: 1px solid rgba(81, 226, 245, 0.35);
  background: rgba(10, 16, 24, 0.72);
  box-shadow: 0 0 24px rgba(81, 226, 245, 0.25), 0 0 120px rgba(255, 232, 31, 0.12);
  backdrop-filter: blur(18px);
  padding: 48px;
  display: flex;
  flex-direction: column;
  gap: 32px;
}
.heading {
  font-family: "Pathway Gothic One", "Inter", sans-serif;
  font-size: 42px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--saber-primary);
  text-shadow: 0 0 24px rgba(255, 232, 31, 0.35);
  margin: 0;
}
.subheading {
  text-transform: uppercase;
  letter-spacing: 0.4em;
  color: rgba(81, 226, 245, 0.7);
  font-size: 12px;
}
.copy {
  color: rgba(228, 240, 255, 0.85);
  font-size: 16px;
  margin: 0;
}
.input-row {
  display: flex;
  gap: 16px;
}
input {
  flex: 1;
  border-radius: 16px;
  border: 1px solid rgba(148, 163, 184, 0.4);
  background: rgba(15, 23, 42, 0.6);
  color: #f8fafc;
  padding: 14px 18px;
  font-size: 16px;
}
button {
  border-radius: 999px;
  padding: 14px 28px;
  border: 1px solid rgba(255, 232, 31, 0.35);
  background: linear-gradient(120deg, rgba(255, 232, 31, 0.85), rgba(81, 226, 245, 0.85));
  color: #05080c;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  box-shadow: 0 0 16px rgba(255, 232, 31, 0.55), 0 0 36px rgba(81, 226, 245, 0.45);
}
.examples {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 12px;
  color: rgba(148, 163, 184, 0.8);
}
chip {
  display: inline-block;
  border: 1px solid rgba(148, 163, 184, 0.4);
  border-radius: 999px;
  padding: 6px 14px;
  background: rgba(15, 23, 42, 0.7);
  color: rgba(226, 232, 240, 0.9);
}
.section-label {
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: rgba(148, 163, 184, 0.7);
  font-size: 12px;
}
.manifest {
  border: 1px solid rgba(148, 163, 184, 0.4);
  border-radius: 16px;
  background: rgba(15, 23, 42, 0.6);
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.root-chip {
  border-radius: 12px;
  border: 1px solid rgba(81, 226, 245, 0.35);
  background: rgba(8, 47, 73, 0.4);
  padding: 12px 16px;
  color: #e2f0ff;
  display: flex;
  justify-content: space-between;
  gap: 12px;
}
</style>
</head>
<body>
  <div class="holotable">
    <div>
      <div class="subheading">Galactic Computational Suite</div>
      <h1 class="heading">Holotable Equation Solver</h1>
      <p class="copy">Channel your inner Jedi mathematician. Parse, solve, and analyze expressions for x with cinematic polish.</p>
    </div>
    <div>
      <div class="section-label">Enter a transmission</div>
      <div class="input-row" style="margin-top:12px;">
        <input value="x^2 - 5x + 6 = 0" readonly />
        <button>Solve</button>
      </div>
      <div class="examples" style="margin-top:12px;">
        <span>Examples:</span>
        <chip>2x + 3 = 11</chip>
        <chip>x^2 - 5x + 6 = 0</chip>
        <chip>2(x + 3) = 11</chip>
        <chip>-x + 4 = 0</chip>
        <chip>0.5x - 1 = 0</chip>
      </div>
    </div>
    <div class="manifest">
      <div>
        <div class="section-label">Results channel</div>
        <h2 class="heading" style="font-size:32px; margin-top:8px; color: var(--saber-secondary); text-shadow: 0 0 18px rgba(81,226,245,0.45);">Solution manifest</h2>
      </div>
      <div>
        <div class="section-label">Expression</div>
        <p class="copy" style="font-size:18px; margin-top:6px;">x^2 - 5x + 6 = 0</p>
      </div>
      <div style="display:flex; gap:24px;">
        <div>
          <div class="section-label">Degree</div>
          <p class="copy" style="font-size:36px; color: var(--saber-primary);">2</p>
        </div>
        <div>
          <div class="section-label">Coefficients</div>
          <p class="copy" style="margin-top:6px;">c0 = 6 · c1 = -5 · c2 = 1</p>
        </div>
      </div>
      <div>
        <div class="section-label">Roots</div>
        <div class="root-chip">
          <span class="copy" style="font-size:18px;">3</span>
          <span class="section-label" style="letter-spacing:0.15em; color: rgba(226, 232, 240, 0.7);">≈ 3.00000</span>
        </div>
        <div class="root-chip" style="margin-top:8px;">
          <span class="copy" style="font-size:18px;">2</span>
          <span class="section-label" style="letter-spacing:0.15em; color: rgba(226, 232, 240, 0.7);">≈ 2.00000</span>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.setContent(html, { waitUntil: "networkidle" });
await page.waitForTimeout(200);

const outputPath = resolve(__dirname, "../public/preview.png");
await page.screenshot({ path: outputPath, fullPage: true });

await browser.close();

console.log(`Preview written to ${outputPath}`);
