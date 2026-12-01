# 머신러닝 프리뷰 제작 키트

## 파일과 타임라인

- `assets/kit/lecture.css`에 화면 토큰, Pretendard, 스타일과 공통 컴포넌트가 있다.
- `assets/kit/lecture.js`에 장면 타임라인, 카메라, 관통 요소 API가 있다.
- `index.html`에서 로컬 GSAP → 키트 JS 순으로 불러온다. CSS도 루트에서 한 번 불러온다.
- 속성 `data-start`·`data-duration`은 `build/audio/manifest.json`과 동일하다. 루트는 218.08초, 1920×1080, 30fps. 루트 오디오 `#vo`는 `assets/voice/narration.wav`, 시작 0, 볼륨 1.
- 32개 호스트가 이미 등록되어 있다. 장면 소스는 `compositions/<id>.html`에 하나씩 추가한다. 배치 1 완성 파일은 s01–s08. 배치 2–4는 s09–s32를 이어서 만든다.
- 문구·연출·도형은 `scenes.json`과 장면 구성표, 시간과 발화 리드는 오디오 manifest를 사용한다. 도표 데이터는 `source/source.md`에서 확인한다.
- 산출물 s01의 매물 사진은 `assets/images/used-car.jpg`. 내장 ImageGen으로 제작. 프롬프트는 “Photorealistic-natural used car listing image for a Korean machine learning explainer. Generic silver compact sedan centered in a 3/4 front view, parked on overcast dark asphalt, charcoal concrete parking-garage wall behind it. Muted neutral graphite, subtle olive undertone, soft daylight and clear silhouette, documentary photography. 3:2 landscape, no lettering, plate text, logos, watermark, people or graphics.”

## 스타일과 연출

- 배경 `#181A1C → #1F2225 → #292C2F` 고정 비네팅. 각 장면의 `.stage`에서 처리한다. 선 `#45494B` / 가이드 `#696A71` / 글자 `#F4F1EA` / 보조 글자 `#AFB4B6`.
- 핵심색은 `#22261E`. 밝은 글자와 올리브 윤곽 `#AAB394`로 대비를 확보한다. 기준 영상의 원본 요소는 사용하지 않는다.
- Pretendard 400/700/900. 제목 76, 훅 110, 주요 숫자 55, 라벨·자막 32px. 최소 28px. 여백 좌 200px, 위 128px. 피사체는 90%, 핵심 글자와 자막은 80% 안전영역 안에 둔다.
- 등장 `power3.out` 0.42초, 퇴장 `power2.in` 0.25–0.35초, 위치·크기 `power2.inOut` 0.6–1초, 카메라 `sine.inOut`, 핵심 줌 `power2.inOut` 0.6–0.9초, 강조 `back.out(1.8)`, 쌓임 `bounce.out` 0.54초. 기본 stagger 0.08초.
- 관통 요소는 루트의 올리브색 가격 탭 `#price-tab`. 새 장면의 중심이 확정되면 `thread`의 좌표를 실제 가격 셀·축·핀에 맞춘다. 매치 컷은 연결 위치를 맞추고, 점진 전환은 컷 앞 0.2초부터 컷 뒤 0.3초까지 탭이 이어진다.
- 구성표대로 매치 컷, 줌 스루, 와이프와 마스크 리빌을 쓴다. 점진 전환은 30fps에서 약 12–15프레임. 장면의 길이를 겹치게 바꾸는 대신 탭 모션과 들어오는 도형의 변형·마스크를 이용한다. 바탕과 관통 요소는 전환 내내 유지한다.
- 카메라는 읽을 대상을 향해 한 번 움직이고 정착한다. 제목·자막 가독성을 보호하고 글자 자체의 블러, 과도한 회전, 반복 움직임, 선형 이징은 피한다.
- 요소는 발화 시작에 등장시킨다. 가능하면 등장 완료 뒤 글자 수÷5+1.5초, 자막은 최소 1.8초 유지. 정확한 발화가 장면 끝에 몰린 경우 짧은 라벨과 선행 도형으로 의미를 안내하고 결과는 컷까지 유지한다. s06·s07·s08 끝의 발화 동기 결과는 이 공식보다 짧다.
- 스타일 기준은 `measured-95ccb39c48/contact.jpg`·`cuts.jpg`의 차콜, 가는 구분선, 정지 구간, 짧은 전환이다. 실효 30fps 부드러운 보간과 고정 질감이 기준이다.

## 재사용

| 형태 | CSS와 예 |
|---|---|
| transform | `<div class="pos fold panel">…</div>` + `scene.move('.fold', {scaleX: 1}, {scaleX: .12}, 2.8)` |
| stack | `<div class="pos stack"><div class="cell record">…</div></div>` + `scene.stack('.record', 1.2)` |
| axis | `<svg class="diagram">…</svg><i class="pin" style="--x:490px;--y:390px"></i>` |
| converge | `.pos.cell`을 하나씩 `scene.move('.record', {x: 0}, {x: 420}, 2.5)`로 모은다. |
| checklist-terminal | `<div class="checklist"><div class="cell">…<span class="check">✓</span></div></div>` |
| cycle | `<div class="cell cycle-node">질문</div>`와 SVG `.cycle-link`를 `scene.draw`로 잇는다. |
| source-figure | `<img class="source-figure" src="assets/images/…">` + 대상 요소에 초점을 둔다. |

- `scene.show('.item', .76, {duration: .4, stagger: .08})` 기본 등장. `scene.fromTo(selector, from, to, at)`로 별도 상태 지정.
- `scene.draw('.trend', 1.2, .6)` 선 그리기. SVG 선에 `pathLength="1"` 사용.
- `scene.camera('pan', 2.5, 1.1, {to: {x: -64}})` 카메라. `parallax`는 `.depth` 배경층 필요. `focus`는 `{subject: '.context'}`로 문맥층을 낮춘다.
- `.pos`는 `--x/--y` 위치, `.panel/.cell/.emphasis`는 바탕·테두리, `.label/.value/.headline/.caption`은 텍스트 역할, `.depth`는 시차 레이어다.
- 템플릿 안에 인라인 `#root { position:absolute; inset:0 }`, 장면 마크업, 스크립트를 둔다. 장면 루트의 `data-composition-id`·루트 호스트 id·타임라인 키를 맞춘다.
- 구조는 `#root > .stage > #sXX-cam.cam`. 자막은 카메라의 형제이다. 키트 호출은 `const scene = LectureKit.scene('s09'); …; scene.finish();`.
- 움직이는 요소에 CSS transform을 중복 지정하지 않는다. 시간 지정 태그는 고유 id와 `class="clip"`, `data-start`, `data-duration`이 필요하다. 타임라인은 결정론적인 paused GSAP으로 두고 마지막에 등록한다. 루트에 장면 타임라인을 중첩 등록하지 않는다. 미디어는 재생·시크 호출 없이 `assets/...`로 참조한다.
- 최종 묶음에서 프로젝트 전체 `npx hyperframes check --json` 오류 0, 렌더 및 출력. 장면별 스냅샷 시각은 `voice_start + voice_seconds × (0.15, 0.50, 0.85)`. 미완성 묶음은 임시 복사본에서 아직 없는 호스트만 빼고 확인한다.

## 1차 스토리보드

| 장면 | 주인공 | 변화 | 마지막에 읽을 상태 |
|---|---|---|---|
| s01 | 내일 들어올 은색 중고차 | 사진이 거래가 칸 쪽으로 접힘 | 예상 거래가 ? |
| s02 | 같은 차종·연식의 가상 거래표 | 빈 가격 칸 위에 과거 기록 세 행이 쌓임 | 주행거리 / 실제 거래가, 새 매물 ? |
| s03 | 2만·4만 km 거래 | 거리 눈금에 실제 가격을 순서대로 붙임 | 2만 km 1,800만 원 · 4만 km 1,600만 원 |
| s04 | 과거 거래 세 행 | 각 행이 해당 그래프 점으로 모임 | 6만 km 1,400만 원과 기존 두 점 |
| s05 | 세 점과 하강 직선 | 직선 위를 따라 오른쪽 아래로 이동 | 거리 +1만 km → 가격 −100만 원 |
| s06 | 5만 km 새 매물 | 직선을 읽어 물음표 칸을 가격으로 채움 | 5만 km → 예측 1,500만 원 |
| s07 | 등록·판매 뒤 체크 행 | 주행거리 확인 뒤 실제 거래가 행이 열림 | 특성 = 주행거리, 목표값 = 실제 거래가 |
| s08 | 6만 km와 실제 1,400만 원 | 실제 가격을 붙인 두 칸이 학습 표의 한 행으로 들어감 | 지도학습, 정답이 있는 거리·가격 쌍 |

## 만든 장면

s01–s08(1차), s09–s16(2차), s17–s24(3차), s25–s32(4차).

## 2차 스토리보드

| 장면 | 주인공 | 변화 | 마지막에 읽을 상태 |
|---|---|---|---|
| s09 | 예측 거래가 핀 | 금액 축에 내려앉음 | 1,500만 원 |
| s10 | 같은 매물의 가격 눈금 | 축이 접히고 두 응답 칸이 열림 | 7일 내 판매 여부 |
| s11 | 매물 세 건 | 관찰 결과가 판매 기록으로 쌓임 | 0 미판매 / 1 판매 |
| s12 | 판매 확률 점 | 50% 기준선이 축을 나눔 | 오른쪽 점은 판매로 분류 |
| s13 | 새 매물과 가까운 세 이웃 | 세 표가 오른쪽에 모임 | 판매 2표로 판매 예측 |
| s14 | 주행거리 질문 | 무사고 여부를 한 번 더 물어 가지를 나눔 | 답을 따라 도착한 가격 A |
| s15 | 세 나무의 가격 | 각 예측에서 한 가격표로 점이 모임 | 평균 1,500만 원 |
| s16 | 실제 거래가를 향하는 예측점 | 보정할 때마다 실제 가격까지의 거리가 줄어듦 | 두 번째 보정 후 더 작은 오차 |

s11의 거래일과 s13–s16의 투표·분기·가격·오차는 작동 원리를 보여 주는 예시다. 자막은 발화에 맞춰 나누고, 긴 문장과 늦게 나오는 결과 라벨은 장면 경계까지 유지했다.

## 3차 스토리보드

| 장면 | 주인공 | 변화 | 마지막에 읽을 상태 |
|---|---|---|---|
| s17 | 가격을 모르는 매물 | 가격표가 접히고 연식·주행거리 좌표에 점이 모임 | 비슷한 매물 두 무리 |
| s18 | 두 군집의 중심 | 각 매물을 가까운 중심에 연결하고 중심을 무리의 평균으로 이동 | 갱신된 중심과 연결선 |
| s19 | 주간 가격 조정 | 시간축 뒤쪽에 판매 결과를 표시 | 판매 수익과 재고 비용 |
| s20 | 딜러의 가격 결정 | 매물 상태와 가격 조정을 판매 결과에 연결하고 선을 되돌림 | 보상이 다음 결정에 반영됨 |
| s21 | 원문 데이터 분리 도판 | 도판 아래 거래 월을 차례로 펼침 | 1월부터 12월까지의 거래 순서 |
| s22 | 학습·검증 기록 | 학습 행 위에 검증 행이 쌓임 | 1–8월 학습, 9–10월 모델 선택 |
| s23 | 보관된 시험 기록 | 모델 선택에 체크한 뒤 덮개를 걷음 | 11–12월 거래로 최종 시험 |
| s24 | 중개 수수료 | 실제 거래가 쪽으로 역산 화살표를 그림 | 수수료 ÷ 2% = 실제 거래가 |

## 4차 스토리보드

| 장면 | 주인공 | 변화 | 마지막에 읽을 상태 |
|---|---|---|---|
| s25 | 등록 입력 | 주행거리에 체크하고 수수료를 지움 | 주행거리만 사용 |
| s26 | 두 오차 막대 | 같은 눈금에서 검증 막대가 길어짐 | 과대적합 의심 |
| s27 | 새 거래 두 건 | 가격표 두 개가 쌓임 | 1,550 / 1,250만 원 |
| s28 | 평균 예측 핀 | 실제값까지의 간격 표시 | 50 / 350만 원 |
| s29 | 직선 예측 핀 | 거리별 예측값으로 이동 | 각각 50만 원 |
| s30 | 두 쌍의 오차 막대 | 평균 길이로 모임 | 200 → 50만 원 |
| s31 | 적용 조건 | 새 평가 칸을 펼침 | 다른 차종·시기는 미확인 |
| s32 | 거래표와 예측선 | 첫 매물 사진으로 모임 | 새 매물의 예상 거래가 |
