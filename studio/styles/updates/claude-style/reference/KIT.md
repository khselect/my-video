# 클로드 스타일 공용 키트 사용법 (rev.3)

`kit.js`·`kit.css`는 카드에 들어 있는 공용 키트다. 처음 판은 'RAMS 용어 지도'(45장면)를 rev.2 규칙대로 만들면서 생긴 키트다.
**고치지 않고 쓴다.** 꼭 필요한 부품이 없으면 `film/assets/kit-local.js`·`kit-local.css`에 더한다. 루트가 이미 불러온다.

## Studio 가 미리 준비하는 것 (제작 도구는 만들거나 복사하지 않는다)

| 파일 | 내용 |
|---|---|
| `film/assets/kit.js`·`kit.css` | 이 키트 |
| `film/assets/claude.css`·`iso.js`·`fonts/`·`vendor/gsap.min.js` | 카드 공용 부품 |
| `film/assets/studio.js` | `window.STUDIO` — 장면별 대본(`narr`), 단어 시각(`words`, wav 초), 길이, 목소리 시작(`lead`), 무대, 전환, 카메라, 마지막 장면 여부, 옵션(강조색·자막) |
| `film/index.html` | manifest 대로 장면 자리 + 장 표지 층. **장 표지는 `<!--CHAPTERS-->` 칸에만 쓴다** |

## 장면 파일 형식

```html
<template>
  <style>#root{position:absolute;inset:0}  /* 장면 고유 값만 */</style>
  <div id="root" data-composition-id="sNN" data-width="1920" data-height="1080">
    <div id="sNN-stage" class="stage dark">          <!-- dark | cream (studio.js 의 무대와 같게) -->
      <div id="sNN-cam" class="cam"> 바닥 판·블록·평면 도식·이름표 (카메라 층) </div>
      인용 카드(.quote)·터미널(.term)·제목(.headline) = 카메라 바깥 (stage 바로 아래)
    </div>
  </div>
  <script>(() => {
    // DESIGN: msg="한 줄 메시지" · items=[이름 붙은 항목…] · mode=T|F|A|C|3D-B|3D-D|3D-E (이유)
    const CUES = [{ word: "대본 낱말", level: "L1", target: "data-target 이름" },
                  { word: "구십구점구", level: "L2", target: "out", to: 99.9, fmt: { dec: 1, suffix: " %" } }];
    const K = CK.scene("sNN", { cues: CUES });        // 대본·단어 시각·길이·전환·카메라는 studio.js 에서
    K.enter("#sNN-a", K.at("낱말"), "card");
    K.done();
  })();</script>
</template>
```

- **적지 않는 것.** FX 상수(키트의 `CK.FX`, 강조색은 Studio 옵션), 대본·단어 배열(`studio.js`), 시각 숫자(`K.at('낱말')`), 자막(키트가 대본을 28자 이하 구절로 나눠 자동으로 만든다), 장 표지(루트).
- **바꿀 때만 적는 것.** `CK.scene(id, { cues, camera: "still", entry: "build", focus: {target, at}, fx: { FOCUS_TO: 1.05 } })`.
  - 구성표와 다르게 고르면 그 값이 우선한다.
  - 장면 고유 FX 값을 바꿀 때는 이유를 주석으로 남긴다.
- **CUES**: `{word, n?, until?, level, target, to?, fmt?}`.
  - `word`: 대본 낱말(부분 일치)이다. `n`은 같은 낱말이 여러 번 나올 때 몇 번째인지다(0부터).
  - `until`: 강조를 유지할 끝 낱말이다.
  - L2 카운트업은 대상 요소에 `data-count="시작값"`을 두고 `to`에 원문 숫자를 적는다.
- **강조 대상**: HTML에 `.hi`를 쓰지 않고 `data-target` + CUES로 켠다. 예외는 L3 결론 알약(`pill hi`)뿐이다.
- **좌표**: 1920×1080 px 숫자로 쓴다. 등장은 키트가 FX.EMPH_LEAD(0.15초)만큼 앞당긴다.

## 키트 함수 (`CK.*` 전역, `K.*` 장면)

| 함수 | 한 줄 사용 예 |
|---|---|
| `K.enter(sel, t, kind, {stagger, exact})`<br>kind: floor·block·pill·card·fade·row·range·pillar·grow·draw·now | `K.enter(".sNN-el", K.at("요소와"), "pill", {stagger: CK.FX.ROW_STAGGER})` |
| `K.exit(sel, t)` / `K.swap(out, in, t, kind)` (빌드 전환) | `K.swap("#sNN-h1a", "#sNN-h1b", K.at("필요할"))` |
| `K.at('낱말', n)` / `K.end('낱말', n)` / `K.lead(t)` | 말하기 시작·끝 시각 (장면 로컬 초) |
| `K.place(sel, x, y, ax, ay)` 기준점 배치 (CSS transform 대신) | `K.place("#sNN-neq", 960, 533, .5, .5)` |
| `K.hi(el, on, t)` 직접 색 바꾸기 (살구 구절 쓸림 포함) | `K.hi(document.getElementById("sNN-m1"), true, K.lead(K.at("조건과")))` |
| `K.focus(target, t)` · cfg `camera: "focus", focus: {target, at}` | `focus: {target: "map", at: 3.8}` |
| `K.count(sel, from, to, t, {dec, prefix, suffix})` 원문 수치만 | `K.count("#sNN-out", 0, 99.90, K.at("구십구점구"), {dec: 2, suffix: " %"})` |
| `K.type(sel, t, dur)` 입력 줄 타이핑(steps) | `K.type("#sNN-typed", K.at("설명용"), 1.0)` |
| `K.now(sel, t)` 터미널 현재 행 (앞 행 되돌림) · `K.check(sel, t)` ✓ 켜기 | `K.now("#sNN-r1", K.at("확인한")); K.check("#sNN-ok1", K.at("단정하지"))` |
| `K.encircle(sel, t)` 표 열·칸에 테라코타 테두리 (카메라 층에 그림) | `K.encircle(".sNN-safe", K.at("안전성과"))` |
| `K.iso(sel, svgInner)` · `K.pin(sel, v, x, y, z, side)` 이름표 (side n/s/e/w/c/ne/nw) | `K.pin("#sNN-pR", v, 0, 0, .35, "n")` |
| `CK.blockHi(v, x, y, w, d, h, tone, attrs)` · `CK.tileHi(v, x, y, label, tone, attrs)` 강조 = terra 덧그림 | `g += CK.tileHi(v, 0, 0, "R", "paper", 'data-target="R"')` |
| `CK.lift(svg, px)` 위에 얹는 블록(뚜껑·판) | `g += CK.lift(v.block(0, 0, 3, 1, .2, "paper"), 1.2 * v.u)` |
| `CK.elbow(x1, y1, x2, y2)` 꺾인 연결선 d | `<path class="flat-link" d="${CK.elbow(960,312,560,520)}"/>` |
| `CK.arc(x1, y1, x2, y2, bend)` → `{d, head}` 휜 화살표 + 열린 V 촉 · `CK.head(x, y, deg)` | `<path class="flat-link hi" d="${a.d}"/><path class="arrow-head" d="${a.head}"/>` |
| `Iso.view({ox, oy, u})` → `v.floor/block/tile/shadow/pt/at/link` (iso.js) | `const v = Iso.view({ox: 960, oy: 330, u: 150})` |

**kit.css 부품**: `.cam` `svg.links` `.link-tag`(선 위 이름 36px) `.neq` `.stamp`(도장) `.xmark`(✕) `.tagline` / `.tagline.box`(설명용 가정 같은 꼬리표 26px) `.seg` / `.seg.ghost`(가로 막대 칸, grow 등장) `.t-line` `.t-tick`(시간축) `.ftable`(원문 표: span 칸, `.h` 머리, `.muted`) `.encircle` `.term .row .wait`(확인 필요 칩) `.term .row .out`(결과 칸) `.term .note` `.hl-swap`(T 두 상태)

**claude.css 부품**: `.headline .lead/h1/.sub/.keys` `.flat(.xl .hi .ghost)` `.range > .tag` `.group-tag` `.flat-link(.hi)` `.pill(.hi .small, .kick)` `.quote .meta b .mark` `.term .bar .body .ask .row(.now) .done` `.bignum` `.axis-label` `.arrow(.quiet)` `.source` `.pin` `.leader`

## 방식별로 그리는 법 (0절 판단이 먼저 — 아래는 출발점)

- **T 글 중심**
  - 대상이 없는 질문·주장·안내 장면이다. `.headline`(`.lead` 머리 줄 + `h1` 한 줄 메시지)에 `.keys` 알약 1~3개를 두고, 그중 하나만 강조한다.
  - 두 상태로 바뀌면 `.hl-swap`에 `h1` 두 개를 겹치고 `K.swap`으로 바꾼다.
- **F 평면 도식**
  - 두 개념 대조: 좌우 `.flat` + 가운데 `.neq`나 화살표.
  - 범위·포함: `.range`를 겹친다. 지금 말하는 범위만 강조한다.
  - 목록: 같은 폭 상자 줄 + `CK.elbow` 연결선.
  - 식과 빠진 항목: 위 `.flat.xl`, 아래 `.flat.ghost`를 점선으로 잇는다.
  - 시간축: `.t-line`, `.t-tick`, `.axis-label`(원문 연도만).
  - 두 상태 오가기: `.flat` 두 개 + `CK.arc` 왕복 화살표. 지금 방향만 `.hi`, `arrow-head`를 쓴다.
  - 막대 비교: `.seg`를 grow로 등장시킨다. 수치 눈금은 쓰지 않는다.
- **A 인용 카드**
  - `.quote`(meta 머리 `<b>원</b>출처`) 본문에 `.mark` 구절 1~3개를 둔다. 아래에 작은 F 도식(범위·상자) 하나까지 둘 수 있다.
  - 원문 표 자체를 보여 줄 때는 `.ftable`을 카드처럼 크게 쓰고, 강조 칸은 `K.encircle`로 표시한다.
- **C 터미널**
  - 위 가운데 `.pill` 표지(L1), 그 아래 `.term`(top 270)에 `.ask` 입력 줄과 `.row` 행을 둔다.
  - 등장은 `K.enter(rows, t, "row")`, 지금 행은 `K.now`, 끝난 행은 `K.check(".done")`(연녹 ✓만)를 쓴다. 확인 못 한 것은 `.wait`로 둔다.
- **3D (B·D·E)**
  - 높이·부피·위치가 뜻일 때만 쓴다.
  - E 번호 타일: `CK.tileHi` 줄을 놓고 타일마다 `K.pin` 이름표를 붙인다.
  - 집합의 관계: 타일 사이 `v.link` 테라코타 선 + 판 가운데 같은 크기 알약(`scene-R.png`).
  - D 기둥: `v.block(…, pillar)` 높이를 원문 수치에 비례시키고, 오른쪽에 `.bignum`을 둔다.
  - 받침 구조: 기둥 위 판을 `CK.lift`로 얹는다. `lift`한 g에 gsap을 걸면 변환이 덮이므로 바깥 g를 감싸 움직인다.
  - 블록과 같은 `data-target`의 이름표가 40px 안에 있어야 한다.
- **3D 후보 찾기** (강의 전체 3D 30~50% 권장 — 표·칸·코드를 다루는 강의도 아래 모양은 3D 로 옮길 수 있다)
  - 계층·포함(시스템 → 하위 → 부품, 코드 한 자리씩 붙는 계층): 아래 판 위에 한 층씩 쌓는 블록(`CK.lift`), 층마다 이름표.
  - 순서·등급·단계(1~4급, 1~3단계): 높이가 다른 기둥(D) — 원문 수치가 없으면 순서만 뜻하는 같은 간격의 높이로, 수치를 지어내지 않는다.
  - 같은 집합의 여러 항목(여덟 가지 유형, 다섯 칸): 번호 타일 격자(E) + 타일마다 `K.pin`.
  - 실제 사물·배치(편성의 차량, 부품 위치): 블록 줄 — 위치가 뜻이다.
  - 3D 로 옮기지 않는 것: 질문·주장(T), 원문 인용(A), 점검표·입력(C), 두 개념 대조·화살표 하나로 끝나는 관계(F).
- **선은 무언가를 잇는다**: 연결선·밑줄·괄호의 양 끝은 글자·도형·상자에 닿아야 한다. 잇는 대상이 없는 장식 막대는 그리지 않는다(Studio 점검 '떠 있는 선' 오류).

## Studio 가 제작 뒤에 하는 점검 (tools/scene_check.mjs)

장면마다 15·50·85% 시점을 브라우저로 열어 잰다. **오류**가 나면 그 장면만 '고치기'로 다시 맡긴다.
- 오류: 스크립트 오류, 글자 상자 겹침, 화면 밖 글자, `// DESIGN:` 없음, 직접 그린 `<polygon>`, 떠 있는 선(양 끝이 아무것도 잇지 않는 막대)
- 주의: 22px 미만 글자, 이름표가 블록에서 40px 넘게 떨어짐, 이름표 없는 블록, FX·대본 복사
- 방식 비율: 사물 그림이 '블록'인 강의에서 전체 제작 뒤 3D 가 30% 미만이면 Studio 가 '3D 비율 맞추기'로 후보 장면을 3D 로 다시 맡긴다. 묶음 지시문에도 지금까지의 방식 배분이 들어간다.

결과는 `qa/scene_check.json`·`.md`에 남는다. 그래서 제작 도구는 스냅샷을 찍어 이 항목들을 직접 검사하지 않는다. 마지막 실행에서 `npx hyperframes check film` 오류만 0으로 만든다.
