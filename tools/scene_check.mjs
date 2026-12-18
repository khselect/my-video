#!/usr/bin/env node
// 장면 점검 (Studio 가 장면 제작 뒤에 돌린다 — 모델이 스냅샷을 보며 하던 기계적 검사를 대신한다. docs/TOKEN_SAVING.md)
//
//   node tools/scene_check.mjs <work>/film [--scenes s01,s02] [--out <work>/qa/scene_check.json]
//
// 장면 파일 하나씩 브라우저(puppeteer-core + Chrome)로 열어 장면 길이의 15·50·85% 시점을 재고, 결과를 JSON·Markdown 으로 쓴다.
//   error : 스크립트 오류 · 글자 상자 겹침 · 화면 밖 글자 · DESIGN 줄 없음 · 직접 그린 <polygon> · 빈 타일 반복(rev.3.1)
//           · 떠 있는 선 (곧은 막대 모양 선의 양 끝이 글자·도형·상자·다른 선 어디에도 40px 안으로 닿지 않고, 보이는 동안 내내 그렇다 — 뜻 없는 막대)
//           · 다른 장면 간섭 (장면 스크립트가 문서 전체에서 찾은 이름이 다른 장면의 요소와도 맞음 — 장면 하나만 열면 멀쩡하고 이어 붙인 영상에서만 깨진다)
//   warn  : 22px 미만 글자 · 이름표가 도형에서 40px 넘게 떨어짐 · 이름표 없는 블록 · 장면 파일에 FX·대본·단어 시각 복사
//   summary.ratio : 방식 비율. --want-3d 30,60 이면 3D 가 그 범위를 벗어날 때 summary.ratio_warn
// error 가 있는 장면만 Studio 가 제작 도구에 '고치기'로 다시 맡긴다.
import puppeteer from 'puppeteer-core';
import http from 'node:http';
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const film = path.resolve(args.find(a => !a.startsWith('--')) || '.');
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
const out = path.resolve(opt('out') || path.join(film, '..', 'qa', 'scene_check.json'));
const only = (opt('scenes') || '').split(',').filter(Boolean);
const shots = opt('shots');   // 시점별 화면 저장 폴더 (확인용)
const want3d = (opt('want-3d') || '').split(',').map(Number).filter(n => !Number.isNaN(n));   // [최소 %, 최대 %]
const LABEL_GAP = 40, MIN_FONT = 22, OVERLAP = 0.2;

const compDir = path.join(film, 'compositions');
if (!existsSync(compDir)) { console.error(`장면 폴더가 없습니다: ${compDir}`); process.exit(2); }
const ids = readdirSync(compDir).filter(f => /^s\d+\.html$/.test(f)).map(f => f.slice(0, -5)).sort()
  .filter(id => !only.length || only.includes(id));
const chrome = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && existsSync(p));
if (!chrome) { console.error('Chrome 을 찾지 못했습니다 — CHROME 환경변수로 경로를 지정하세요'); process.exit(2); }

// 루트 index.html 의 <head> 와 같은 순서로 공용 파일을 불러오는 점검용 페이지
const rootHtml = readFileSync(path.join(film, 'index.html'), 'utf8');
const headTags = (rootHtml.match(/<link[^>]+stylesheet[^>]*>|<script src="[^"]+"><\/script>/g) || []).join('\n');
const harness = `<!doctype html><html lang="ko"><head><meta charset="utf-8">${headTags}
<style>html,body{margin:0;width:1920px;height:1080px;overflow:hidden}</style></head><body><div id="host"></div>
<script>
window.__load = async id => {
  const html = await (await fetch('compositions/' + id + '.html')).text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const tpl = doc.querySelector('template');
  const frag = (tpl ? tpl.content : doc.body).cloneNode(true);
  const scripts = [...frag.querySelectorAll('script')]; scripts.forEach(s => s.remove());
  document.getElementById('host').appendChild(frag);
  await document.fonts.ready;
  // 스크립트가 도는 동안 문서 전체 검색(GSAP 에 문자열로 준 대상 포함)을 적어 둔다 → 다른 장면 간섭 판정
  const seen = window.__global = new Set();
  const all = document.querySelectorAll.bind(document), one = document.querySelector.bind(document), byId = document.getElementById.bind(document);
  document.querySelectorAll = q => { seen.add(String(q)); return all(q); };
  document.querySelector = q => { seen.add(String(q)); return one(q); };
  document.getElementById = q => { seen.add('#' + CSS.escape(q)); return byId(q); };
  for (const s of scripts) { const n = document.createElement('script'); n.textContent = s.textContent; document.body.appendChild(n); }
  delete document.querySelectorAll; delete document.querySelector; delete document.getElementById;
  return !!(window.__timelines && window.__timelines[id]);
};
</script></body></html>`;

const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/__check.html') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return res.end(harness); }
  const file = path.join(film, url);
  if (!file.startsWith(film) || !existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': (types[path.extname(file)] || 'application/octet-stream') + '; charset=utf-8' });
  res.end(readFileSync(file));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

// 브라우저 안에서 도는 측정 (한 시점)
function measure({ LABEL_GAP, MIN_FONT, OVERLAP, final, items = '' }) {
  const W = 1920, H = 1080, issues = [], lineState = [];
  const shown = el => { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.35) return false; } return true; };
  const ownText = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  const name = el => (el.id ? '#' + el.id : el.tagName.toLowerCase() + (el.classList.length ? '.' + [...el.classList].join('.') : ''))
    + (el.textContent.trim() ? ` '${el.textContent.trim().slice(0, 18)}'` : '');
  const host = document.getElementById('host');
  const texts = [...host.querySelectorAll('*')].filter(el => !(el instanceof SVGElement) && ownText(el) && shown(el))
    .map(el => ({ el, r: el.getBoundingClientRect() })).filter(o => o.r.width > 1 && o.r.height > 1);
  for (const { el, r } of texts) {
    if (r.left < -2 || r.top < -2 || r.right > W + 2 || r.bottom > H + 2) issues.push({ level: 'error', kind: '화면 밖', msg: `${name(el)} 이 화면 밖 (${Math.round(r.left)},${Math.round(r.top)}–${Math.round(r.right)},${Math.round(r.bottom)})` });
    const px = parseFloat(getComputedStyle(el).fontSize) * (r.height / (el.offsetHeight || r.height));
    const cardSmall = el.matches('.quote .meta b, .pill .kick');   // 카드 CSS 가 정한 작은 배지·윗줄
    if (px < MIN_FONT - 0.5 && !cardSmall) issues.push({ level: 'warn', kind: '작은 글자', msg: `${name(el)} ${px.toFixed(0)}px (최소 ${MIN_FONT}px)` });
  }
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const A = texts[i], B = texts[j];
    if (A.el.contains(B.el) || B.el.contains(A.el)) continue;
    if (A.el.closest('[data-layout-allow-overlap]') || B.el.closest('[data-layout-allow-overlap]')) continue;
    const w = Math.min(A.r.right, B.r.right) - Math.max(A.r.left, B.r.left), h = Math.min(A.r.bottom, B.r.bottom) - Math.max(A.r.top, B.r.top);
    if (w <= 0 || h <= 0) continue;
    const small = Math.min(A.r.width * A.r.height, B.r.width * B.r.height);
    if (w * h > OVERLAP * small && w * h > 150) issues.push({ level: 'error', kind: '글자 겹침', msg: `${name(A.el)} ↔ ${name(B.el)} (${Math.round(w)}×${Math.round(h)}px)` });
  }
  // 떠 있는 선: 선(채움 없는 path·line·polyline)의 양 끝이 글자·채운 도형·상자 테두리 어디에도 40px 안으로 닿지 않으면 뜻 없는 막대
  {
    const near = (p, r, edge) => {
      const dx = Math.max(0, r.left - p.x, p.x - r.right), dy = Math.max(0, r.top - p.y, p.y - r.bottom);
      if (!edge || dx || dy) return Math.hypot(dx, dy);
      return Math.min(p.x - r.left, r.right - p.x, p.y - r.top, r.bottom - p.y);   // 상자 안쪽이면 테두리까지 거리
    };
    const anchors = [];
    const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
    for (let n; (n = walker.nextNode());) {
      if (!n.textContent.trim() || !shown(n.parentElement)) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const r of rg.getClientRects()) if (r.width > 1) anchors.push({ r, edge: false });
    }
    for (const el of host.querySelectorAll('rect, circle, ellipse, polygon, path, img, image')) {
      if (!shown(el)) continue;
      if (el instanceof SVGElement && el.tagName !== 'image') { const cs = getComputedStyle(el);
        if (cs.fill === 'none' || Number(cs.fillOpacity) === 0) continue; }
      const r = el.getBoundingClientRect(); if (r.width > 1 || r.height > 1) anchors.push({ r, edge: false });
    }
    for (const el of host.querySelectorAll('div, span, b, section, figure')) {
      const cs = getComputedStyle(el), r = el.getBoundingClientRect();
      const boxed = (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') || parseFloat(cs.borderTopWidth) > 0
        || parseFloat(cs.borderBottomWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0;
      if (boxed && shown(el) && r.width * r.height < 0.6 * W * H && r.width > 1 && r.height > 1) anchors.push({ r, edge: true });
    }
    const lines = [...host.querySelectorAll('svg path, svg line, svg polyline')].map((ln, idx) => ({ ln, idx })).filter(({ ln }) => {
      if (!shown(ln) || ln.classList.contains('arrow-head') || ln.closest('.prop')) return false;   // 사물 그림(CK.prop) 속 선은 관계선이 아님
      const cs = getComputedStyle(ln);
      return cs.stroke !== 'none' && parseFloat(cs.strokeWidth) > 0 && (cs.fill === 'none' || Number(cs.fillOpacity) === 0);
    });
    const pts = ({ ln }, from, to) => {   // 선 위 점 (화면 좌표), from~to 길이 구간을 6px 간격으로
      const m = ln.getScreenCTM(), out = [];
      for (let l = Math.max(0, from); l <= to; l += 6) { const p = ln.getPointAtLength(l); out.push(new DOMPoint(p.x, p.y).matrixTransform(m)); }
      return out;
    };
    for (const o of lines) { try { o.len = o.ln.getTotalLength(); } catch (e) { o.len = 0; } }
    const bar = ({ ln }) => { const r = ln.getBoundingClientRect(); return Math.min(r.width, r.height) < 12; };   // 곧은 막대만 (윤곽 그림은 제외)
    for (const o of lines) if (o.len >= 24 && o.ln.getScreenCTM() && bar(o)) {
      // 다른 선도 닿을 대상 (가지선 → 줄기선)
      const others = lines.filter(x => x !== o && x.len > 0 && x.ln.getScreenCTM()).flatMap(x => pts(x, 0, x.len)).map(p => ({ r: { left: p.x, right: p.x, top: p.y, bottom: p.y }, edge: false }));
      const touch = seg => seg.some(p => [...anchors, ...others].some(a => near(p, a.r, a.edge) <= LABEL_GAP));
      const head = pts(o, 0, Math.min(60, o.len)), tail = pts(o, Math.max(0, o.len - 60), o.len);   // 끝 60px (화살촉을 한 path 에 그린 경우 포함)
      const loose = !touch(head) && !touch(tail);
      const a0 = head[0], a1 = tail[tail.length - 1];
      lineState.push({ key: o.idx, loose, msg: `${name(o.ln)} 길이 ${Math.round(o.len)}px (${Math.round(a0.x)},${Math.round(a0.y)})–(${Math.round(a1.x)},${Math.round(a1.y)}) — 양 끝이 글자·도형·상자·다른 선 어디에도 닿지 않음 (뜻 없는 막대). 잇는 대상이 없으면 지운다` });
    }
  }
  if (final) {
    // 이름표: SVG 도형(data-target) 은 안에 글자가 있거나, 같은 data-target 의 HTML 글자가 40px 안에 있어야 한다
    const dist = (a, b) => Math.hypot(Math.max(0, a.left - b.right, b.left - a.right), Math.max(0, a.top - b.bottom, b.top - a.bottom));
    for (const g of host.querySelectorAll('svg [data-target]')) {
      if (!shown(g) || g.querySelector('text')) continue;
      const t = g.getAttribute('data-target'), r = g.getBoundingClientRect();
      if (r.width < 2 || g.tagName === 'path' || g.tagName === 'line') continue;   // 연결선은 도형이 아니라 관계
      const labels = [...host.querySelectorAll(`[data-target="${CSS.escape(t)}"]`)].filter(el => !(el instanceof SVGElement) && shown(el) && el.textContent.trim());
      if (!labels.length) { issues.push({ level: 'warn', kind: '이름표 없음', msg: `블록 data-target="${t}" 에 같은 data-target 의 이름표가 없음` }); continue; }
      const d = Math.min(...labels.map(l => dist(r, l.getBoundingClientRect())));
      if (d > LABEL_GAP) issues.push({ level: 'warn', kind: '이름표 거리', msg: `블록 "${t}" 와 이름표 사이 ${Math.round(d)}px (기준 ${LABEL_GAP}px)` });
    }
    // data-target 도 글자도 없는 블록 (바닥 판·그림자·강조 덧그림 제외)
    const labelled = g => { for (let e = g; e && e.tagName.toLowerCase() !== 'svg'; e = e.parentElement) {
      if (e.hasAttribute('data-target') || e.classList.contains('floor') || e.classList.contains('hi-ov') || e.classList.contains('prop')) return true;
      if (e !== g && e.querySelector('text')) return true; } return false; };   // 타일 = 블록 g + 윗면 글자를 감싼 g
    const bare = [...host.querySelectorAll('svg g')].filter(g => g.querySelector(':scope > polygon') && shown(g) && !labelled(g));
    if (bare.length) issues.push({ level: 'warn', kind: '이름표 없는 블록', msg: `data-target·윗면 글자가 없는 블록 ${bare.length}개` });
    // 빈 타일 반복 (rev.3.1): 같은 크기의 납작한 타일이 3개 이상인데 윗면 글자도 사물 그림(CK.prop)도 없음 — 사례·분류가 구분되지 않는 큐브 나열
    const props = [...host.querySelectorAll('svg .prop')].filter(shown).map(p => p.getBoundingClientRect());
    const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const blank = [...host.querySelectorAll('svg g[data-target]')].filter(g => shown(g) && g.querySelector('polygon') && !g.querySelector('text'))
      .map(g => ({ t: g.getAttribute('data-target'), r: g.getBoundingClientRect() }))
      .filter(({ r }) => r.height > 8 && r.width / r.height > 1.15 && !props.some(p => hit(p, r)));
    // 나란히 놓인 타일만 센다 — 겹쳐 쌓은 판(3D-B 층·우선순위 더미)은 빈 판이 뜻이므로 제외
    const apart = blank.filter(a => !blank.some(b => b !== a && hit(a.r, b.r)));
    const bySize = {};
    for (const b of apart) { const k = `${Math.round(b.r.width / 6)}x${Math.round(b.r.height / 6)}`; (bySize[k] = bySize[k] || []).push(b.t); }
    for (const ts of Object.values(bySize)) if (ts.length >= 3)
      issues.push({ level: 'error', kind: '빈 타일 반복', msg: `같은 모양 빈 타일 ${ts.length}개 (${ts.slice(0, 6).join(', ')}) — 사물·사례·분류면 타일마다 CK.propTile(v, x, y, 이름, tone, attrs) 로 다른 그림을 얹고 이름표는 K.pinOver 로(KIT.md 사물 그림), 순서·번호만 뜻하면 윗면에 번호를 쓴다` });
    // 직접 조립한 사물 (rev.3.1): 장면 항목이 그림 목록의 사물인데, 이름표 붙은 도형을 그림(CK.prop) 없이 블록 2개 이상으로 쌓아 만듦
    const words = (window.CK && CK.PROP_WORDS) || {};
    const want = Object.keys(words).filter(k => words[k].some(w => items.includes(w)));
    if (want.length) {
      const blocks = g => [...g.querySelectorAll('g')].filter(b => b.querySelector(':scope > polygon')
        && !b.closest('.hi-ov') && !b.closest('.floor') && !b.closest('.prop')).length;
      const built = [...host.querySelectorAll('svg g[data-target]')].filter(g => shown(g) && !g.querySelector('text')
        && !g.querySelector('.prop') && !props.some(p => hit(p, g.getBoundingClientRect())) && blocks(g) >= 2)
        .map(g => g.getAttribute('data-target'));
      if (built.length)
        issues.push({ level: 'error', kind: '직접 조립한 사물', msg: `블록을 쌓아 만든 사물 ${built.length}개 (${[...new Set(built)].slice(0, 6).join(', ')}) — 키트 그림이 있다: ${want.join(', ')}. CK.propTile(v, x, y, 이름, tone, attrs) 로 바꾸고 이름표는 K.pinOver 로(KIT.md 사물 그림). 위치·크기 관계가 뜻이면 바닥 판 위 propTile 을 그 자리에 둔다` });
    }
  }
  return { issues, lineState };
}

const browser = await puppeteer.launch({ executablePath: chrome, headless: true, protocolTimeout: 60000, args: ['--force-device-scale-factor=1'] });
const local = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 19);   // 이 PC 시각
const report = { created: local, film, scenes: {}, summary: {} };
try {
  const page = await browser.newPage();
  const globals = {}, dom = {};   // 장면 → 문서 전체에서 찾은 이름, 장면 → 화면 HTML (다른 장면 간섭 판정용)
  await page.setViewport({ width: 1920, height: 1080 });
  for (const id of ids) {
    const src = readFileSync(path.join(compDir, id + '.html'), 'utf8');
    const issues = [];
    const design = src.match(/\/\/\s*DESIGN:([^\n]*)/);
    const mode = design && (design[1].match(/mode=([^\s(·]+)/) || [])[1];
    if (!design) issues.push({ level: 'error', kind: 'DESIGN 없음', msg: '장면 파일 맨 위에 // DESIGN: 줄이 없음 (메모 0절)' });
    if (/<polygon/i.test(src)) issues.push({ level: 'error', kind: '직접 그린 블록', msg: '<polygon> 을 직접 썼음 — 블록은 iso.js 로만' });
    if (/const FX\s*=\s*\{/.test(src)) issues.push({ level: 'warn', kind: 'FX 복사', msg: 'FX 상수를 장면에 복사했음 — 키트(CK.FX)에 있음' });
    if (/const (WORDS|NARR)\s*=/.test(src)) issues.push({ level: 'warn', kind: '대본 복사', msg: '대본·단어 시각을 장면에 복사했음 — studio.js 에 있음' });
    const errors = [];
    page.removeAllListeners('pageerror'); page.removeAllListeners('console');
    page.on('pageerror', e => errors.push(String(e.message || e)));
    page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errors.push(m.text()); });
    await page.goto(base + '/__check.html', { waitUntil: 'load' });
    let ok = false;
    try { ok = await page.evaluate(id => window.__load(id), id); } catch (e) { errors.push(String(e.message || e)); }
    if (ok) {
      globals[id] = await page.evaluate(() => [...window.__global]);
      dom[id] = await page.evaluate(() => document.getElementById('host').innerHTML);
      const dur = await page.evaluate(id => window.__timelines[id].duration(), id);
      const scene = Number((src.match(/duration:\s*([\d.]+)/) || [])[1]) || dur;
      const lineSeen = new Map();   // 선 → 보인 시점마다 떠 있었나 (보이는 동안 늘 떠 있어야 오류: 이름이 나중에 붙는 가지선은 통과)
      for (const [k, frac] of [['15%', .15], ['50%', .5], ['85%', .85]]) {
        const t = Math.min(dur, scene * frac);
        await page.evaluate((id, t) => { window.__timelines[id].seek(t, false); }, id, t);   // 타임라인 객체를 돌려주면 직렬화하다 멈춘다
        const { issues: got, lineState } = await page.evaluate(measure, { LABEL_GAP, MIN_FONT, OVERLAP, final: k === '85%', items: (design && (design[1].match(/items=\[([^\]]*)\]/) || [])[1]) || '' });
        for (const l of lineState) { const x = lineSeen.get(l.key) || { loose: true, at: [] }; x.loose = x.loose && l.loose; x.at.push(k); x.msg = l.msg; lineSeen.set(l.key, x); }
        if (shots) { mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, `${id}-${k.replace('%', '')}.png`) }); }
        for (const g of got) if (!issues.some(x => x.msg === g.msg)) issues.push({ ...g, at: k });
      }
      for (const x of lineSeen.values()) if (x.loose) issues.push({ level: 'error', kind: '떠 있는 선', msg: x.msg, at: x.at.join('·') });
    } else if (!errors.length) errors.push('장면 타임라인이 등록되지 않음 (window.__timelines)');
    for (const e of [...new Set(errors)].slice(0, 3)) issues.push({ level: 'error', kind: '스크립트 오류', msg: e.slice(0, 240) });
    report.scenes[id] = { mode: mode || null, issues };
  }
  // 다른 장면 간섭: 이어 붙인 영상에서는 모든 장면이 한 문서에 있다. 점검 대상이 아니거나 열리지 않은 장면은 파일의 HTML 로 견준다
  for (const f of readdirSync(compDir)) { const id = f.slice(0, -5); if (/^s\d+\.html$/.test(f) && !dom[id]) dom[id] = readFileSync(path.join(compDir, f), 'utf8'); }
  const clash = await page.evaluate((globals, dom) => {
    const docs = Object.entries(dom).map(([id, html]) => { const d = new DOMParser().parseFromString(html, 'text/html'), t = d.querySelector('template'); return [id, t ? t.content : d]; });
    const out = [];
    for (const [id, sels] of Object.entries(globals)) for (const q of sels) {
      const hit = docs.filter(([o, d]) => { try { return o !== id && d.querySelector(q); } catch (e) { return false; } }).map(([o]) => o);
      if (hit.length) out.push({ id, q, hit });
    }
    return out;
  }, globals, dom);
  for (const { id, q, hit } of clash) report.scenes[id].issues.push({ level: 'error', kind: '다른 장면 간섭',
    msg: `${q} 를 문서 전체에서 찾아 ${hit.slice(0, 6).join(', ')}${hit.length > 6 ? ` 등 ${hit.length}장면` : ''} 의 요소와도 맞음 — 이어 붙이면 그 장면이 움직이거나 깨진다. 이 장면(${id})에서 #${id}-stage 를 앞에 붙이거나 K.stage.querySelector 로 찾은 요소를 쓴다. 맞은 장면은 고치지 않는다` });
  for (const id of ids) {
    const { mode, issues } = report.scenes[id];
    const ne = issues.filter(i => i.level === 'error').length, nw = issues.length - ne;
    console.log(`${id} ${mode || '?'}  ${ne ? `✕ ${ne}` : '✓'}${nw ? ` · 주의 ${nw}` : ''}`);
  }
} finally {
  await browser.close(); server.close();
}
const all = Object.values(report.scenes);
const modes = {};
for (const s of all) { const m = (s.mode || '?').replace(/[-+].*$/, ''); modes[m] = (modes[m] || 0) + 1; }
report.summary = { scenes: all.length, error_scenes: Object.keys(report.scenes).filter(k => report.scenes[k].issues.some(i => i.level === 'error')),
  errors: all.reduce((a, s) => a + s.issues.filter(i => i.level === 'error').length, 0),
  warns: all.reduce((a, s) => a + s.issues.filter(i => i.level === 'warn').length, 0), modes };
const pct3d = all.length ? Math.round(100 * (modes['3D'] || 0) / all.length) : 0;
report.summary.ratio = { '3D': pct3d };
if (want3d.length === 2 && !only.length && (pct3d < want3d[0] || pct3d > want3d[1]))
  report.summary.ratio_warn = `3D ${modes['3D'] || 0}/${all.length}장면 (${pct3d}%) — 기준 ${want3d[0]}% 이상 · ${want3d[1]}% 이하`;
mkdirSync(path.dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(report, null, 1));
const md = [`# 장면 점검 — ${report.created.slice(0, 16).replace('T', ' ')}`, '',
  `장면 ${all.length} · 오류 ${report.summary.errors}(${report.summary.error_scenes.length}장면) · 주의 ${report.summary.warns} · 방식 ${Object.entries(modes).map(([k, v]) => `${k} ${v}`).join(' · ')}`, '',
  ...(report.summary.ratio_warn ? [`△ 방식 비율: ${report.summary.ratio_warn}`, ''] : []),
  ...Object.entries(report.scenes).filter(([, s]) => s.issues.length).flatMap(([id, s]) =>
    [`## ${id} (${s.mode || '?'})`, ...s.issues.map(i => `- ${i.level === 'error' ? '✕' : '△'} ${i.kind}${i.at ? ` @${i.at}` : ''}: ${i.msg}`), ''])];
writeFileSync(out.replace(/\.json$/, '.md'), md.join('\n') + '\n');
if (report.summary.ratio_warn) console.log(`\n△ 방식 비율: ${report.summary.ratio_warn}`);
console.log(`\n점검 끝: 장면 ${all.length} · 오류 ${report.summary.errors}(${report.summary.error_scenes.join(', ') || '없음'}) · 주의 ${report.summary.warns} → ${out}`);
