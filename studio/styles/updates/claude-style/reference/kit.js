// @claude-style-kit rev.3 — 클로드 스타일 카드 공용 키트 (window.CK). film/assets/kit.js 로 복사해 고치지 않고 쓴다.
// 처음 판은 'RAMS 용어 지도'(45장면) 제작에서 rev.2 규칙대로 만들어진 키트다. 사용법: reference/KIT.md
// 루트 index.html 이 gsap → iso.js → studio.js(Studio 가 만듦: 대본·단어 시각·길이·무대·옵션) → kit.js 순서로 불러온다.
// 장면 파일은 const K = CK.scene(id, {cues, …}) 로 시작해 K.enter / K.swap / K.exit … 를 부르고 K.done() 으로 끝낸다.
// 대본·단어 시각·길이·전환·카메라는 studio.js 에서 오므로 장면 파일에 다시 적지 않는다(적으면 그 값이 우선).
// 시간 인자는 '그 말을 시작하는 장면 로컬 초'(K.at('낱말')) — 등장은 FX.EMPH_LEAD 만큼 앞당겨진다.
(() => {
  // 메모 11절 FX 상수 — 한곳에만 둔다. HI 는 Studio 옵션(studio.js 의 fx)이 덮어쓴다. 장면마다 다른 값은 CK.scene(id, {fx: {...}}).
  const FX = Object.assign({
    HI: '#DD805C', HI_INK: '#B85A38', PEACH: '#F0CFC3', OK: '#9BC9A5',
    DARK: '#0C0C0E', DARK_2: '#1D1D20', CREAM: '#E8E3DD', PAPER: '#F8F6F2',
    DISSOLVE: 0.4, BUILD_OUT: 0.25, DRIFT_TO: 1.03, FOCUS_TO: 1.08, FOCUS_T: 0.8, HOLD_MAX: 6,
    FLOOR_IN: 0.45, FLOOR_RISE: 24, BLOCK_IN: 0.35, BLOCK_DROP: 40, BLOCK_STAGGER: 0.06, PILLAR_IN: 0.7,
    PILL_IN: 0.3, CARD_IN: 0.4, CARD_RISE: 16, SWEEP: 0.45, ROW_IN: 0.25, ROW_STAGGER: 0.12, ARROW_DRAW: 0.5, COUNT: 0.8,
    EMPH_LEAD: 0.15, L1_COLOR: 0.25, L3_DIM: 0.4, L3_HOLD: 1.5,
    CAPTION_MAX: 28,
  }, (window.STUDIO && window.STUDIO.fx) || {});
  const SCENES = (window.STUDIO && window.STUDIO.scenes) || {};
  const EASE = { in: 'power2.out', pop: 'back.out(1.6)', move: 'power2.inOut', fade: 'power1.inOut', drift: 'sine.inOut',
    count: 'power1.out', out: 'power2.in', draw: 'power2.inOut' };
  const STYLE = { pillFrom: 0.92, rangeFrom: 0.97, rowShift: 12, linkOn: 5, linkOff: 4, headSize: 18 };
  const VOICE_LEAD = 0.3;              // 기본값. studio.js 가 장면마다 실제 값(manifest voice_start − start)을 준다
  const INK = '#201F1D';
  const PAL = {
    dark:  { fg: '#F4F0ED', sub: '#9A948E', pill: '#1D1D20', pillLine: '#2A2A2F', flat: '#1D1D20', flatLine: '#4A4A52', bg: '#0C0C0E' },
    cream: { fg: '#201F1D', sub: '#605A54', pill: '#F8F6F2', pillLine: '#DDD5CD', flat: '#F8F6F2', flatLine: '#C2B9B4', bg: '#E8E3DD' },
  };
  const SIDES = { n: [-50, -125], s: [-50, 40], e: [18, -50], w: [-118, -50], c: [-50, -50], ne: [10, -110], nw: [-110, -110] };

  // ---- 대본 낱말 ↔ 인식 낱말 정렬 (글자 수 비례). 화면·자막 글자는 언제나 대본 그대로.
  const norm = s => s.replace(/[^\p{L}\p{N}]/gu, '');
  function align(narr, words, lead = VOICE_LEAD, voice = 0) {
    const toks = narr.split(/\s+/).filter(Boolean);
    if (!words || !words.length) {                     // 단어 시각이 없으면(추정 모드) 목소리 구간에 글자 수 비례로 펼친다
      const Ns = toks.reduce((a, t) => a + Math.max(1, norm(t).length), 0) || 1, span = voice || Ns * 0.18;
      let c = 0;
      return toks.map(text => { const n = Math.max(1, norm(text).length);
        const t = { text, start: lead + span * c / Ns, end: lead + span * (c + n) / Ns }; c += n; return t; });
    }
    const A = words.map(([s, e, t]) => ({ s: s + lead, e: e + lead, n: Math.max(1, norm(t).length) }));
    const Na = A.reduce((a, w) => a + w.n, 0), Ns = toks.reduce((a, t) => a + Math.max(1, norm(t).length), 0);
    const timeAt = (p, isEnd) => {
      let c = 0;
      for (const w of A) { if (isEnd ? p <= c + w.n : p < c + w.n) return w.s + (w.e - w.s) * Math.max(0, p - c) / w.n; c += w.n; }
      return A[A.length - 1].e;
    };
    let c = 0;
    return toks.map(text => { const n = Math.max(1, norm(text).length);
      const t = { text, start: timeAt(c / Ns * Na, false), end: timeAt((c + n) / Ns * Na, true) }; c += n; return t; });
  }
  function phrases(toks, max) {
    // 문장부호에서 먼저 끊고, max 를 넘는 마디는 k 등분에 가깝게 나눈다 (끝에 짧은 꼬리 구절이 남지 않게)
    const len = a => a.map(t => t.text).join(' ').length;
    const clauses = []; let cur = [];
    for (const t of toks) { cur.push(t); if (/[,.?!]$/.test(t.text) && len(cur) >= 8) { clauses.push(cur); cur = []; } }
    if (cur.length) { if (clauses.length && len(cur) < 8 && len([...clauses[clauses.length - 1], ...cur]) <= max) clauses[clauses.length - 1].push(...cur); else clauses.push(cur); }
    const out = [];
    for (const c of clauses) {
      if (len(c) <= max) { out.push(c); continue; }
      const k = Math.ceil(len(c) / max), goal = len(c) / k; let part = [], made = 0;
      for (const t of c) {
        if (part.length && (len([...part, t]) > max || (made < k - 1 && len([...part, t]) > goal + 4))) { out.push(part); part = []; made++; }
        part.push(t);
      }
      if (part.length) out.push(part);
    }
    return out.map(a => ({ text: a.map(t => t.text).join(' '), start: a[0].start, end: a[a.length - 1].end }));
  }

  // ---- SVG 경로 도우미 (평면 도식 연결선·화살표)
  const f = n => Number(n).toFixed(1);
  const elbow = (x1, y1, x2, y2) => `M${f(x1)} ${f(y1)} V${f((y1 + y2) / 2)} H${f(x2)} V${f(y2)}`;
  const head = (x, y, deg, s = STYLE.headSize) => {             // 열린 V 화살촉, deg = 진행 방향
    const r = deg * Math.PI / 180, a = r + Math.PI * 5 / 6, b = r - Math.PI * 5 / 6;
    return `M${f(x + s * Math.cos(a))} ${f(y + s * Math.sin(a))} L${f(x)} ${f(y)} L${f(x + s * Math.cos(b))} ${f(y + s * Math.sin(b))}`;
  };
  const arc = (x1, y1, x2, y2, bend) => {                         // 휘어진 화살표: {d, head}
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
    const cx = mx - dy / L * bend, cy = my + dx / L * bend;
    const deg = Math.atan2(y2 - cy, x2 - cx) * 180 / Math.PI;
    return { d: `M${f(x1)} ${f(y1)} Q${f(cx)} ${f(cy)} ${f(x2)} ${f(y2)}`, head: head(x2, y2, deg) };
  };
  // ---- 블록 도우미 (iso.js 로만 그림). 강조 = 같은 자리의 terra 블록을 겹쳐 두고 opacity 로 켠다.
  const blockHi = (v, x, y, w, d, h, tone, attrs = '') =>
    `<g ${attrs}>${v.block(x, y, w, d, h, tone)}<g class="hi-ov" opacity="0">${v.block(x, y, w, d, h, 'terra')}</g></g>`;
  const tileHi = (v, x, y, label, tone, attrs = '') =>
    `<g ${attrs} data-layout-allow-overlap>${v.tile(x, y, label, tone)}<g class="hi-ov" opacity="0">${v.tile(x, y, label, 'terra')}</g></g>`;   // 글자 두 겹은 의도(강조 덧그림)
  const lift = (svg, px) => svg.replace('<g ', `<g transform="translate(0,-${f(px)})" `);   // 위 블록 얹기(뚜껑·지붕)

  // CK.scene(id, cfg) — 새 방식. CK.scene(id, FX, cfg) — 예전 장면 파일(FX 를 직접 넘김)도 그대로 돈다.
  function scene(id, a, b) {
    const base = SCENES[id] || {};
    let cfg = b === undefined ? (a || {}) : b;
    const FXS = b === undefined ? Object.assign({}, FX, cfg.fx || {}) : a;
    cfg = Object.assign({ entry: base.entry, camera: base.camera, last: base.last, captions: window.STUDIO ? window.STUDIO.captions : undefined },
      cfg, { duration: cfg.duration ?? base.duration, narr: cfg.narr ?? base.narr, words: cfg.words ?? base.words });
    if (cfg.duration == null || cfg.narr == null) throw new Error(`${id}: studio.js 에 이 장면이 없고 duration·narr 도 없음`);
    return makeScene(id, FXS, cfg, cfg.lead ?? base.lead ?? VOICE_LEAD, base.voice || 0);
  }
  function makeScene(id, FX, cfg, voiceLead, voice) {
    const stage = document.getElementById(id + '-stage');
    const cam = document.getElementById(id + '-cam');
    if (!stage || !cam) throw new Error(`${id}: #${id}-stage / #${id}-cam 없음`);
    const kind = stage.classList.contains('cream') ? 'cream' : 'dark';
    const P = { ...PAL[kind], hi: FX.HI, hiText: kind === 'cream' ? FX.HI_INK : FX.HI };
    const dur = cfg.duration;
    const tl = gsap.timeline({ paused: true });
    const toks = align(cfg.narr, cfg.words, voiceLead, voice);
    const entered = new Set();
    const lead = t => Math.max(0, t - FX.EMPH_LEAD);
    const $ = sel => typeof sel === 'string' ? [...stage.querySelectorAll(sel)] : (sel instanceof Element ? [sel] : [...sel].flatMap($));
    const find = (sub, n) => { const m = toks.filter(t => t.text.includes(sub)); if (!m[n]) throw new Error(`${id}: 대본에 '${sub}' 없음`); return m[n]; };
    const at = (sub, n = 0) => find(sub, n).start;
    const endOf = (sub, n = 0) => find(sub, n).end;
    const local = el => {                                           // 무대 좌표(1920 기준)의 상자
      const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect(), k = 1920 / (s.width || 1920);
      return { x: (r.left - s.left) * k, y: (r.top - s.top) * k, w: r.width * k, h: r.height * k };
    };

    if (cfg.entry === 'dissolve') tl.fromTo(stage, { opacity: 0 }, { opacity: 1, duration: FX.DISSOLVE, ease: EASE.fade }, 0);

    // 자막: 대본을 28자 이하 구절로 나눠 단어 시각에 바꾼다 (한 줄)
    if (cfg.captions !== false) {
      const caps = phrases(toks, FX.CAPTION_MAX);
      caps.forEach((c, i) => {
        const p = document.createElement('p');
        p.className = 'caption'; p.id = `${id}-cap${i}`; p.textContent = c.text; stage.appendChild(p);
        tl.set(p, { opacity: 0 }, 0);
        tl.set(p, { opacity: 1 }, i === 0 ? 0 : lead(c.start));
        if (i < caps.length - 1) tl.set(p, { opacity: 0 }, lead(caps[i + 1].start));
        else if (!cfg.last) tl.set(p, { opacity: 0 }, dur);   // 디졸브 겹침 동안엔 다음 장면 자막만 (두 줄 겹침 방지)
      });
    }

    const place = (sel, x, y, ax = 0, ay = 0) => $(sel).forEach(el => gsap.set(el, { left: x, top: y, xPercent: -ax * 100, yPercent: -ay * 100 }));
    const pin = (sel, v, x, y, z, side = 'c') => { const [sx, sy] = v.pt(x, y, z), [px, py] = SIDES[side];
      $(sel).forEach(el => gsap.set(el, { left: sx, top: sy, xPercent: px, yPercent: py })); };
    const iso = (sel, inner) => { $(sel)[0].innerHTML = Iso.svg(inner); };

    const FROM = {
      floor: [{ opacity: 0, y: FX.FLOOR_RISE }, { opacity: 1, y: 0, duration: FX.FLOOR_IN, ease: EASE.in }],
      block: [{ opacity: 0, y: -FX.BLOCK_DROP }, { opacity: 1, y: 0, duration: FX.BLOCK_IN, ease: EASE.in, stagger: FX.BLOCK_STAGGER }],
      pill:  [{ opacity: 0, scale: STYLE.pillFrom }, { opacity: 1, scale: 1, duration: FX.PILL_IN, ease: EASE.pop }],
      card:  [{ opacity: 0, y: FX.CARD_RISE }, { opacity: 1, y: 0, duration: FX.CARD_IN, ease: EASE.in }],
      fade:  [{ opacity: 0, y: FX.CARD_RISE }, { opacity: 1, y: 0, duration: FX.CARD_IN, ease: EASE.in }],
      row:   [{ opacity: 0, x: -STYLE.rowShift }, { opacity: 1, x: 0, duration: FX.ROW_IN, ease: EASE.in, stagger: FX.ROW_STAGGER }],
      range: [{ opacity: 0, scale: STYLE.rangeFrom }, { opacity: 1, scale: 1, duration: FX.FLOOR_IN, ease: EASE.in }],
      pillar:[{ scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: FX.PILLAR_IN, ease: EASE.in }],
      grow:  [{ scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: FX.PILLAR_IN, ease: EASE.in }],
      now:   [{ opacity: 0 }, { opacity: 1, duration: FX.PILL_IN, ease: EASE.in }],
    };
    // kind: floor|block|pill|card|fade|row|range|pillar|grow|draw|now · exact=true 면 앞당기지 않음
    function enter(sel, t, kindName = 'fade', opt = {}) {
      const els = $(sel); if (!els.length) throw new Error(`${id}: enter 대상 없음 ${sel}`);
      const t0 = opt.exact ? t : lead(t);
      if (kindName === 'draw') {
        els.forEach((el, i) => {
          const dashed = el.getAttribute('stroke-dasharray');
          if (dashed) tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: FX.ARROW_DRAW, ease: EASE.draw }, t0 + i * (opt.stagger ?? 0));
          else { const L = el.getTotalLength(), s = t0 + i * (opt.stagger ?? 0);
            if (s > 0) { tl.set(el, { visibility: 'hidden' }, 0); tl.set(el, { visibility: 'visible' }, s); }   // 둥근 선끝이 그리기 전 점으로 남지 않게
            tl.fromTo(el, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: FX.ARROW_DRAW, ease: EASE.draw }, t0 + i * (opt.stagger ?? 0)); }
          entered.add(el);
        });
        return t0;
      }
      const [a, b] = FROM[kindName];
      tl.fromTo(els, a, { ...b, ...(opt.stagger != null ? { stagger: opt.stagger } : {}) }, t0);
      els.forEach(el => entered.add(el));
      return t0;
    }
    function exit(sel, t, opt = {}) {
      const els = $(sel); tl.to(els, { opacity: 0, duration: FX.BUILD_OUT, ease: EASE.out }, opt.exact ? t : lead(t));
      els.forEach(el => entered.delete(el));
    }
    function swap(outSel, inSel, t, kindName = 'fade') { exit(outSel, t); return enter(inSel, t, kindName); }

    // 강조 색 바꾸기 (L1): 도형과 라벨이 함께 바뀐다
    function hi(el, on, t) {
      const d = { duration: FX.L1_COLOR, ease: EASE.fade };
      const cl = el.classList;
      if (el.querySelector && el.querySelector(':scope > .hi-ov')) return tl.to(el.querySelector(':scope > .hi-ov'), { opacity: on ? 1 : 0, ...d }, t);
      if (cl.contains('mark')) return tl.fromTo(el, { '--sweep': on ? '0%' : '100%' }, { '--sweep': on ? '100%' : '0%', duration: FX.SWEEP, ease: EASE.move }, t);
      if (el instanceof SVGPathElement) return tl.to(el, { stroke: on ? P.hi : P.flatLine, strokeWidth: on ? STYLE.linkOn : STYLE.linkOff, ...d }, t);
      if (cl.contains('pill')) return tl.to(el, { backgroundColor: on ? P.hi : P.pill, borderColor: on ? P.hi : P.pillLine, color: on ? INK : P.fg, ...d }, t);
      if (cl.contains('range')) { const tag = el.querySelector(':scope > .tag');
        tl.to(el, { borderColor: on ? P.hi : P.flatLine, ...d }, t); if (tag) tl.to(tag, { color: on ? P.hiText : P.fg, ...d }, t); return; }
      if (cl.contains('flat') || cl.contains('seg')) {
        const ghost = cl.contains('ghost'), sm = el.querySelectorAll('small');
        if (ghost) tl.to(el, { borderColor: on ? P.hi : P.flatLine, color: on ? P.hiText : P.sub, ...d }, t);
        else tl.to(el, { backgroundColor: on ? P.hi : P.flat, borderColor: on ? P.hi : P.flatLine, color: on ? INK : P.fg, ...d }, t);
        if (sm.length && !ghost) tl.to(sm, { color: on ? INK : P.sub, ...d }, t);
        return;
      }
      if (cl.contains('row')) return tl.to(el, { color: on ? P.hi : PAL.dark.sub, ...d }, t);
      const term = !!el.closest('.term');          // 터미널 패널은 어느 무대에서나 어두운 바탕
      return tl.to(el, { color: on ? (term ? FX.HI : P.hiText) : (term ? PAL.dark.fg : P.fg), ...d }, t);
    }

    let focusSet = false;
    function focus(target, t) {
      const el = typeof target === 'string' ? stage.querySelector('[data-target="' + target + '"]') || $(target)[0] : target;
      const r = local(el);
      gsap.set(cam, { transformOrigin: `${f(r.x + r.w / 2)}px ${f(r.y + r.h / 2)}px` });
      tl.to(cam, { scale: FX.FOCUS_TO, duration: FX.FOCUS_T, ease: EASE.move }, t);
      focusSet = true;
    }
    function count(sel, from, to, t, opt = {}) {          // 원문 숫자만
      const el = $(sel)[0], o = { v: from }, dec = opt.dec ?? 0, pre = opt.prefix ?? '', suf = opt.suffix ?? '';
      const fmt = v => pre + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
      el.textContent = fmt(from);
      tl.to(o, { v: to, duration: FX.COUNT, ease: EASE.count, onUpdate: () => { el.textContent = fmt(o.v); } }, lead(t));
    }
    function type(sel, t, dur) {                           // 입력 줄 타이핑 (계단)
      const el = $(sel)[0], n = Math.max(1, el.textContent.length);
      tl.fromTo(el, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: dur, ease: `steps(${n})` }, lead(t));
      entered.add(el);
    }
    function encircle(sel, t, pad = 14) {                  // 표 열·칸에 테라코타 테두리
      const r = $(sel).map(local).reduce((a, b) => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y),
        x2: Math.max(a.x2, b.x + b.w), y2: Math.max(a.y2, b.y + b.h) }), { x: 1e9, y: 1e9, x2: -1e9, y2: -1e9 });
      const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), rect = document.createElementNS(ns, 'rect');
      svg.setAttribute('class', 'links'); svg.setAttribute('width', 1920); svg.setAttribute('height', 1080); svg.setAttribute('viewBox', '0 0 1920 1080');
      Object.entries({ x: r.x - pad, y: r.y - pad, width: r.x2 - r.x + pad * 2, height: r.y2 - r.y + pad * 2, rx: 22, class: 'encircle' })
        .forEach(([k, v]) => rect.setAttribute(k, typeof v === 'number' ? f(v) : v));
      svg.appendChild(rect); cam.appendChild(svg);
      const L = 2 * (r.x2 - r.x + r.y2 - r.y + pad * 4);
      // opacity 0 에서 시작해야 그리기 전에 점이 남지 않는다
      tl.fromTo(rect, { opacity: 0, strokeDasharray: L, strokeDashoffset: L }, { opacity: 1, strokeDashoffset: 0, duration: FX.ARROW_DRAW, ease: EASE.draw }, lead(t));
      return rect;
    }
    let nowRow = null;
    function now(sel, t) {                                 // 터미널 현재 행 (테라코타 굵게)
      const el = $(sel)[0], t0 = lead(t);
      if (nowRow) { hi(nowRow, false, t0); tl.set(nowRow, { fontWeight: 500 }, t0); }
      hi(el, true, t0); tl.set(el, { fontWeight: 800 }, t0); nowRow = el;
    }
    const check = (sel, t) => enter(sel, t, 'now');

    function done() {
      // CUES: {word:'대본 낱말', n?, level, target, to?} — 시각은 키트가 대본에서 찾는다. 예전 {start,end} 숫자도 된다.
      const cues = (cfg.cues || []).map(c => c.word == null ? c : { ...c, start: at(c.word, c.n || 0), end: c.until != null ? endOf(c.until, c.un || 0) : endOf(c.word, c.n || 0) })
        .sort((a, b) => a.start - b.start);
      let current = [];
      const l3 = cues.find(c => c.level === 'L3');
      const firstZoom = cues.find(c => c.level === 'L2' || c.level === 'L3');
      for (const cue of cues) {
        const els = [...stage.querySelectorAll('[data-target="' + cue.target + '"]')];
        if (!els.length) throw new Error(`${id}: CUES target '${cue.target}' 없음`);
        const t0 = lead(cue.start);
        if (cue.level === 'L1' || cue.level === 'L2') {
          current.filter(e => !els.includes(e)).forEach(e => hi(e, false, t0));
          els.forEach(e => hi(e, true, t0)); current = els;
          if (cue.level === 'L2') { if (cue.to != null && els[0].dataset.count != null) count(els[0], Number(els[0].dataset.count), cue.to, cue.start, cue.fmt || {});
            if (cfg.camera !== 'still') focus(els[0], t0); }
        }
        if (cue.level === 'L3') {
          current.filter(e => !els.includes(e)).forEach(e => hi(e, false, t0)); current = [];
          els.forEach(e => { if (!entered.has(e)) enter(e, cue.start, 'pill'); });
          const keep = e => els.some(x => x === e || x.contains(e) || e.contains(x));
          const dim = [...entered].filter(e => !keep(e) && !e.classList.contains('caption'));
          if (dim.length) tl.to(dim, { opacity: FX.L3_DIM, duration: FX.CARD_IN, ease: EASE.in }, t0);
          if (cfg.camera === 'focus') focus(els[0], t0);
        }
      }
      if (cfg.camera === 'focus' && !focusSet && cfg.focus) focus(cfg.focus.target, lead(cfg.focus.at));
      if (cfg.camera === 'drift') {
        const stop = firstZoom ? lead(firstZoom.start) : dur;
        tl.fromTo(cam, { scale: 1 }, { scale: FX.DRIFT_TO, duration: Math.max(FX.FOCUS_T, stop), ease: EASE.drift, immediateRender: false }, 0);
      }
      tl.set({}, {}, dur + (cfg.last ? 0 : FX.DISSOLVE));       // 다음 장면 디졸브 동안 마지막 상태 유지
      window.__timelines = window.__timelines || {};
      window.__timelines[id] = tl;
      return tl;
    }
    return { id, FX, tl, stage, cam, P, dur, toks, at, end: endOf, lead, place, pin, iso, enter, exit, swap, hi, focus, count, type, encircle, now, check, local, done };
  }

  // 루트: 장 표지 층(관통 요소)의 글자색을 무대에 맞춰 디졸브와 함께 바꾼다.
  function film(FXR = FX) {
    const root = document.querySelector('[data-composition-id="main"]');
    const layer = document.getElementById('chapters');
    const tl = gsap.timeline({ paused: true });
    const hosts = [...root.querySelectorAll('.scene-host')];
    const vars = s => ({ '--fg': PAL[s].fg, '--fg-sub': PAL[s].sub, '--pill-line': PAL[s].pillLine });
    hosts.forEach((h, i) => {
      const s = h.dataset.stage, t = Number(h.dataset.start);
      if (i === 0) tl.set(layer, vars(s), 0);
      else if (s !== hosts[i - 1].dataset.stage) tl.to(layer, { ...vars(s), duration: FXR.DISSOLVE, ease: EASE.fade }, t);
    });
    tl.set({}, {}, Number(root.dataset.duration));
    window.__timelines = window.__timelines || {};
    window.__timelines.main = tl;
  }

  window.CK = { FX, EASE, STYLE, PAL, VOICE_LEAD, align, phrases, elbow, head, arc, blockHi, tileHi, lift, scene, film };
})();
