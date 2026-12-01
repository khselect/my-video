(() => {
  const ease = {
    enter: 'power3.out', leave: 'power2.in', move: 'power2.inOut',
    camera: 'sine.inOut', pop: 'back.out(1.8)', stack: 'bounce.out',
  };
  const cameras = {
    'push-in': { scale: 1.07 }, 'pull-out': { scale: 1 },
    'key-zoom': { scale: 1.07 }, pan: { x: -60 }, tilt: { y: -34 },
    parallax: { x: -42 }, focus: { scale: 1.04 },
  };

  function scene(id) {
    const root = document.querySelector('[data-composition-id="' + id + '"] .stage');
    const tl = gsap.timeline({ paused: true });
    const select = (selector) => root.querySelectorAll(selector);
    const fromTo = (selector, from, to, at) => {
      tl.fromTo(select(selector), from, { ease: ease.move, ...to }, at);
    };
    return {
      tl, fromTo,
      show(selector, at, options = {}) {
        const { y = 14, duration = .42, stagger = .08, curve = ease.enter } = options;
        fromTo(selector, { opacity: 0, y }, { opacity: 1, y: 0, duration, stagger, ease: curve }, at);
      },
      stack(selector, at) {
        this.show(selector, at, { y: -30, duration: .54, curve: ease.stack });
      },
      move(selector, from, to, at, duration = .65) {
        fromTo(selector, from, { ...to, duration }, at);
      },
      draw(selector, at, duration = .55) {
        fromTo(selector, { strokeDasharray: 1, strokeDashoffset: 1 },
          { strokeDasharray: 1, strokeDashoffset: 0, duration }, at);
      },
      camera(kind, at, duration, options = {}) {
        const { x = 0, y = 0, scale = kind === 'pull-out' ? 1.07 : 1 } = options.from || {};
        const curve = kind === 'key-zoom' ? ease.move : ease.camera;
        fromTo('.cam', { x, y, scale },
          { ...cameras[kind], ...options.to, duration, ease: curve }, at);
        if (kind === 'parallax') {
          fromTo('.depth', { x: 0 }, { x: 21, duration, ease: curve }, at);
        }
        if (kind === 'focus' && options.subject) {
          fromTo(options.subject, { opacity: 1 }, { opacity: .48, duration, ease: curve }, at);
        }
      },
      finish() {
        // Keep the held-out label hidden until its cover starts opening.
        if (id === 's23') this.show('svg > text:nth-of-type(2)', 1.9, {y: 0});
        window.__timelines[id] = tl;
      },
    };
  }

  function thread(tl, clips) {
    const marker = document.getElementById('price-tab');
    const positions = {
      s01: [1416, 452], s02: [1416, 744], s03: [474, 356], s04: [1394, 654],
      s05: [1394, 654], s06: [1500, 453], s07: [1500, 452], s08: [1416, 452],
      s09: [950, 452], s10: [950, 452], s11: [1416, 452], s12: [950, 452],
      s13: [950, 452], s14: [950, 452], s15: [1416, 452], s16: [1416, 452],
      s17: [950, 452], s18: [950, 452], s19: [1416, 452], s20: [950, 452],
      s21: [950, 452], s22: [1416, 452], s23: [1416, 452], s24: [1416, 452],
      s25: [1416, 452], s26: [950, 452], s27: [1416, 452], s28: [950, 452],
      s29: [950, 452], s30: [1416, 452], s31: [1416, 452], s32: [1416, 452],
    };
    function rest(clip, matchStart = false) {
      const [x, y] = matchStart && clip.id === "s02" ? positions.s01 : positions[clip.id];
      return { x, y, scaleX: 1, scaleY: 1, opacity: .85 };
    }
    tl.set(marker, rest(clips[0]), 0);
    clips.slice(1).forEach((clip, index) => {
      const previous = clips[index];
      const at = Number(clip.dataset.start);
      const from = rest(previous);
      const to = rest(clip);
      const transition = previous.dataset.transition;
      if (transition === 'match-cut') {
        const start = rest(clip, true);
        if (from.x !== start.x || from.y !== start.y) {
          tl.to(marker, { ...start, duration: .18, ease: ease.move }, at - .18);
        }
        if (start.x !== to.x || start.y !== to.y) {
          tl.to(marker, { ...to, duration: .45, ease: ease.camera }, at + .12);
        }
        return;
      }
      const spread = transition === 'zoom-through' ? [4, 4] :
        transition === 'wipe' ? [7, 1] : [3, 2];
      tl.fromTo(marker, from, {
        x: (from.x + to.x) / 2, y: (from.y + to.y) / 2,
        scaleX: spread[0], scaleY: spread[1], opacity: .48,
        duration: .2, ease: ease.move, immediateRender: false,
      }, at - .2);
      tl.to(marker, { ...to, duration: .3, ease: ease.enter }, at);
    });
  }

  window.LectureKit = { ease, scene, thread };
  window.__timelines = window.__timelines || {};
})();
