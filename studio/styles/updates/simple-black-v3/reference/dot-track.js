// 심플 블랙 rev.3.1 — 관통 주황 점이 CUES 의 실제 화면 대상을 찾아가게 하는 공통 코드.
// film/assets/dot-track.js 로 복사하고 루트 index.html 에서 gsap 다음에 불러온다. 고치지 않고 그대로 쓴다.
//
//   장면 파일:  BlackDot.register('s07', sceneRoot, CUES, tl);
//              CUES[i].target = 장면 안 요소의 data-target 값(또는 '#id'). 없는 대상은 오류.
//              CUES[i].anchor = 'center' 이면 도형 중심(그래프 핵심 점·사물 부품). 생략하면 글자 바깥.
//   루트:      BlackDot.mount({root, dot, hosts, tl, fx, waypoints});
//              hosts = data-start·data-duration 이 있는 장면 호스트 배열(시간 순)
//              waypoints = 바탕 초록 선 꼭짓점 [[x,y], …] — 장면 사이 연결 경로로만 쓴다.
//
// 규칙: 큐가 있으면 점은 (단어 시작 − EMPH_LEAD) 에 대상 앵커에 도착해 end 까지 머문다.
// 글자 대상은 왼쪽 위 바깥 → 왼쪽 가운데 → 오른쪽 위 → 오른쪽 가운데 → 아래 순으로,
// 화면의 어떤 글자와도 겹치지 않는 첫 자리에 선다. 고정 좌표(data-focus 등)는 쓰지 않는다.
(() => {
  const scenes = new Map();
  let sync = () => {};

  function register(id, sceneRoot, cues, tl) {
    const find = target => target?.startsWith('#')
      ? sceneRoot.querySelector(target)
      : sceneRoot.querySelector(`[data-target="${target}"], [data-dot-target="${target}"]`);
    scenes.set(id, cues.filter(cue => cue.target).map(cue => {
      const element = find(cue.target);
      if (!element) throw new Error(`${id}: missing cue target ${cue.target}`);
      return {...cue, element};
    }));
    tl?.eventCallback('onUpdate', () => sync());
  }

  function mount({root, dot, hosts, tl, fx, waypoints}) {
    const ease = gsap.parseEase('power2.inOut');
    const mix = (a, b, p) => a.map((v, i) => v + (b[i] - v) * ease(gsap.utils.clamp(0, 1, p)));
    const size = fx.DOT_R + fx.DOT_RING;
    const gap = size + (fx.DOT_TARGET_GAP ?? 12);
    const framePoint = (x, y) => {
      const frame = root.getBoundingClientRect();
      return [(x - frame.left) * root.offsetWidth / frame.width, (y - frame.top) * root.offsetHeight / frame.height];
    };
    const textBoxes = host => {
      const boxes = [];
      for (const scope of [host, root.querySelector('.chrome')]) {
        if (!scope) continue;
        const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (!node.textContent.trim()) continue;
          range.selectNodeContents(node);
          for (const r of range.getClientRects()) {
            if (r.width < 1 || r.height < 1) continue;
            boxes.push([...framePoint(r.left, r.top), ...framePoint(r.right, r.bottom)]);
          }
        }
      }
      return boxes;
    };
    const clear = ([x, y], boxes) => {
      const reach = size + 6;
      if (x - reach < fx.BAND_W || y - reach < 0 || x + reach > 1920 || y + reach > 1080) return false;
      return boxes.every(([l, t, r, b]) => x + reach <= l || x - reach >= r || y + reach <= t || y - reach >= b);
    };
    const anchor = (cue, host) => {
      const el = cue.element;
      if (!el?.getClientRects().length) return null;
      const r = el.getBoundingClientRect();
      const shape = el instanceof SVGElement && !(el instanceof SVGTextElement) && el.tagName !== 'g';
      if (cue.anchor === 'center' || el.dataset?.dotAnchor === 'center' || shape) {
        return framePoint(r.left + r.width / 2, r.top + r.height / 2);
      }
      const [left, top] = framePoint(r.left, r.top);
      const [right, bottom] = framePoint(r.right, r.bottom);
      const middle = (top + bottom) / 2;
      const candidates = [[left - gap, top - gap], [left - gap, middle], [right + gap, top - gap],
        [right + gap, middle], [left - gap, bottom + gap], [right + gap, bottom + gap]];
      const boxes = textBoxes(host);
      return candidates.find(point => clear(point, boxes)) ||
        [Math.max(fx.BAND_W + size, left - gap), Math.max(size, top - gap)];
    };
    sync = () => {
      const time = tl.time();
      const index = Math.max(0, hosts.findLastIndex(host => Number(host.dataset.start) <= time));
      const host = hosts[index];
      const local = time - Number(host.dataset.start);
      const next = hosts[index + 1];
      const untilCut = next ? Number(next.dataset.start) - time : Infinity;
      let point = waypoints[index % waypoints.length];
      let previousEnd = 0;
      for (const cue of scenes.get(host.dataset.compositionId || host.id) || []) {
        const arrival = Math.max(0, cue.start - fx.EMPH_LEAD);
        const depart = Math.max(previousEnd, arrival - fx.DOT_MOVE);
        const destination = anchor(cue, host);
        if (!destination) continue;
        if (local < arrival) {
          point = mix(point, destination, (local - depart) / Math.max(arrival - depart, 1e-6));
          break;
        }
        point = destination;
        previousEnd = cue.end;
      }
      if (next && untilCut < fx.WIPE / 2 && local >= previousEnd) {
        point = mix(point, waypoints[(index + 1) % waypoints.length], 1 - untilCut / (fx.WIPE / 2));
      }
      gsap.set(dot, {x: point[0] - size, y: point[1] - size});
    };
    tl.eventCallback('onUpdate', sync);
    sync();
  }

  window.BlackDot = {register, mount, sync: () => sync()};
})();
