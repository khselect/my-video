// @claude-style-kit rev.3.1 — 클로드 스타일 카드 공용 키트 (window.CK). film/assets/kit.js 로 복사해 고치지 않고 쓴다.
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

  // ---- 사물 그림 (rev.3.1) — CK.prop(v, 이름, x, y, z0): 1×1 타일 윗면(z0, 기본 .35)에 얹는 단순 사물.
  //   iso 블록 + path 로만 그린다(장면 파일에 <polygon> 이 생기지 않음). 색은 iso.js 톤(먹·돌·종이·테라코타)만.
  //   타일 강조는 그대로 tileHi 가 맡는다: tiles += CK.tileHi(v,0,0,'','paper',attrs) + CK.prop(v,'wheel',0,0)
  const PROP_INFO = {
    circuit: '감시·제어 회로 기판', wheel: '차륜(레일 위 바퀴, 균열 표시)', sensor: '센서(신호가 늦게 닿음)', lamp: '조명(꺼진 전구)',
    hidden: '숨은 고장(닫힌 장치 + 돋보기)', safety: '안전·환경(경고 표지)', train: '객차·운행', repair: '수리·비용(스패너 + 동전)',
    door: '출입문', motor: '모터', brake: '제동 장치(디스크 + 캘리퍼)', fan: '냉각 팬', battery: '배터리',
    pantograph: '팬터그래프·전차선', track: '선로', signal: '신호기', clock: '시간·주기(시계)', checklist: '점검표',
    server: '서버·데이터', gear: '부품·기어',
  };
  // 장면 항목 낱말 → 그림 (제작 도구가 고를 때·장면 점검이 '직접 조립한 사물'을 찾을 때 같이 쓴다)
  const PROP_WORDS = {
    circuit: ['회로', '기판', '제어기', '제어 장치'], wheel: ['차륜', '바퀴', '윤축'], sensor: ['센서', '검지', '감지'],
    lamp: ['조명', '등기구', '전등', '표시등'], hidden: ['숨은 고장', '숨은', '잠재'], safety: ['안전', '위험', '환경'],
    train: ['운행', '열차', '객차', '편성', '차량'], repair: ['비운행', '수리', '비용', '정비'], door: ['출입문', '도어'],
    motor: ['모터', '전동기', '구동'], brake: ['제동', '브레이크'], fan: ['팬', '환기', '냉각'], battery: ['배터리', '축전지'],
    pantograph: ['팬터그래프', '집전', '전차선'], track: ['선로', '궤도', '레일'], signal: ['신호'],
    clock: ['주기', '나이', '간격', '시각'], checklist: ['점검표', '법령', '기술기준', '체크리스트'], server: ['데이터', '서버', '기록'],
    gear: ['기어', '기계 부품'],
  };
  const PT = { hi: '#DD805C', hiD: '#9E4E36', hiS: '#C9684A', ink: '#201F1D', ink2: '#2C2C31', ink3: '#3A3A40', gray: '#5A5A60',
    st1: '#E6E6EA', st2: '#B6B6BE', st3: '#86868F', pap: '#FBF8F4', pap2: '#DDD5CC', snow: '#F4F0ED', mute: '#605A54' };
  const pPath = (pts, close = true) => 'M' + pts.map(p => f(p[0]) + ' ' + f(p[1])).join(' L') + (close ? ' Z' : '');
  const pUp = (v, svg, z) => svg.replace('<g ', `<g transform="translate(0,-${f(z * v.u)})" `);
  const pBox = (v, x, y, z, w, d, h, tone) => pUp(v, v.block(x, y, w, d, h, tone), z);
  // axis 에 수직인 평면의 원 (화면 좌표 점들). axis: 'x' | 'y' | 'z'
  const pRing = (v, [cx, cy, cz], r, axis, n = 40) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, p = r * Math.cos(a), q = r * Math.sin(a);
      out.push(axis === 'y' ? v.pt(cx + p, cy, cz + q) : axis === 'x' ? v.pt(cx, cy + p, cz + q) : v.pt(cx + p, cy + q, cz));
    }
    return out;
  };
  const pShift = ([x, y, z], axis, k) => axis === 'y' ? [x, y + k, z] : axis === 'x' ? [x + k, y, z] : [x, y, z + k];
  const pFill = (pts, fill, extra = '') => `<path d="${pPath(pts)}" fill="${fill}" ${extra}/>`;
  const pLine = (pts, stroke, w = 5, extra = '') =>
    `<path d="${pPath(pts, false)}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  // 원기둥: 뒤(축의 작은 쪽)에서 앞으로 원판을 겹쳐 옆면을 만들고, 맨 앞 원판을 면 색으로
  const pCyl = (v, c, r, len, axis, side, face, steps = 10) => {
    let s = '';
    for (let i = 0; i <= steps; i++) s += pFill(pRing(v, pShift(c, axis, len * i / steps), r, axis), i === steps ? face : side);
    return s;
  };
  // 세운 면 위 점: y 고정 면(가로 = x, 높이 = z), x 고정 면(가로 = y)
  const onY = (v, y, pts) => pts.map(([a, z]) => v.pt(a, y, z));
  const onX = (v, x, pts) => pts.map(([a, z]) => v.pt(x, a, z));
  const rectY = (v, y, a, b, z1, z2) => onY(v, y, [[a, z1], [b, z1], [b, z2], [a, z2]]);
  const PROPS = {
    circuit(v, x, y, z) {
      let s = pBox(v, x + .1, y + .1, z, .8, .8, .06, 'stone'); const t = z + .06;
      s += pLine([v.pt(x + .22, y + .3, t), v.pt(x + .55, y + .3, t), v.pt(x + .55, y + .72, t)], PT.st3, 4);
      s += pLine([v.pt(x + .3, y + .55, t), v.pt(x + .3, y + .78, t), v.pt(x + .75, y + .78, t)], PT.st3, 4);
      s += pBox(v, x + .18, y + .16, t, .26, .26, .09, 'ink') + pBox(v, x + .58, y + .5, t, .2, .2, .09, 'ink');
      return s + pCyl(v, [x + .72, y + .26, t], .06, .07, 'z', PT.gray, PT.st3, 4);
    },
    wheel(v, x, y, z) {
      let s = pBox(v, x + .02, y + .4, z, .96, .2, .06, 'stone');
      const c = [x + .5, y + .38, z + .43]; s += pCyl(v, c, .37, .2, 'y', PT.st3, PT.st1, 12);
      const fc = pShift(c, 'y', .2);
      s += pFill(pRing(v, fc, .25, 'y'), '#C9C9CF') + pFill(pRing(v, fc, .08, 'y'), PT.mute);
      return s + pLine(onY(v, fc[1], [[fc[0] + .05, fc[2] + .33], [fc[0] + .13, fc[2] + .24], [fc[0] + .08, fc[2] + .17], [fc[0] + .16, fc[2] + .08]]), PT.hi, 6);
    },
    sensor(v, x, y, z) {
      let s = pBox(v, x + .25, y + .15, z, .5, .4, .42, 'stone');
      const c = [x + .5, y + .55, z + .22];
      s += pFill(pRing(v, c, .13, 'y'), PT.ink) + pFill(pRing(v, c, .06, 'y'), PT.gray);
      [.24, .36, .48].forEach((R, i) => {
        const pts = []; for (let k = -6; k <= 6; k++) pts.push(v.pt(c[0] + R * Math.sin(k * .1), c[1] + R * Math.cos(k * .1) * .9, c[2]));
        s += pLine(pts, i === 2 ? PT.hi : PT.st2, 5, i === 2 ? 'stroke-dasharray="6 9"' : '');
      });
      return s;
    },
    lamp(v, x, y, z) {
      let s = pBox(v, x + .38, y + .38, z, .24, .24, .22, 'stone');
      const [bx, by] = v.pt(x + .5, y + .5, z + .52), r = .27 * v.u;
      s += `<circle cx="${f(bx)}" cy="${f(by)}" r="${f(r)}" fill="${PT.ink3}" stroke="${PT.st3}" stroke-width="4"/>`;
      s += pLine([[bx - r * .35, by + r * .2], [bx - r * .15, by - r * .25], [bx + r * .05, by + r * .15], [bx + r * .3, by - r * .2]], PT.st3, 4);
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .42;
        s += pLine([[bx + Math.cos(a) * r * 1.35, by + Math.sin(a) * r * 1.35], [bx + Math.cos(a) * r * 1.75, by + Math.sin(a) * r * 1.75]], PT.gray, 4, 'stroke-dasharray="4 6"'); }
      return s;
    },
    hidden(v, x, y, z) {
      let s = pBox(v, x + .1, y + .2, z, .5, .56, .34, 'paper'); const t = z + .34;
      s += pLine([v.pt(x + .2, y + .3, t), v.pt(x + .5, y + .3, t), v.pt(x + .5, y + .66, t), v.pt(x + .2, y + .66, t), v.pt(x + .2, y + .3, t)], '#BEB4AA', 4, 'stroke-dasharray="7 7"');
      const [dx, dy] = v.pt(x + .35, y + .48, t); s += `<circle cx="${f(dx)}" cy="${f(dy)}" r="9" fill="${PT.hi}"/>`;
      const c = [x + .78, y + .42, z + .62];
      s += pLine([v.pt(c[0], c[1] + .2, c[2] - .2), v.pt(c[0], c[1] + .44, c[2] - .5)], PT.mute, 14);
      return s + pFill(pRing(v, c, .27, 'x'), 'rgb(244 240 237 / 18%)', `stroke="${PT.mute}" stroke-width="11"`);
    },
    safety(v, x, y, z) {
      let s = pBox(v, x + .3, y + .42, z, .4, .16, .08, 'stone'); const yy = y + .5, b = z + .08;
      s += pFill(onY(v, yy, [[x + .5, b + .78], [x + .1, b + .06], [x + .9, b + .06]]), PT.hi, `stroke="${PT.hiD}" stroke-width="5" stroke-linejoin="round"`);
      s += pLine(onY(v, yy, [[x + .5, b + .55], [x + .5, b + .3]]), PT.ink, 10);
      const [ex, ey] = v.pt(x + .5, yy, b + .17); return s + `<circle cx="${f(ex)}" cy="${f(ey)}" r="6.5" fill="${PT.ink}"/>`;
    },
    train(v, x, y, z) {
      let s = ''; [x + .22, x + .72].forEach(wx => { s += pCyl(v, [wx, y + .66, z + .1], .1, .04, 'y', PT.ink, PT.ink3, 4); });
      s += pBox(v, x + .04, y + .28, z + .08, .92, .4, .42, 'paper') + pBox(v, x + .08, y + .32, z + .5, .84, .32, .05, 'stone');
      const fy = y + .68, b = z + .08;
      [[.1, .3], [.38, .58], [.66, .86]].forEach(([a, c]) => { s += pFill(rectY(v, fy, x + a, x + c, b + .2, b + .34), PT.ink2); });
      return s + pFill(rectY(v, fy, x + .04, x + .96, b + .1, b + .14), PT.hi);
    },
    repair(v, x, y, z) {
      let s = pBox(v, x + .12, y + .5, z, .5, .12, .08, 'ink') + pBox(v, x + .04, y + .42, z, .12, .28, .08, 'ink');
      s += pBox(v, x + .56, y + .42, z, .14, .09, .08, 'ink') + pBox(v, x + .56, y + .61, z, .14, .09, .08, 'ink');
      [0, 1, 2].forEach(i => { s += pCyl(v, [x + .7, y + .22, z + i * .09], .16, .07, 'z', PT.hiS, '#E58F6B', 4); });
      const r = pRing(v, [x + .7, y + .22, z + .27], .09, 'z');
      return s + pFill(r, 'none', `stroke="${PT.hiD}" stroke-width="4"`);
    },
    door(v, x, y, z) {
      let s = pBox(v, x + .08, y + .42, z, .84, .16, .8, 'stone'); const fy = y + .58;
      s += pFill(rectY(v, fy, x + .16, x + .84, z, z + .7), PT.ink2);
      [[.18, .49], [.51, .82]].forEach(([a, b]) => {
        s += pFill(rectY(v, fy, x + a, x + b, z, z + .68), PT.pap);
        s += pFill(rectY(v, fy, x + a + .06, x + b - .06, z + .36, z + .6), PT.st2);
      });
      return s + pFill(rectY(v, fy, x + .16, x + .84, z + .72, z + .78), PT.hi);
    },
    motor(v, x, y, z) {
      let s = pBox(v, x + .18, y + .3, z, .5, .4, .08, 'ink');
      s += pCyl(v, [x + .16, y + .5, z + .34], .24, .52, 'x', PT.st3, PT.st1, 12);
      s += pCyl(v, [x + .68, y + .5, z + .34], .05, .2, 'x', PT.ink3, PT.gray, 5);
      for (let k = 0; k < 4; k++) s += pLine([v.pt(x + .22 + k * .11, y + .26, z + .34 + .2), v.pt(x + .22 + k * .11, y + .74, z + .34 + .2)], PT.st2, 3);
      return s + pBox(v, x + .3, y + .42, z + .56, .2, .16, .1, 'terra');
    },
    brake(v, x, y, z) {
      let s = pBox(v, x + .3, y + .4, z, .4, .2, .06, 'ink');
      const c = [x + .5, y + .44, z + .42]; s += pCyl(v, c, .36, .06, 'y', PT.st3, PT.st1, 6);
      const fc = pShift(c, 'y', .06);
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; s += pFill(pRing(v, [fc[0] + .22 * Math.cos(a), fc[1], fc[2] + .22 * Math.sin(a)], .035, 'y', 16), PT.st3); }
      s += pFill(pRing(v, fc, .08, 'y'), PT.mute);
      return s + pBox(v, x + .62, y + .36, z + .58, .2, .2, .22, 'terra');
    },
    fan(v, x, y, z) {
      let s = pBox(v, x + .12, y + .42, z, .76, .16, .76, 'paper'); const fy = y + .58, c = [x + .5, fy, z + .38];
      s += pFill(pRing(v, c, .32, 'y'), PT.ink2);
      for (let k = 0; k < 3; k++) {
        const a = k / 3 * Math.PI * 2, pts = [];
        for (let i = 0; i <= 12; i++) { const t = i / 12, rr = .27 * t, w = Math.sin(t * Math.PI) * .5;
          pts.push([c[0] + rr * Math.cos(a + w), c[2] + rr * Math.sin(a + w)]); }
        for (let i = 12; i >= 0; i--) { const t = i / 12, rr = .27 * t; pts.push([c[0] + rr * Math.cos(a), c[2] + rr * Math.sin(a)]); }
        s += pFill(onY(v, fy, pts), PT.st1);
      }
      return s + pFill(pRing(v, c, .06, 'y'), PT.hi);
    },
    battery(v, x, y, z) {
      let s = pBox(v, x + .2, y + .25, z, .6, .5, .52, 'paper');
      s += pCyl(v, [x + .34, y + .42, z + .52], .06, .07, 'z', PT.ink, PT.ink3, 4) + pCyl(v, [x + .66, y + .42, z + .52], .06, .07, 'z', PT.hiS, PT.hi, 4);
      const fy = y + .75;
      return s + [0, 1, 2].map(i => pFill(rectY(v, fy, x + .28 + i * .16, x + .4 + i * .16, z + .12, z + .4), i < 2 ? PT.hi : PT.st2)).join('');
    },
    pantograph(v, x, y, z) {
      let s = pBox(v, x + .2, y + .35, z, .6, .3, .1, 'ink'); const yy = y + .5, b = z + .1;
      s += pLine(onY(v, yy, [[x + .3, b], [x + .62, b + .32], [x + .36, b + .62]]), PT.st2, 7);
      s += pLine(onY(v, yy, [[x + .7, b], [x + .42, b + .32], [x + .64, b + .62]]), PT.st3, 7);
      s += pBox(v, x + .2, y + .44, b + .62, .6, .12, .05, 'stone');
      return s + pLine([v.pt(x - .05, yy, b + .72), v.pt(x + 1.05, yy, b + .72)], PT.hi, 5);
    },
    track(v, x, y, z) {
      let s = '';
      for (let k = 0; k < 4; k++) s += pBox(v, x + .1 + k * .22, y + .1, z, .12, .8, .05, 'ink');
      return s + pBox(v, x + .02, y + .26, z + .05, .96, .08, .08, 'stone') + pBox(v, x + .02, y + .64, z + .05, .96, .08, .08, 'stone');
    },
    signal(v, x, y, z) {
      let s = pBox(v, x + .38, y + .38, z, .24, .24, .06, 'stone') + pBox(v, x + .46, y + .46, z + .06, .08, .08, .4, 'ink');
      s += pBox(v, x + .36, y + .4, z + .46, .28, .2, .54, 'ink'); const fy = y + .6;
      [[.88, PT.hi], [.73, PT.gray], [.58, PT.gray]].forEach(([h, col]) => { s += pFill(pRing(v, [x + .5, fy, z + h], .055, 'y', 20), col); });
      return s;
    },
    clock(v, x, y, z) {
      let s = pBox(v, x + .3, y + .38, z, .4, .24, .06, 'stone');
      const c = [x + .5, y + .42, z + .44]; s += pCyl(v, c, .36, .1, 'y', PT.st3, PT.pap, 8);
      const fc = pShift(c, 'y', .1);
      for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, r1 = k % 3 ? .3 : .26;
        s += pLine(onY(v, fc[1], [[fc[0] + r1 * Math.cos(a), fc[2] + r1 * Math.sin(a)], [fc[0] + .32 * Math.cos(a), fc[2] + .32 * Math.sin(a)]]), PT.st3, 3); }
      s += pLine(onY(v, fc[1], [[fc[0], fc[2]], [fc[0], fc[2] + .2]]), PT.ink, 6);
      return s + pLine(onY(v, fc[1], [[fc[0], fc[2]], [fc[0] + .16, fc[2] - .06]]), PT.hi, 6);
    },
    checklist(v, x, y, z) {
      let s = pBox(v, x + .14, y + .1, z, .72, .8, .04, 'stone') + pBox(v, x + .2, y + .16, z + .04, .6, .68, .02, 'paper');
      s += pBox(v, x + .38, y + .08, z + .04, .24, .12, .06, 'ink'); const t = z + .06;
      [.3, .48, .66].forEach((yy, i) => {
        s += pLine([v.pt(x + .4, y + yy, t), v.pt(x + .72, y + yy, t)], PT.st2, 5);
        s += i < 2 ? pLine([v.pt(x + .25, y + yy, t), v.pt(x + .29, y + yy + .04, t), v.pt(x + .35, y + yy - .05, t)], PT.hi, 5)
                   : pLine([v.pt(x + .25, y + yy - .04, t), v.pt(x + .33, y + yy - .04, t), v.pt(x + .33, y + yy + .04, t), v.pt(x + .25, y + yy + .04, t), v.pt(x + .25, y + yy - .04, t)], PT.st3, 3);
      });
      return s;
    },
    server(v, x, y, z) {
      let s = '';
      [0, 1, 2].forEach(i => {
        const b = z + i * .24; s += pBox(v, x + .22, y + .2, b, .56, .56, .2, 'ink');
        const fy = y + .76;
        s += pFill(rectY(v, fy, x + .3, x + .55, b + .08, b + .12), PT.gray);
        s += pFill(pRing(v, [x + .68, fy, b + .1], .03, 'y', 14), i === 1 ? PT.hi : PT.st3);
      });
      return s;
    },
    gear(v, x, y, z) {
      const c = [x + .5, y + .5], n = 10, ring = zz => { const out = [];
        for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * Math.PI * 2, r = (i % 4 < 2) ? .36 : .27; out.push(v.pt(c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), zz)); }
        return out; };
      let s = ''; for (let i = 0; i <= 6; i++) s += pFill(ring(z + .02 * i), i === 6 ? PT.st1 : PT.st3);
      return s + pFill(pRing(v, [c[0], c[1], z + .12], .1, 'z'), PT.ink3);
    },
  };
  const prop = (v, name, x = 0, y = 0, z = .35) => {
    const draw = PROPS[name];
    if (!draw) throw new Error(`CK.prop: '${name}' 은 없는 그림 — 있는 것: ${Object.keys(PROPS).join(', ')}`);
    return `<g class="prop" data-prop="${name}">${draw(v, x, y, z)}</g>`;
  };
  // 타일 + 강조 덧그림 + 사물 그림을 한 <g> 로 (data-target 하나로 등장·강조·이름표 거리를 함께 잰다). 덧그림 위에 그림이 온다
  const propTile = (v, x, y, name, tone = 'paper', attrs = '') =>
    `<g ${attrs} data-layout-allow-overlap>${v.tile(x, y, '', tone)}<g class="hi-ov" opacity="0">${v.tile(x, y, '', 'terra')}</g>${prop(v, name, x, y)}</g>`;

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
    // (rev.3.1) 그려진 SVG 도형(타일 + 사물 그림) 윗끝 바로 위 가운데에 이름표를 붙인다 — 그림 높이가 달라도 간격이 같다
    const pinOver = (sel, target, gap = 16) => {
      const g = typeof target === 'string' ? stage.querySelector(target) : target;
      if (!g || !g.getBBox) throw new Error(`K.pinOver: '${target}' 도형을 찾지 못함 — K.iso 로 그린 뒤에 부른다`);
      // SVG 좌표(1920×1080)의 상자 — 도형 자신과 조상에 걸린 transform(CK.lift 등)까지 반영, 카메라 확대와 무관
      const bb = g.getBBox(), svg = g.ownerSVGElement, m = svg.getScreenCTM().inverse().multiply(g.getScreenCTM());
      const pts = [[bb.x, bb.y], [bb.x + bb.width, bb.y], [bb.x, bb.y + bb.height], [bb.x + bb.width, bb.y + bb.height]]
        .map(([x, y]) => new DOMPoint(x, y).matrixTransform(m));
      const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
      const b = { x: Math.min(...xs), y: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs) };
      $(sel).forEach(el => gsap.set(el, { left: b.x + b.width / 2, top: b.y - gap, xPercent: -50, yPercent: -100 }));
    };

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
    return { id, FX, tl, stage, cam, P, dur, toks, at, end: endOf, lead, place, pin, pinOver, iso, enter, exit, swap, hi, focus, count, type, encircle, now, check, local, done };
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

  window.CK = { FX, EASE, STYLE, PAL, VOICE_LEAD, align, phrases, elbow, head, arc, blockHi, tileHi, lift, prop, propTile, PROP_INFO, PROP_WORDS, scene, film };
})();
