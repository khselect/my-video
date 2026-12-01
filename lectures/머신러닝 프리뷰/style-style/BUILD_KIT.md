# 머신러닝 프리뷰 · 장면 제작 키트

## 작업 위치와 상태

- 루트는 `film/index.html`. 1920×1080, 30fps, 218.08초. s01–s32 호스트의 시작과 길이는 오디오 manifest 원값이다.
- 만든 장면은 `film/compositions/s01.html`–`s32.html` (전체 32장면).
- 루트가 `film/assets/kit.css`, `film/assets/vendor/gsap.min.js`, `film/assets/kit.js`를 이 순서로 불러온다. 폰트는 `film/assets/fonts/`에 있다.
- 쓰기 범위는 style-style 내부다. 강의 원문·대본·나레이션 manifest는 읽기 전용이다. 오디오·음악·타이틀 카드·엔드카드는 컴포지션에 넣지 않는다.
- HyperFrames 플러그인 버전은 0.9.3. 번들 `skills/hyperframes/scripts/plugin-cli.mjs`로 실행한다. 첫 묶음에서 npm 캐시에 이 릴리스가 없어 init/CLI 전사를 수행할 수 없었고, 번들의 HTML 형식으로 프로젝트를 구성했다.
- s01–s08 큐는 발화 구간 내 공백 제외 글자 비율로 추정했다. 장면마다 `// timing: estimated`가 있다. 이후 큐는 먼저 로컬 한국어 `transcribe`를 시도하고 작업 폴더에만 결과를 둔다.

## HTML 장면 구조

1. `<template>` 안에 `<div id="root" class="scene" data-composition-id="sNN" data-width="1920" data-height="1080" data-scene-duration="…">`.
2. 루트 안에 `#sNN-cam.scene-camera`와 `#sNN-diagram.diagram` SVG. SVG 좌표는 디자인 데이터로 이곳에 둔다. SVG의 대상별 ID는 모두 `sNN-` 접두어.
3. 카메라와 형제 요소인 `h1.headline` 안에 두 줄 `span`, `p.scene-caption > span`에 해당 나레이션 원문. 좌우 비교는 `.headline.split`.
4. 같은 템플릿의 `<script>`에서 IIFE를 열어 12절 `const FX`와 `const CUES`를 맨 위에 복사한다. `FX.ACCENT`는 `#3EE07C`. 씬별 시각·오프셋·좌표 상수는 `BEATS` 등에 이름 붙여 둔다.
5. `window.LectureKit.createScene({ id: "s09", FX, cues: CUES, camera: "pan", cameraAt: BEATS.pan, focus: "1050px 360px", animate({ shape }) { shape.axis("axis", BEATS.open, [["pin", BEATS.result]]); } });`
6. 각 장면은 키트가, main은 index.html이 createFilm의 반환값을 받아 GSAP paused timeline을 각각 `window.__timelines[id]`에 등록한다. 장면을 루트 타임라인에 중첩하지 않는다. 모든 프레임은 결정적이어야 한다.
7. `zoom-through` 장면은 `entryZoom: "750px 320px"`처럼 진입점 좌표를 넘긴다. 이 좌표와 루트 호스트의 `data-dot-in`을 맞춘다. 도식에만 줌이 들어간다.

## 함수와 클래스

| 함수 | 사용 예 |
|---|---|
| `reveal(key, at, from?, ease?, duration?)` | `reveal("answer", BEATS.answer)` |
| `move(key, at, to, duration?, ease?)` | `move("blank", BEATS.exchange, { opacity: MOTION.hidden }, FX.OUT)` |
| `draw(key, at, duration?)` | `draw("trend", BEATS.trace)`; 실제 SVG path·line 사용 |
| `shape.transform({from,to,at})` | `shape.transform({from:"blank",to:"value",at:BEATS.exchange})` |
| `shape.stack(keys, at, interval)` | `shape.stack(["past","present"], BEATS.first, BEATS.interval)`; 가로선과 라벨, 이전 행 dim |
| `shape.axis(key, at, pins)` | `shape.axis("axis", BEATS.axis, [["pin",BEATS.pin]])` |
| `shape.converge(items, result, at)` | `shape.converge([["left",MOVE.x,MOVE.y]], "result", BEATS.join)` |
| `shape.cycle(path, nodes, at)` | `shape.cycle("loop", [["choice",BEATS.choice]], BEATS.open)`; 고리와 말하는 순서대로 나타나는 노드 |
| `shape.checklist(entries)` | `shape.checklist([["known",BEATS.known],["answer",BEATS.answer]])`; 밑줄만 있는 칸 |
| `shape.sourceFigure(key, at)` | `shape.sourceFigure("figure", BEATS.figure)`; 원문 도판을 panel 위 0.9로 |
| `createFilm(root)` | `createFilm(document.getElementById("root"))`; 루트에서 한 번 호출 |

- `.rule` SVG 무채색 3px 선, `.rule.fine` 2px, `.point` 흰 점, `.ghost` 0.35, `.mark`는 CUE 부모의 색을 따르는 선.
- `.diagram .small` 28px, 기본 36px, `.large` 56px/900. L1 대상 밑에 `.cue-underline` SVG 경로를 넣는다. L2 대상 안에는 `.count-value` tspan을 둔다.
- `.headline` 96px/900, 행간 1.1, 가운데 정렬. `.headline.split` 왼쪽 열 왼쪽·오른쪽 열 오른쪽 정렬. `.scene-caption` 34px/700, 최대 두 줄을 기준으로 프레임 확인.
- `.chart-layer`, `.film-shade`, `.series`, `.scene-transition`, `.film-dot`는 루트 전용이다.

## 스타일과 모션

- 우선순위는 스킬 고정 안무 → 사용자 ★ → motion-rules → 스타일 메모 → style-guide. 강의의 사실·값은 원문과 대본을 따른다.
- 검정 #050505, 흰색 #FFFFFF, 자막 #E8E8E8, 선 #8A8F98, 필요시 어두운 면 #2A2D33. 초록 #3EE07C는 현재 핵심 한 요소와 관통 점 한 개에만 쓴다. 빨강 글자, 카드·둥근 박스·아이콘 원, 범례 및 임의 숫자 금지.
- 장식 꺾은선은 #B8322E / #2F9E5A, 폭 4px, blur 6px, 기본 opacity .45, draw 2.5초 `power1.inOut`. 축·값 없이 유지한다. 하단은 검정 .85 → 투명, 높이 45%.
- 가로 안전영역 x=96–1824. 시리즈 y=54, 오른쪽 40px, 24px. 도식 y=150–640, 제목 y=640–900, 자막 y=930–1026. 분할 도식 가운데 틈 80–120px, 분할선 없음.
- `data-dot-in="x,y"`, `data-dot-out="x,y"`, `data-dot-at="로컬초"`로 점을 핵심 위치에 둔다. 미설정 호스트는 공통 차트 위치를 쓴다. 점 지름 18px, 광원 16px, 장면 사이 0.6초 `power2.inOut`로 차트 꼭짓점을 따라간다.
- 전환은 match-cut(의미 요소와 점 위치 연결), 0.5초 검정 wipe `power3.inOut`, 점 중심 zoom-through. 호스트 시간은 그대로 유지한다. wipe 레이어가 컷 앞뒤를 가로지르고 점과 시리즈는 앞에 남는다.
- push-in 1→1.06/길이 80% `sine.inOut`, pan 0→−4%/0.9초 `power2.inOut`, key-zoom 1→1.12/0.7초 같은 이징. parallax 배경 0.4배·도식 1배·헤드라인 0. 마지막은 pull-out 1.08→1, 길이 90% 이내. L3에서는 읽는 동안 카메라 정지 1.5초 이상 확보한다.
- 헤드라인 줄은 y24→0 + opacity, 0.4초 `power3.out`, 간격 0.12초. 도식 이동 `power2.inOut`, 층이 쌓이는 움직임 `bounce.out`, 짧은 퇴장 0.25초 `power2.in`. 타이핑·글자 blur·linear 이동 금지.
- 읽기 시간은 등장 뒤 글자 수÷5+1.5초, 자막은 최소 1.8초와 발화+0.6초를 기준으로 잡는다. 나레이션 문구와 대본은 그대로 사용한다.
- L1 최대 2/장면, L2 최대 1/장면, L3 전체 최대 분 수+1회. L1은 색 0.25초와 밑줄 0.35초. L2는 원문 값만 0.8초 카운트업, 줌·차트 dim .2. L3는 권장 줄만 초록, 도식 dim .35, 점은 줄 끝. L3가 있는 호스트는 `data-chart-hold="true"`.
- CUE 필드 `text,start,end,level,target`는 장면 로컬 초이며 L2에 `to` 추가. 발화 시작 0.15초 앞, 허용 −0.3~+0.1초, 최소 발화 끝+0.6초 또는 읽기 시간. 다음 강조 0.1초 전에는 이전 강조가 흰색으로 돌아와야 한다. L2·L3 호스트의 `data-chart-dim`은 장면 로컬 큐 시작−0.15초로 둔다.
- 다음 묶음은 원문 도판이 지정된 s21에서 해당 첨부를 작업 폴더의 assets로 복사하고, 나머지 도식은 SVG 선·점·글자로 구성한다.
- 최종 묶음에서 전체 check와 각 장면 15·50·85% snapshot을 확인한다. 자막 충돌·잘림, 초록 동시 1개(+점)와 면적 ≤4%, 전환 빈 화면, 글자 읽기 시간, 카메라 정지를 점검한다. MP4 렌더는 별도 지시에 따라 Studio 6단계가 담당한다.
- s09–s16은 로컬 CLI 캐시 부재로 글자 비율 추정 시각을 사용했다. 현재 강조 합계 L1 12 / L2 3 / L3 1, 추정 16개 장면. 최종 보고에서 전체 수를 다시 센다.

- s17–s24 제작 완료. s21 원문 도판은 `film/assets/data-split.png`. 이번 묶음 L1 8 / L2 0 / L3 0, 추정 8개 장면. 누적 L1 20 / L2 3 / L3 1, 추정 24개 장면.

- s25–s32 제작 완료. 추가 강조 L1 6 / L2 1 / L3 1. 한국어 전사 실행 실패로 발화 구간 글자 비율을 적용했다. 전체 L1 26 / L2 4 / L3 2, 추정 32개 장면.
