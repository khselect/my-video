// 클로드 스타일 — 아이소메트릭 블록 공용 코드. film/assets/iso.js 로 복사해 고치지 않고 쓴다.
//
//   const v = Iso.view({ox: 960, oy: 420, u: 48});     // 원점(바닥 격자 0,0)의 화면 좌표와 한 칸 크기(px)
//   v.floor(x, y, w, d, ground)                        // 바닥 판(마름모) — ground: 'dark' | 'cream'
//   v.block(x, y, w, d, h, tone, attrs)                // 블록 — tone: 'terra' | 'stone' | 'paper' | 'ink'
//   v.tile(x, y, label, tone, attrs)                   // 높이 0.35 의 납작한 번호 타일, 윗면에 글자
//   v.shadow(x, y, w, d)                               // 크림 바탕에서 블록 발밑의 납작한 타원 그림자
//   v.pt(x, y, z) → [sx, sy]                            // 격자 좌표 → 화면 좌표 (라벨·화살표 위치 계산)
//   v.at(x, y, z) → 'left:…px;top:…px'                  // (rev.2) 도형 이름표 위치 — class="pill pin" 에 style 로. 블록 윗면 가운데는 v.at(x+w/2, y+d/2, h)
//   v.link(a, b, attrs) → <path>                        // (rev.2) 두 격자점 [x,y,z] 를 잇는 연결선 (관계·상호작용). attrs 예: 'class="flat-link hi" data-target="links"'
//   Iso.svg(innerHTML, {w: 1920, h: 1080})               // 1920×1080 SVG 문자열
//
// 각 함수는 SVG 문자열을 돌려준다. 윗면·왼쪽·오른쪽 면 밝기는 고정(외곽선 없음, 면 경계로 모서리를 읽음).
// attrs 는 <g> 에 붙일 속성 문자열(예: 'data-target="fold-3" class="blk"'). 등장 애니메이션은 <g> 단위로 건다.
(() => {
  const C = Math.cos(Math.PI / 6), S = 0.5;
  const TONES = {
    terra: {top: '#E58F6B', left: '#C9684A', right: '#9E4E36', ink: '#201F1D'},
    stone: {top: '#E6E6EA', left: '#B6B6BE', right: '#86868F', ink: '#201F1D'},
    paper: {top: '#FBF8F4', left: '#DDD5CC', right: '#BEB4AA', ink: '#201F1D'},
    ink:   {top: '#2C2C31', left: '#212125', right: '#18181B', ink: '#F4F0ED'},
  };
  const FLOORS = {
    dark:  {top: '#1D1D20', edge: '#161619'},
    cream: {top: '#F4F0ED', edge: '#DDD5CD'},
  };
  const poly = (pts, fill) => `<polygon points="${pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ')}" fill="${fill}"/>`;

  function view({ox = 960, oy = 420, u = 48} = {}) {
    const pt = (x, y, z = 0) => [ox + (x - y) * C * u, oy + (x + y) * S * u - z * u];
    const block = (x, y, w, d, h, tone = 'terra', attrs = '') => {
      const t = TONES[tone] || TONES.terra;
      const top = [pt(x, y, h), pt(x + w, y, h), pt(x + w, y + d, h), pt(x, y + d, h)];
      const left = [pt(x, y + d, 0), pt(x + w, y + d, 0), pt(x + w, y + d, h), pt(x, y + d, h)];
      const right = [pt(x + w, y, 0), pt(x + w, y + d, 0), pt(x + w, y + d, h), pt(x + w, y, h)];
      return `<g ${attrs}>${poly(left, t.left)}${poly(right, t.right)}${poly(top, t.top)}</g>`;
    };
    const faceText = (x, y, z, label, size, color) => {
      // text laid flat on the top face: local x → grid x, local y → grid y
      const [cx, cy] = pt(x, y, z);
      return `<text transform="matrix(${C},${S},${-C},${S},${cx.toFixed(1)},${cy.toFixed(1)})" text-anchor="middle" dominant-baseline="central"` +
        ` font-family="Pretendard, sans-serif" font-weight="800" font-size="${size}" fill="${color}">${label}</text>`;
    };
    const tile = (x, y, label = '', tone = 'paper', attrs = '') => {
      const h = 0.35, t = TONES[tone] || TONES.paper;
      return `<g ${attrs}>${block(x, y, 1, 1, h, tone)}${label === '' ? '' : faceText(x + .5, y + .5, h, label, u * .42, t.ink)}</g>`;
    };
    const floor = (x, y, w, d, ground = 'dark') => {
      const f = FLOORS[ground] || FLOORS.dark, k = .12;
      const top = [pt(x, y), pt(x + w, y), pt(x + w, y + d), pt(x, y + d)];
      const lip = [pt(x, y + d), pt(x + w, y + d), pt(x + w, y + d, -k), pt(x, y + d, -k)];
      const lip2 = [pt(x + w, y), pt(x + w, y + d), pt(x + w, y + d, -k), pt(x + w, y, -k)];
      return `<g class="floor">${poly(lip, f.edge)}${poly(lip2, f.edge)}${poly(top, f.top)}</g>`;
    };
    const shadow = (x, y, w = 1, d = 1) => {
      const [cx, cy] = pt(x + w / 2 + .12, y + d / 2 + .12);
      return `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(w + d) * C * u * .55}" ry="${(w + d) * S * u * .5}" fill="rgb(60 45 35 / 12%)"/>`;
    };
    const at = (x, y, z = 0) => { const [a, b] = pt(x, y, z); return `left:${a.toFixed(0)}px;top:${b.toFixed(0)}px`; };
    const link = (a, b, attrs = 'class="flat-link"') => {
      const [x1, y1] = pt(...a), [x2, y2] = pt(...b);
      return `<path ${attrs} d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}"/>`;
    };
    return {pt, block, tile, floor, shadow, faceText, at, link, u};
  }

  const svg = (inner, {w = 1920, h = 1080, cls = 'iso'} = {}) =>
    `<svg class="${cls}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${inner}</svg>`;
  window.Iso = {view, svg, TONES, FLOORS};
})();
