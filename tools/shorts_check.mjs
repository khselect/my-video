#!/usr/bin/env node
// 세로 쇼츠 화면 점검 (tools/scene_check.mjs 의 세로판, 모델 없음). Studio 가 쇼츠 장면 제작 뒤에 돌린다.
//
//   node tools/shorts_check.mjs <work>/film [--scenes s01,s02] [--out <work>/qa/scene_check.json] [--sheet <work>/qa/sheet.jpg]
//
// 완성된 루트(index.html)를 1080×1920 으로 열어 0.25초마다 잰다. 결과 형식은 scene_check.json 과 같다.
//   error : 스크립트 오류·없는 낱말/id · 장면 파일 없음 · DESIGN 줄 없음 · 글자 잘림 · 위 여백/자막 자리 침범 · 글자 겹침 · 글자가 얼굴을 가림 · 그림이 글자를 덮음(1초 이상)
//           · 멈춘 화면(1.5초 넘게) · 움직임 적음 · 인물 안 보임 · 컷 없음(5초 넘는 장면) · 움직이는 사물(live) 없음
//   warn  : 작은 글자(34px 미만) · 자막에 소리로 적은 숫자 · 무작위/타이머
import puppeteer from 'puppeteer-core';
import http from 'node:http';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const film = path.resolve(args.find(a => !a.startsWith('--')) || '.');
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
const out = path.resolve(opt('out') || path.join(film, '..', 'qa', 'scene_check.json'));
const sheet = path.resolve(opt('sheet') || path.join(path.dirname(out), 'sheet.jpg'));
const only = (opt('scenes') || '').split(',').filter(Boolean);
const STEP = 0.25, STILL_SEC = 1.5, STILL_SHARE = 0.004, KEEP = 2, MOVE_MIN = 4.5, QUIET_MAX = 28;   // KEEP: 이만큼 이어서 보여야 문제로 친다(등장하는 순간 제외)
const root = path.join(film, 'index.html');
if (!existsSync(root)) { console.error(`루트가 없습니다: ${root}`); process.exit(2); }
const chrome = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && existsSync(p));
if (!chrome) { console.error('Chrome 을 찾지 못했습니다 — CHROME 환경변수로 경로를 지정하세요'); process.exit(2); }

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const file = path.join(film, decodeURIComponent(req.url.split('?')[0]));
  if (!file.startsWith(film + path.sep) || !existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));

// 브라우저 안: t 초로 옮기고 글자·얼굴 위치를 잰다
function probe(t) {
  for (const c of document.querySelectorAll('#main-root > .clip')) {
    const a = +c.dataset.start, b = a + +c.dataset.duration;
    c.style.display = t >= a - 1e-4 && t < b - 1e-4 ? '' : 'none';
  }
  window.__timelines.main.seek(t, false);
  window.SHORTS.draw(t);
  const seen = el => { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e);
    if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) < 0.35) return false; } return true; };
  const box = r => [r.left, r.top, r.right, r.bottom];
  const hit = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const area = a => Math.max(1, (a[2] - a[0]) * (a[3] - a[1]));
  const out = [];
  const push = (level, kind, key, msg) => out.push({ level, kind, key: kind + key, msg });
  const texts = [];
  for (const el of document.querySelectorAll('#main-root .clip svg text')) {
    const s = el.textContent.trim(); if (!s || !seen(el)) continue;
    const r = el.getBoundingClientRect(); if (r.width < 2) continue;
    const m = el.getScreenCTM(), px = parseFloat(getComputedStyle(el).fontSize) * Math.hypot(m.a, m.b);
    const pad = r.height * .16;   // 글자 상자의 위아래 빈 곳
    texts.push({ s, el, b: [r.left, r.top + pad, r.right, r.bottom - pad], px, mark: s.length === 1 && /[?!✓✗×]/.test(s) });
  }
  for (const el of document.querySelectorAll('#main-root .clip .title')) if (seen(el)) {
    const g = document.createRange(); g.selectNodeContents(el); const r = g.getBoundingClientRect();
    if (r.width) { texts.push({ s: el.textContent.trim(), b: box(r), px: 92, title: 1 });
      if (r.height > 260) push('error', '제목 3줄', '', `제목 '${el.textContent.trim().slice(0, 24)}' 이 두 줄을 넘음 — 한 줄 11자 이내로`); }
  }
  for (const x of texts) {
    const n = `'${x.s.slice(0, 18)}'`, b = x.b, w = b[2] - b[0];
    const vis = (Math.min(1080, b[2]) - Math.max(0, b[0])) / w;
    if (x.mark) continue;
    if (vis <= 0.02 || b[3] < 0 || b[1] > 1920) { x.off = 1; continue; }
    if (vis < 0.97) push('error', '글자 잘림', x.s, `${n} 이 화면 옆으로 잘림 (보이는 비율 ${Math.round(vis * 100)}%) — 컷 구도를 옮기거나 hide 로 숨긴다`);
    if (b[1] < 160) push('error', '위 여백 침범', x.s, `${n} 이 y ${Math.round(b[1])} — 168 아래로`);
    if (b[3] > 1232) push('error', '자막 자리 침범', x.s, `${n} 이 y ${Math.round(b[3])} 까지 내려옴 — 1200 위로 (컷에서 잘려 내려오면 구도를 옮기거나 hide)`);
    if (x.px < 33) push('warn', '작은 글자', x.s, `${n} ${Math.round(x.px)}px (최소 34px)`);
  }
  const T = texts.filter(x => !x.mark && !x.off);
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
    const h = hit(T[i].b, T[j].b);
    if (h > 0.12 * Math.min(area(T[i].b), area(T[j].b))) push('error', '글자 겹침', T[i].s + T[j].s, `'${T[i].s.slice(0, 14)}' ↔ '${T[j].s.slice(0, 14)}'`);
  }
  for (const f of document.querySelectorAll('#main-root .clip .sk-face')) if (seen(f)) {
    const r = box(f.getBoundingClientRect());
    for (const x of T) if ((!x.el || (f.compareDocumentPosition(x.el) & 4)) && hit(x.b, r) > 0.12 * Math.min(area(x.b), area(r))) push('error', '얼굴 겹침', x.s, `'${x.s.slice(0, 18)}' 이 인물 얼굴과 겹침`);
  }
  // 나중에 그린 사물·인물이 글자를 덮는지: 글자 상자 안 점들에서 맨 위에 무엇이 있는지 본다
  for (const x of T) if (x.el) {
    const clip = x.el.closest('.clip'); let all = 0, hid = 0;
    for (let i = 1; i <= 12; i++) for (const q of [.3, .5, .7]) {
      const px = x.b[0] + (x.b[2] - x.b[0]) * (i - .5) / 12, py = x.b[1] + (x.b[3] - x.b[1]) * q;
      if (px < 0 || px > 1079 || py < 0 || py > 1919) continue;
      all++;
      if (document.elementsFromPoint(px, py).some(e => e instanceof SVGGeometryElement && clip.contains(e) && (x.el.compareDocumentPosition(e) & 4) && seen(e)
        && (parseFloat(getComputedStyle(e).fillOpacity) > .5 && getComputedStyle(e).fill !== 'none'))) hid++;
    }
    if (all && hid / all > .2) out.push({ level: 'error', kind: '글자 가림', key: '글자 가림' + x.s, keep: 4, msg: `'${x.s.slice(0, 18)}' 의 ${Math.round(hid / all * 100)}% 를 나중에 그린 그림이 덮음 — 축 이름·이름표는 가리키는 것 옆에 그대로 두고, 덮는 그림이나 인물을 옮긴다` });
  }
  const cap = [...document.querySelectorAll('#captions .cap')].find(c => Number(getComputedStyle(c).opacity) > .5);
  if (cap) {
    const g = document.createRange(); g.selectNodeContents(cap); const r = g.getBoundingClientRect();
    if (r.left < 20 || r.right > 1060) push('error', '자막 넘침', cap.textContent, `자막 '${cap.textContent}' 이 화면보다 넓음`);
    const n = (cap.textContent.match(/[일이삼사오육칠팔구십백천만영]{3,}/) || [])[0];
    if (n && /[십백천만]/.test(n)) push('warn', '소리로 적은 숫자', n, `자막 '${cap.textContent}' — say 로 숫자 표기를 적는다`);
  }
  const face = [...document.querySelectorAll('#main-root .clip .sk-face')].some(f => { if (!seen(f)) return false; const r = f.getBoundingClientRect(); return r.right > 20 && r.left < 1060 && r.bottom > 0 && r.top < 1236; });
  return { out, face };
}

const local = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 19);
const report = { created: local, film, kind: 'shorts', scenes: {}, summary: {} };
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--no-sandbox', '--hide-scrollbars', '--disable-gpu', '--disable-partial-raster'] });
try {
  const page = await browser.newPage(), lab = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920 });
  const logs = [];
  page.on('pageerror', e => logs.push(String(e.message || e)));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) logs.push(m.text()); });
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: '#main-root, #main-root * { pointer-events: auto !important }' });   // elementsFromPoint 가 보게
  await page.bringToFront();
  const data = await page.evaluate(() => ({ scenes: window.STUDIO.scenes, info: (window.SHORTS && window.SHORTS.info) || null, ok: !!(window.__timelines && window.__timelines.main) }));
  // 앞뒤 화면을 작은 그림으로 견준다 (바뀐 칸의 비율)
  await lab.evaluate(() => { window.prev = null; window.cmp = async (url, fresh) => {
    const im = new Image(); im.src = url; await im.decode();
    const c = document.createElement('canvas'); c.width = 135; c.height = 240; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, 135, 240);
    const d = g.getImageData(0, 0, 135, 148).data, now = new Float32Array(135 * 148);   // 자막 위쪽만
    for (let i = 0; i < now.length; i++) now[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11;
    let n = 0; const p = fresh ? null : window.prev; if (p) for (let i = 0; i < now.length; i++) if (Math.abs(now[i] - p[i]) > 12) n++;
    window.prev = now; return p ? n / now.length : 1; }; });
  const rootHtml = readFileSync(root, 'utf8');   // 선택 제작: 아직 루트에 없는 장면은 재지 않는다
  const ids = Object.keys(data.scenes).filter(id => only.length ? only.includes(id) : rootHtml.includes(`scenes/${id}.js`));
  const tiles = [];
  for (const id of ids) {
    const m = data.scenes[id], file = path.join(film, 'scenes', id + '.js'), issues = [];
    const add = (level, kind, msg, at) => { if (!issues.some(x => x.kind === kind && x.msg === msg)) issues.push({ level, kind, msg, ...(at != null ? { at: at.toFixed(1) + '초' } : {}) }); };
    if (!existsSync(file)) add('error', '장면 파일 없음', `scenes/${id}.js 가 없음`);
    else {
      const src = readFileSync(file, 'utf8');
      if (!/\/\/\s*DESIGN:/.test(src)) add('error', 'DESIGN 없음', '장면 파일 맨 위에 // DESIGN: 줄이 없음');
      if (!/\blive\s*\(/.test(src.replace(/^.*const \{.*SK;.*$/gm, ''))) add('error', '움직이는 사물 없음', 'live(…) 로 그린 사물이 하나도 없음 — 사물이 시간에 따라 움직여야 한다');
      if (/Math\.random|setTimeout|setInterval|requestAnimationFrame|https?:\/\//.test(src)) add('error', '무작위·타이머', 'Math.random·타이머·외부 주소는 쓸 수 없음 — t 만의 함수로');
      if (data.ok) {
        const held = new Map(); let still = 0, from = 0, worst = 0, worstAt = 0, faces = 0, n = 0; const moved = [];
        for (let k = 0; k * STEP < m.duration - .05; k++) {
          const at = k * STEP, { out: got, face } = await page.evaluate(probe, m.start + at); got.face = face;
          const now = new Set(got.map(g => g.key));
          for (const key of [...held.keys()]) if (!now.has(key)) held.delete(key);
          for (const g of got) { const h = (held.get(g.key) || 0) + 1; held.set(g.key, h); if (h === (g.keep || KEEP)) { const e = issues.find(x => x.key === g.key); if (!e) issues.push({ ...g, at: (at - STEP * (h - 1)).toFixed(1) + '초' }); } }
          // 필터가 겹친 SVG 는 일부만 다시 칠해져 캡처에 빈칸이 생긴다(렌더는 정상) → 통째로 다시 칠하게 한다
          await page.evaluate(async () => { const r = document.getElementById('main-root'), f = () => new Promise(requestAnimationFrame); r.style.visibility = 'hidden'; await f(); await f(); r.style.visibility = ''; await f(); });
          const shot = await page.screenshot({ type: 'jpeg', quality: 70, encoding: 'base64' });
          const share = await lab.evaluate((u, f) => window.cmp(u, f), 'data:image/jpeg;base64,' + shot, k === 0);
          n++; if (got.face) faces++; if (k) moved.push(share);
          if (share < STILL_SHARE) { if (!still) from = at - STEP; still += STEP; if (still > worst) { worst = still; worstAt = from; } } else still = 0;
          if ([.12, .5, .88].some(f => Math.abs(at - Math.round(m.duration * f / STEP) * STEP) < 1e-6)) tiles.push({ id, at, shot });
        }
        if (worst > STILL_SEC) add('error', '멈춘 화면', `${worst.toFixed(1)}초 동안 화면이 거의 멈춤 — 사물·인물의 움직임을 이 구간까지 잇는다`, worstAt);
        const avg = moved.reduce((a, b) => a + b, 0) / Math.max(1, moved.length) * 100, quiet = moved.filter(v => v < .01).length / Math.max(1, moved.length) * 100;
        if (avg < MOVE_MIN || quiet > QUIET_MAX) add('error', '움직임 적음', `바뀌는 면적 평균 ${avg.toFixed(1)}% (${MOVE_MIN}% 이상) · 거의 멈춘 때 ${Math.round(quiet)}% (${QUIET_MAX}% 이하) — KIT.md '움직임 세 겹'의 바탕 움직임을 넣는다`);
        if (faces / n < .3) add('error', '인물 안 보임', `인물 얼굴이 장면의 ${Math.round(faces / n * 100)}% 에서만 보임 — 30% 이상`);
        const cuts = data.info && data.info.cuts ? data.info.cuts[id] || 0 : 0;
        if (m.duration > 5 && cuts < 1) add('error', '컷 없음', `${m.duration.toFixed(1)}초 장면에 컷이 없음 — shots 로 1~2번 나눈다`);
        report.scenes[id] = { mode: `컷 ${cuts + 1}`, move: +avg.toFixed(1), quiet: Math.round(quiet), issues };
      }
    }
    report.scenes[id] = report.scenes[id] || { mode: null, issues };
    for (const l of [...new Set(logs)]) {
      const own = (l.match(/\[scene (\w+)\]/) || [])[1], byFile = (l.match(/scenes\/(\w+)\.js/) || [])[1];
      if (own === id || byFile === id) add('error', '스크립트 오류', l.slice(0, 260));
    }
    issues.forEach(x => { delete x.key; delete x.keep; });
    const ne = issues.filter(i => i.level === 'error').length, nw = issues.length - ne;
    console.log(`${id} ${report.scenes[id].mode || '?'} · 움직임 ${report.scenes[id].move ?? '-'}% · 멈춤 ${report.scenes[id].quiet ?? '-'}%  ${ne ? `✕ ${ne}` : '✓'}${nw ? ` · 주의 ${nw}` : ''}`);
  }
  const loose = [...new Set(logs)].filter(l => !/\[scene \w+\]|scenes\/\w+\.js/.test(l));
  if ((loose.length || !data.ok) && ids.length) report.scenes[ids[0]].issues.push({ level: 'error', kind: '스크립트 오류', msg: (loose[0] || '타임라인이 만들어지지 않음').slice(0, 260) });
  mkdirSync(path.dirname(out), { recursive: true });
  if (tiles.length) {   // 장면마다 세 시점을 모은 대표 화면 한 장
    const cols = 6, rows = Math.ceil(tiles.length / cols);
    await lab.setViewport({ width: cols * 270, height: rows * 510 });
    await lab.setContent(`<body style="margin:0;background:#222;color:#fff;font:700 20px sans-serif;display:grid;grid-template-columns:repeat(${cols},270px)">${tiles.map(t => `<div style="height:510px"><div style="height:30px;line-height:30px;text-align:center">${t.id} · ${t.at.toFixed(1)}초</div><img width="268" height="476" src="data:image/jpeg;base64,${t.shot}"></div>`).join('')}`);
    await lab.screenshot({ path: sheet, type: 'jpeg', quality: 85 });
  }
} finally { await browser.close(); server.close(); }
const all = Object.values(report.scenes), bad = Object.keys(report.scenes).filter(k => report.scenes[k].issues.some(i => i.level === 'error'));
const count = lv => all.reduce((n, s) => n + s.issues.filter(i => i.level === lv).length, 0);
const modes = {}; for (const s of all) { const k = s.mode || '?'; modes[k] = (modes[k] || 0) + 1; }
report.summary = { scenes: all.length, error_scenes: bad, errors: count('error'), warns: count('warn'), modes };
writeFileSync(out, JSON.stringify(report, null, 1));
writeFileSync(out.replace(/\.json$/, '.md'), [`# 세로 쇼츠 화면 점검 (${local.replace('T', ' ')})`, '', `장면 ${all.length} · 오류 ${report.summary.errors}(${bad.length}장면) · 주의 ${report.summary.warns}`, '',
  ...Object.entries(report.scenes).flatMap(([id, s]) => [`## ${id} (${s.mode || '?'} · 움직임 ${s.move ?? '-'}% · 거의 멈춤 ${s.quiet ?? '-'}%)`, ...(s.issues.length ? s.issues.map(i => `- ${i.level === 'error' ? '✕' : '△'} ${i.kind}${i.at ? ` @${i.at}` : ''}: ${i.msg}`) : ['- 문제 없음']), ''])].join('\n') + '\n');
console.log(`\n점검 끝: 장면 ${all.length} · 오류 ${report.summary.errors}(${bad.join(', ') || '없음'}) · 주의 ${report.summary.warns} → ${out}`);
process.exit(process.exitCode || 0);   // 남은 keep-alive 연결이 프로세스를 붙잡아 Studio 작업이 끝나지 않는 일을 막는다
