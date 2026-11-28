// Capture all requested drafts in one temporary browser session.
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const [executablePath, output, ...files] = process.argv.slice(2);
const browser = await puppeteer.launch({
  executablePath, headless: true, pipe: true,
  defaultViewport: {width: 1280, height: 720, deviceScaleFactor: 1},
});
try {
  const page = await browser.newPage();
  for (const [index, file] of files.entries()) {
    await page.goto(pathToFileURL(file).href, {waitUntil: 'load'});
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({path: path.join(output, index + '.png')});
  }
} finally {
  await browser.close();
}
