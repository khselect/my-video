# 심플 그린 제작 키트

「고장 나기 전에, 데이터로 먼저」 · 1920×1080 · 30fps · 634초.
만든 장면: s01–s08, s09–s16, s17–s24, s25–s32, s33–s40, s41–s48, s49–s56, s57–s64, s65–s72, s73–s75. 전체 75개 장면이 루트에 연결되어 있다.

## 파일과 이어서 만드는 순서

- `film/index.html`은 나레이션 manifest의 75개 ID·시작·길이를 그대로 가진다. 대본은 상위 폴더 `scenes.json`, 원문은 `source/source.md`, 원본 도표는 `source/original.html` 및 `build/html-slide-index.json`에서 읽는다. 초 단위의 반올림 표기 대신 manifest의 정밀도를 유지한다.
- 장면은 `film/compositions/sNN.html` 하나씩만 쓴다. 다음 묶음은 대상 슬롯에 `data-pending-src`를 `data-composition-src`로 바꾸고 카메라·점 메타데이터를 추가한다. 파일이 아직 없는 슬롯은 pending 그대로 둔다.
- `film/assets/green.css`는 타이포·고정 층·세 가지 배치, `film/assets/green.js`는 FX·이징·타임라인과 전환이다. 모든 장면이 같은 CSS·JS와 로컬 GSAP을 쓴다. 폰트는 `film/assets/fonts`의 Pretendard 400·700·900.
- `film/assets/train.svg`는 남색 몸체에 청록 창·보조 면으로 그린 전동차. 장면 안 SVG에서 `<image href="assets/train.svg" …/>`로 재사용한다. 다른 부품도 평면 채움으로 그리며 원본 도표 이미지는 로컬 자산으로 둔다.

## 토큰과 배치

| 항목 | 값 |
|---|---|
| 바탕 · 주색 · 강조 · 글자 · 보조 | `#F3F6F8` · `#0E7C7B` · `#CA5524` · `#14213D` · `#4A5568` |
| 옅은 면 · 창 · 눈금 · 기준선 · 흰색 | `#DEEAEC` · `#A6D5D3` · `#CEDAE1` · `#94A3B8` · `#FFFFFF` |
| 고정 층 | 왼쪽 띠 32px, 시리즈 표기 위 48px·오른쪽 64px·26px, 기준선 y 890·x 60–1860·6px |
| 자막 | x 120–1800, y 930–1026, 40px·600 남색, 가운데 정렬, 상자 없음 |
| A | 왼쪽 x 120–880. 큰 값·개념 y 140–460, 보조 y 470–520, 제목 y 550–760, 태그 y 790–862. 오른쪽 SVG viewBox `0 0 907 743`, 원점 (932,147) |
| B | 제목 x 120·y 107, 수치 배지 y 330, 그림 y 400–890, SVG viewBox `0 0 1728 490`, 원점 (110,400). 태그 오른쪽 아래 |
| C | 글자는 A와 동일. 확대된 사물은 그림 우측·기준선 위. 색 있는 설명선 하나를 핵심과 연결 |
| 글자 | A/C 제목 86px·900, B 제목 96px·900, 수치 최장 폭 760px, 수치 보조 40px·700, 데이터 라벨 30px·700. 태그 2–3개, 마지막 청록 |
| 이징 | 등장 `power3.out`, 이동 `power2.inOut`, 색·선 `power2.out`, 카메라 밀기·당기기·시차 `sine.inOut`, 팝 `back.out(1.8–2.2)` |

## 장면 구조와 함수

`s01.html`(A), `s03.html`(B), `s04.html`(C)를 복사 출발점으로 삼는다.

1. `<template>` 안에 `<section id="sNN" data-composition-id="sNN" class="green-scene layout-A" …>`를 놓는다. `data-length`, `data-shape`, `data-camera`, `data-camera-at`, `data-origin`을 지정한다. `data-origin`은 화면 절대 좌표다.
2. `.camera-window > #sNN-cam.cam > svg.art` 안에 SVG를 직접 작성한다. `.copy.stat`, `.copy.stat-note`, 두 span의 `.scene-title`, `.tags > .pill`, `.caption`은 카메라 밖에 둔다. 자막은 장면 나레이션 그대로 둔다. 길어서 96px에 담기 어려우면 문구 변경 없이 발화 구절로 나눈다.
3. 아래 스크립트 IIFE 맨 위에 기존 장면의 `const FX` 묶음을 복사하고 `const CUES`를 적는다. `window.__timelines["sNN"] = Green.setup("sNN", FX, CUES)`로 등록한다. 별도 전역 변수, 재생 타이머, 난수, 런타임 요청을 두지 않는다.
4. 추가 움직임은 `Green.setup(id, FX, CUES, (tl, root) => { … })` 콜백에 두고 root 범위에서 대상을 선택한다. 좌표·초는 도식 및 발화 데이터로 적고 효과의 시간·크기는 `FX`·`Green.M`, 이징은 `Green.E`를 사용한다.

| API·클래스 | 한 줄 사용 예 |
|---|---|
| `Green.appear(tl,nodes,at,options)` | `Green.appear(tl, [row], at, { y: 0 })` |
| `Green.draw(tl,paths,at)` | `Green.draw(tl, [curve], at)` |
| `.art .rule / .guide / .route` | `<path class="route" data-draw data-beat="1.2" d="…"/>` |
| `.art .label / .value / .teal` | `<text class="value teal" x="…" y="…">원문 값</text>` |
| `data-beat / data-check / data-object` | `<g data-beat="…" data-check>…</g>`는 확인 표시, `<image data-object …/>`는 사물 등장 |
| `data-grid / data-draw / data-area` | axis 눈금 → 실제 데이터 선 → 옅은 면. SVG 선에는 실제 좌표만 입력 |
| `data-cycle-ring` | `<path class="guide" data-cycle-ring d="…"/>`는 고리 그리기 |
| `.source-paper` | `<rect class="source-paper" x="…" y="…" width="…" height="…"/>` 위에 출처 그림을 둔다 |
| `.callout / .annotation / data-l2` | `<g data-l2>…꺾인 점선과 굵은 라벨…</g>` 안이 하나의 강조 대상. 숫자는 CUES의 target으로 참조 |

## 장면 형태

- `axis` B · 같은 기준선에 실제 값을 비교한다. 수치 없는 관계는 설명용 모식도로 표시한다.
- `transform` C · 이전 상태가 관통 점을 따라 바뀐다. 사용자 표가 A/C를 정한 경우 그 값을 사용한다.
- `stack` A · 선이 얇은 기록 행을 위에서 차례로 쌓는다. 같은 값이라도 색과 라벨·위치로 구분한다.
- `converge` A · 입력마다 연결선을 그려 하나의 결과로 모은다. 원인을 말하기 전에 결과를 강조하지 않는다.
- `cycle` B · 회색 고리와 남색 알약 노드. 다음 장면 준비 시 점의 경유 좌표는 루트 코드를 확장해 동기화한다.
- `checklist-terminal` A · 밑줄 칸과 청록 원의 흰 체크. 두 조건을 발화 순서대로 표시한다.
- `source-figure` B · 흰 판·2px grid 테두리·12px 모서리. 원문에서 실제 도표와 수치를 발췌하고 주황은 지목한 한 곳에만 쓴다.

## 관통 요소와 카메라

- 루트 `.thread` 하나를 모든 장면 위에 둔다. 지름 26px 주황 점에 흰 테두리 6px. 별도 복제 점을 장면에 그리지 않는다.
- 루트 호스트의 `data-dot="x,y"`는 절대 화면 좌표, `data-origin="x,y"`와 `data-camera-at`은 장면과 같아야 한다. 이동이 있으면 `data-dot-from="x,y"`와 `data-dot-at`을 준다. 점은 카메라 보정과 함께 움직인다. 전환에서는 상단 옅은 청록 선 y 20–140의 꼭짓점을 지난다.
- push-in 1→1.06 / 80% 길이. key-zoom 1→1.12 / 0.7초. pan -4% / 0.9초. 시차 배경 0.4배·그림 1배·글자 정지. 마지막 pull-out 1.08→1 / 90%. L3·값 읽기 구간에 카메라를 멈춘다.
- wipe 0.5초, 청록 앞날 12px. match-cut은 점·비슷한 형상으로 연결한다. zoom-through는 점 쪽에서 그림을 열며 제목과 자막을 고정한다. 전환 중 화면이 비는지 마지막 묶음에서 경계 프레임으로 확인한다.

## 타이밍·검수

- CUES 형식 `{text,start,end,level,target,to?}`. L1 1–2개, L2 최대 1개, L3는 전체 최대 11개로 분산하고 1.5초 이상 정지한다. L2 숫자·눈금은 원문에서 가져오고 카운트업의 끝값을 `to`로 둔다. `data-l2` 루트 호스트 값은 큐 시작 −0.15초, L3 정지 시각은 `data-camera-stop`에 둔다.
- 단어 시각은 로컬 WAV의 단어 인식을 우선한다. CLI 불가 시 manifest의 voice_start−start 및 voice_seconds 안에서 비공백 글자 수 비율로 계산하고 `// timing: estimated`를 적는다. 이번 8개 장면은 플러그인 CLI 0.9.3을 npm에서 받을 수 없어 이 방식으로 추정했다.
- 반응은 단어 시작 약 0.15초 전, −0.3~+0.1초 범위. 강조 색·선은 0.25~0.45초, 읽을 글자는 글자 수÷5+1.5초 기준. 짧은 후반 숫자 발화와 읽기 시간은 미리 보이는 일반 값·뒤에 켜지는 설명선으로 조정할 수 있다.
- 주황은 점과 추가 1곳만. 색 면적 3% 이내. 굵은 28px 이상 글자·점·선에만 쓰며 연한 회색은 글자로 쓰지 않는다. 그림자·광택·그라데이션·어두운 배경·사진 배경·인물·카드 나열을 피한다.
- 마지막 묶음에서 HyperFrames check와 장면별 15·50·85% snapshot, 경계 프레임을 확인한다. 자막·글자 잘림·빈 화면·주황 예산·숫자 출처를 확인한다. 플러그인에서는 번들 `skills/hyperframes/scripts/plugin-cli.mjs`를 사용한다. 나레이션·음악 합성과 최종 렌더는 Studio 단계에 맡긴다.
- 완료 보고에는 관통 요소·카메라·전환 한 줄씩과 L1/L2/L3 수, 추정 장면 수, 그래프 수치 출처를 적는다.

- s09–s16은 플러그인 CLI 캐시 부재로 추정 타이밍을 사용했다. s09는 원문 확보 확률식의 92%–94% 구간을 발췌했다.

- s17–s24는 추정 타이밍을 사용했다. s20·s21·s23의 비용 곡선은 원본 door 도표의 계산식에서 발췌했다.

- s25–s32는 추정 타이밍을 사용했다. s25의 중간 셀은 호스트의 `data-dot-via`와 `data-dot-via-at`으로 지정한다.

- s33–s40은 CLI 캐시 부재로 발화 길이 기반 추정 타이밍을 사용했다. s36–s37은 원본 anom 그래프의 월 헛경보 1건 구간을 발췌했다.

- s41–s48은 발화 길이 기반 추정 타이밍을 사용했다. s42는 원본 rankCurve의 점검 비율 0–60% 구간을 발췌했고, s44는 상위 10% 점검에서 발견한 고장 비율 46%와 61%를 비교한다.

- s49–s56은 추정 타이밍을 사용한다. s51은 원문 교체 기준표, s55는 예비품 수량, s56은 차량 연평균 비용 도표의 세 선을 발췌했다.

- s57–s64는 로컬 HyperFrames 0.9.10과 CPU Whisper small의 한국어 단어 시각을 사용했다. 렌더러가 호스트 ID·duration을 변환할 때를 위해 공통 키트는 호스트 내부 장면과 manifest의 data-length를 참조한다.

- s65–s72는 CPU Whisper small 한국어 단어 시각을 사용했다. s69의 일정 축은 원문 적용 순서의 0~6개월·6~12개월이다.

- s73–s75는 CPU Whisper small의 한국어 단어 시각을 사용했다. s73은 시범 전후 관측값을 비워 두었고, s75는 결론 발화에 맞춰 카메라를 고정한다.
