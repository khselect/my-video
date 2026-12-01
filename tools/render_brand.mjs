// Lecture Studio 브랜드 이미지를 SVG 원본에서 PNG로 렌더한다 (Chrome + puppeteer-core).
//   node tools/render_brand.mjs   → studio/assets/lecture-studio-icon.png (512×512),
//                                    studio/assets/lecture-studio-link-logo.png (1734×907),
//                                    studio/assets/youtube-profile-sielain.png (800×800 PNG, 유튜브 프로필은 PNG·정적 GIF만)
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import puppeteer from "puppeteer-core";

const assets = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "studio", "assets");
const chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const jobs = [["lecture-studio-icon", 512, 512, true], ["lecture-studio-link-logo", 1734, 907, false], ["youtube-profile-sielain", 800, 800, false]];

const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ["--no-sandbox"] });
try {
  for (const [name, w, h, transparent] of jobs) {
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    const svg = readFileSync(path.join(assets, `${name}.svg`), "utf8");
    await page.setContent(`<!doctype html><html><body style="margin:0;background:transparent">${svg}</body></html>`);
    await page.screenshot({ path: path.join(assets, `${name}.png`), omitBackground: transparent, clip: { x: 0, y: 0, width: w, height: h } });
    console.log("rendered", name, `${w}×${h}`);
    await page.close();
  }
} finally {
  await browser.close();
}
