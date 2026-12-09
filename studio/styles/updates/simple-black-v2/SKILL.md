# 참고 스타일 메모 — 심플 블랙 rev.2 (짙은 정보형 · 네온 그린 강조 · 자막 없음)

> 이 메모는 `studio/styles/simple-black-v2.json`이 장면 제작 때 읽는 고정 연출 규칙이다. 기존 `video-skills/style/` 카드는 보존하고, 이 폴더는 v3 품질 구조를 짙은 톤으로 옮긴 신규 카드다.

| 항목 | 내용 |
|---|---|
| 한 줄 요약 | 거의 검정인 바탕에 흐린 데이터 선을 깔고, 왼쪽 큰 수치·두 줄 제목·태그와 오른쪽 그래프·사물을 한 화면에 배치한다. 핵심 한 곳만 네온 초록으로 켠다. |
| 화면 | 심플 그린 rev.3과 같은 정보형 구조·FX·CUES·카메라·전환·검수. 색과 바탕만 짙은 톤으로 바꾼다. |
| 자막 | **기본 끔.** 하단 자막 구역을 예약하지 않고, 기준선 아래까지 그래프·사물·태그를 확장해 가독성을 높인다. |
| 근거 | 기존 심플 블랙 카드의 짙은 톤·초록 단일 강조를 유지하고, v3의 품질 우선 규칙을 적용한 설계값이다. |

## 색과 금지 규칙

| 토큰 | 값 | 용도 |
|---|---|---|
| `BG` | `#050607` | 바탕 |
| `INK` | `#FFFFFF` | 제목·핵심 글자 |
| `CAPTION` | `#E8E8E8` | 켰을 때만 쓰는 자막·보조 설명 |
| `MUTED` | `#8A8F98` | 축·설명·일반 라벨 |
| `PANEL` | `#1B2427` | 평면 그래프 면·사물 몸체 |
| `ACCENT` | `#3EE07C` | 지금 말하는 핵심·관통 점·권장 결과 |
| `CHART_UP` | `#2F9E5A` | 흐린 상승 선·면 |
| `CHART_DOWN` | `#B8322E` | 흐린 위험·하락 장식선만 |

- 초록은 동시에 한 요소와 관통 점에만 쓴다. 빨강은 글자에 쓰지 않고 흐린 배경 선에만 쓴다.
- 그라데이션·그림자·사진 배경·인물·외부 CDN·참고 영상의 로고·문구를 쓰지 않는다.
- 그래프·눈금·수치는 원문과 대본에서 확인한 값만 쓴다. 근거 없는 값은 선·도식·관계로 표현한다.
- 둥근 카드 목록을 화면 전체에 반복하지 않는다. 태그는 짧은 어두운 알약 또는 밑줄로 제한한다.
- 자료의 차량이 전동차·철도 차량이면 자동차·버스·트램이 아니라 **현대식 지하철 전동차**로 만든다. 연결된 차체, 전면 운전실 창, 반복되는 출입문·창문, 지붕 설비를 평면 면으로 보여 주고 사람·역·선로 배경·문자·로고는 넣지 않는다.
- 차량은 선·점만으로 만든 빈약한 도식이 아니다. 차체·창·문·지붕 설비를 채운 면으로 구분해 작은 화면에서도 철도 차량 실루엣이 읽히게 한다. 방향은 다음 설명·그래프 쪽을 향하게 한다.
- SVG 방식은 제공된 `reference/subway-train.svg`를 먼저 읽고 `film/assets/subway-train.svg`로 복사해 첫 키트에서 한 번 등록한 뒤 모든 장면에서 재사용한다. local 방식도 지하철 전동차 PNG를 한 번만 생성하고 `BUILD_KIT.md`에 경로·비율·방향을 기록한다. 장면마다 새 차량을 만들거나 차종·색·방향을 바꾸지 않는다.
- 생성 이미지·SVG는 주제 사물만 담당한다. 말풍선·버튼·화살표·축·그래프·라벨·문자·로고처럼 코드가 그릴 요소는 이미지 안에 넣지 않는다(`no text, no labels, no UI, no arrows, no diagram, no speech bubble`). 같은 의미를 이미지와 모션그래픽에 중복해서 그리지 않으며, z-index로 겹침을 숨기지 않는다.

## 화면 구성 — 자막 공간을 콘텐츠로 회수

1920×1080, 로컬 Pretendard, 카메라 밖 고정 층을 사용한다.

- 왼쪽 띠: x 0–30, 전체 높이, `ACCENT`.
- 시리즈 표기: 오른쪽 위 x 1856, y 48, 26px `MUTED`. 바탕 선은 이 표기 뒤로 지나가지 않는다.
- 기본선: y 985, x 60–1860, 6px `MUTED`. **자막 때문에 y 890에서 멈추지 않는다.**
- 왼쪽 정보 열: x 120–880, y 130–930. 큰 수치, 수치 설명, 두 줄 제목, 태그를 층층이 놓는다.
- 오른쪽 그림 열: x 960–1800, y 130–940. 그래프·도식·평면 사물을 충분히 크게 그린다.
- 배치 A: 왼쪽 정보 열 + 오른쪽 실제 데이터 그래프.
- 배치 B: 상단 두 줄 제목·작은 수치 아래에 좌우 비교·순환·넓은 그래프를 y 330–900까지 펼친다.
- 배치 C: 왼쪽 설명과 오른쪽 큰 사물·변화 지점을 배치한다.
- `captions = off`이면 `.caption`을 만들지 않는다. 화면 아래 930–1026px도 그림·기준선·태그가 사용할 수 있다.
- 캡션을 켠 경우에만 930–1026px에 40px 자막을 놓지만, 이 카드의 기본 제작은 끔이다.

### 글자와 안전 여백

- 큰 수치 200–300px, 제목 84–104px, 수치 설명 38–44px, 라벨 28–44px, 태그 30–34px.
- 한글 제목은 왼쪽 열 폭 안에서 줄을 직접 나눈다. CSS `nowrap`으로 화면 밖으로 밀지 않는다.
- key-zoom 1.12와 pan −4%가 끝난 상태에서 제목·수치·태그·SVG 라벨의 `getBoundingClientRect()`를 검사한다.
- 화면과 해당 배치 구역의 안쪽에 최소 40px 여백을 둔다. 넘치면 글자 크기·기준점·카메라 배율을 낮춘다.
- 에셋과 모션그래픽은 `.asset-layer`와 `.motion-layer`로 분리한다. 카메라·등장 모션 적용 뒤 `getBoundingClientRect()` 기준으로 이미지·SVG와 선·라벨·카드 사이에 최소 32px 간격을 확보한다. 원문 그림에 내부 UI가 있으면 그 영역에는 새 그래픽을 추가하지 않는다.

## 움직임·강조·전환

- 첫 장면과 결론 장면은 `push-in` 1→1.06, 마지막은 `pull-out` 1.08→1.
- 핵심 수치는 `key-zoom` 1→1.12, 0.7초 `power2.inOut`. 비교는 `pan` −4%, 0.9초. 배경 시차는 0.4배.
- 글자 등장 `power3.out` 0.4초, y 24, 줄 간격 0.12초. 카메라는 읽기 전에 멈춘다.
- 전환은 `match-cut`, `wipe`, `zoom-through`만 사용한다. 빈 프레임을 만들지 않는다.
- L1 키워드 1–2회, L2 원문 수치 1회, L3 결론은 3–5장면마다 한 번 이하. 초록은 다음 강조 직전에 이전 요소가 되돌아온다.
- CUES는 장면 파일 맨 위에 `{text,start,end,level,target,anchor?,to?}`로 모은다. 단어 시작 −0.3~+0.1초 안에 반응을 시작한다. 텍스트·제목·태그·배지는 `anchor: "top-left"`를 기본으로 하며, 점 중심을 대상 `getBoundingClientRect()`의 좌측 상단 바깥(`DOT_R + DOT_RING + DOT_TARGET_GAP`만큼 띄움)에 둔다. 그래프 점·사물 부품은 `anchor: "center"`를 명시한다.
- 텍스트 대상은 점의 흰 테두리와 글자 외곽 사이에 최소 12px의 빈 공간을 둔다. 이 간격을 확보하지 못하면 점 크기·위치·경유점을 조정하고 글자 위에 겹쳐 두지 않는다.
- 관통 점 하나가 배경 꺾은선의 꼭짓점 또는 도식의 핵심 위치를 따라 모든 장면을 잇되, 텍스트를 가리키는 순간에는 좌측 상단 바깥 안전 앵커로 이동한다. 글자 중앙이나 텍스트 상자 위에 점을 놓지 않는다.

## 장면 형태

| shape | 연출 |
|---|---|
| `axis` | 기존 방식은 흰색·왼쪽, 권장 방식은 초록·오른쪽. 값과 위치로 차이를 함께 설명한다. |
| `transform` | 왼쪽 상태가 가운데를 지나 오른쪽 상태로 바뀐다. |
| `converge` | 기록·선·입력이 하나의 지표·결정으로 모인다. |
| `stack` | 카드 대신 기준선과 행을 위에서 아래로 쌓는다. 현재 행만 초록이다. |
| `cycle` | 점이 고리를 돌고 말하는 노드에서 멈춘다. |
| `checklist-terminal` | 밑줄 입력 칸과 커서 점으로 검사·확인을 표현한다. |
| `source-figure` | 원문 그림을 어두운 평면 위에 크게 두고 초록 밑줄 하나로 짚는다. |

## 제작·검수 합격 조건

- `{work}/film` 안에 manifest의 75개 장면을 같은 id·start·duration으로 만든다. 제목·엔드카드를 임의로 추가하지 않는다.
- `npx hyperframes check film`을 통과시킨다. 장면별 15·50·85%와 전환 경계를 snapshot으로 확인한다.
- 카메라 끝 상태에서 글자 잘림 0회, 전환 중 0.1초 이상 빈 프레임 0회, 초록 동시 강조는 요소 하나+관통 점 이하.
- 자막을 끈 장면은 하단 자막의 빈 공간 때문에 내용이 작아지지 않아야 한다. 그래프·사물·태그가 y 930 전후까지 자연스럽게 확장되어야 한다.
- 원문 수치·CUES·글자 유지시간·밝기 대비를 보고한다. 렌더는 Studio 6단계에서 하며 제작 단계에서 `npx hyperframes render`를 실행하지 않는다.
- 이미지·모션 충돌 0건을 보고한다. 생성 이미지 내부의 그래픽과 코드 모션그래픽이 같은 의미를 중복하지 않는지 확인한다.

## FX 상수

```js
const FX = {
  BG: "#050607", INK: "#FFFFFF", CAPTION: "#E8E8E8", MUTED: "#8A8F98", PANEL: "#1B2427",
  ACCENT: "#3EE07C", CHART_UP: "#2F9E5A", CHART_DOWN: "#B8322E",
  BAND_W: 30, BASE_Y: 985, BASE_W: 6, SAFE: 40,
  STAT_SIZE: 280, HEAD_SIZE: 92, HEAD_LH: 1.12, CAP_SIZE: 40,
  LINE_IN: 0.4, LINE_STAGGER: 0.12, OUT: 0.25,
  DATA_W: 9, GRID_W: 3, PT_R: 11, DRAW: 0.9, AREA_IN: 0.4,
  EMPH_LEAD: 0.15, EMPH_OUT: 0.25, L1_COLOR: 0.25, L1_LINE: 0.35,
  L2_COUNT: 0.8, L2_ZOOM: 1.12, L2_ZOOM_T: 0.7, L2_DIM: 0.2, L3_DIM: 0.35, L3_HOLD: 1.5,
  DOT_R: 9, DOT_GLOW: 16, DOT_TARGET_GAP: 12, DOT_MOVE: 0.6, PARALLAX_BG: 0.4, WIPE: 0.5,
};
```

IMAGE_STYLE: near-black educational motion-graphics frame with one simplified modern Korean metro subway electric car as the main object, clean side view, one recognizable cab front window, three large windows, two sliding doors, one low roof equipment block, deep charcoal background, muted red and green data lines, large white and neon-green Korean typography, flat filled charcoal body with neon-green accents, no captions by default, no road car, no bus, no tram, no people, no station, no track, no logos, no text, no letters, no gradient, no texture, no watermark
