# WORKFLOW — 문서로 진행자 없는 애니메이션 영상 만들기

PDF·HTML·Markdown 문서 한 건을 **내레이션 + 모션그래픽 영상**(강의·스토리 애니메이션·홍보 클립)으로 만드는 전체 절차입니다.
화면별 버튼 사용법은 [docs/USAGE.md](docs/USAGE.md), 작업 이력은 [docs/DEVLOG.md](docs/DEVLOG.md), 장면 제작 사용량 줄이기는 [docs/TOKEN_SAVING.md](docs/TOKEN_SAVING.md), Obsidian 볼트 연결은 [docs/OBSIDIAN.md](docs/OBSIDIAN.md)에 있습니다.
(2026-12-05 갱신: 2026-11-12 측정·검사 도구부터 2026-12-04 스타일 카드까지 반영)
원칙은 두 가지입니다.

1. **나레이션을 먼저 만들고, 영상을 그 길이에 맞춘다.** 장면 길이는 `build/audio/manifest.json`이 정한다.
2. **단계마다 사람이 승인한다.** 앞 단계를 고치면 뒤 단계 승인은 자동으로 무효(stale)가 된다. 렌더·게시 승인은 그때 고른 버전과 제목·설명에 묶여, 그것이 바뀌면 다시 승인해야 한다.

글을 쓰는 작업(대본, 스타일 메모, 스토리보드, 장면, 썸네일 시안, 게시 문구)은 **Claude Code 또는 Codex** 중 이 PC 기본 도구로 돌고, 화면마다 '이번 생성에 사용할 도구'로 바꿀 수 있습니다. 나레이션·측정·렌더는 이 컴퓨터에서 로컬로 합니다.

```
문서 분석 → 장면 스크립트 → 나레이션 → 모션그래픽 → 렌더 → 합성·게시
 [1 원문]    [2 기획][3 대본]  [4 나레이션]  [5 장면]    [6 렌더]  [7 게시]
   ✋           ✋      ✋          ✋           ✋          ✋        ✋   ← 사람 승인 지점
```

가장 쉬운 진행 방법은 **Lecture Studio**(6장)입니다. 같은 일을 명령어로 하려면 4장을 따르세요.

---

## 1. 필요한 API

**필수 키는 없습니다.** 로컬 Qwen3-TTS로 나레이션을, HyperFrames·Remotion으로 렌더를 하면 키 없이 끝까지 갑니다.
키는 `.env`에 넣습니다(git 제외). 아래는 품질을 올리고 싶을 때 쓰는 선택 항목입니다.

| 용도 | 환경변수 | 비용 | 메모 |
|---|---|---|---|
| 스톡 영상·사진 | `PEXELS_API_KEY`, `PIXABAY_API_KEY` | 무료 | 권장. OpenMontage도 같은 키를 씀 |
| 나레이션·이미지 (키 하나로) | `GOOGLE_API_KEY` | 무료 할당량 | Gemini TTS + 이미지 생성 |
| 나레이션 품질 업그레이드 | `ELEVENLABS_API_KEY` 또는 `OPENAI_API_KEY` | 유료 | 한국어 자연스러움은 ElevenLabs가 가장 좋음 |
| 단어 단위 자막 | `DASHSCOPE_API_KEY` | 유료 | 로컬 대안: `npx hyperframes transcribe` (whisper) |
| 배경음악 | `SUNO_API_KEY` | 유료 | 무료 대안: Pixabay Music |
| 대본·장면·썸네일·게시 문구 | (없음) | 구독 | Claude Code(`claude auth login`) 또는 Codex(`codex login`) 구독 CLI. API 키 불필요 |
| 배경음악 검색 (5단계 음악·비트) | `FREESOUND_API_KEY`(선택), `OPENVERSE_CLIENT_ID`·`OPENVERSE_CLIENT_SECRET`(선택) | 무료 | 키 없이도 Openverse 공개 검색. `.env` 또는 `STUDIO_MUSIC_ENV` 파일에서 읽음 |
| YouTube 참고 영상 분석 | (없음) | — | Studio Python 에 `yt-dlp` 설치 (5단계 시리즈 스타일 가이드) |

**claude.ai 커넥터(MCP)** — 키 대신 claude.ai 계정에 연결해 두면 Studio 의 `claude -p` 작업이 그대로 씁니다 (`claude mcp list` 로 연결 확인).

| 용도 | 커넥터 | 비용 (2026-11-06) | Studio 에서 |
|---|---|---|---|
| 장면 일러스트 (이미지·영상) | Higgsfield | 이미지 1크레딧/장, 5초 영상 약 35 | 5단계 'AI 일러스트 모션' |
| 내 목소리 복제·나레이션 | Fish Audio | 텍스트 1바이트 ≈ 1크레딧 (한글 1자 ≈ 3) | 4단계 '내 목소리 화자', 백엔드 `fish` |

유료 사용은 항상 확인 창을 거치고, 잔액을 먼저 확인합니다. 스킬 스크립트가 읽는 FAL·ElevenLabs 키는 Studio 작업에서 지우고 실행합니다.

---

## 2. 폴더 구조와 기기 간 동기화 (맥미니 ↔ 맥북 ↔ Windows PC)

```
video-tools/                    ← 저장소 아님. 아래 폴더를 나란히 둔다
├─ my-video/                    ← git 저장소 khselect/my-video (이 파일)
│  ├─ WORKFLOW.md               ← 이 문서
│  ├─ scenes.example.json       ← 장면 스크립트 형식 예시
│  ├─ sources/                  ← 원문 문서 (PDF·HTML·MD는 커밋, 영상·음성은 제외)
│  ├─ lectures/<강의>/           ← 강의 1편 = HyperFrames 프로젝트 1개
│  │  ├─ lecture.json           ← 승인 기록·기획·게시 문구(publish_meta) (Studio가 관리)
│  │  ├─ scenes.json            ← 장면 스크립트 (커밋)
│  │  ├─ source/                ← source.md, pages/, vault.json(Obsidian 에서 가져온 경우)
│  │  ├─ storyboard.md, BUILD_KIT.md   ← 스토리보드 계획, 장면 공통 키트 (커밋)
│  │  ├─ index.html, compositions/  ← 모션그래픽 소스 (커밋)
│  │  ├─ style-ref/             ← 스타일 메모 brief.md, measure/spec.json (커밋) · 참고 영상·캡처 (제외)
│  │  ├─ assets/music/          ← beats.json·music.json (커밋) · 음원 (제외)
│  │  ├─ thumbnail/             ← 썸네일 시안 a·b·c, thumbnail.jpg
│  │  ├─ build/audio/           ← 나레이션 wav + manifest.json + stt.json (재생성 가능, 제외)
│  │  ├─ build/logs/            ← 작업 로그, usage.jsonl(장면 제작 사용량) (제외)
│  │  └─ renders/               ← vNNN 영상 (제외) + manifest.json·*.qa.json 검사 기록 (커밋)
│  ├─ tools/                    ← narrate.py, voice_clone.py, voice_design.py, fish_audio.py, render_version.py, render_style.py,
│  │                               qa_render.py, ref_measure.py, beats.py, stt_check.py, scene_timeline.py,
│  │                               thumbnail.py, vault_source.py, music_catalog.py, usage_report.py,
│  │                               new_lecture.py, extract_source.py, sticker_local.py, cutout.py,
│  │                               install_global_skill.sh, setup_*.sh
│  ├─ studio/                   ← Lecture Studio (HITL 앱)
│  │  ├─ styles/                ← 영상 스타일 카드 manifest (SCHEMA.md) — 커밋
│  │  │  └─ updates/<카드>/      ← 새 카드의 규칙·견본·install.sh (video-skills 가 git 제외라 여기에 보관)
│  │  ├─ series/                ← 시리즈 스타일 가이드 (측정 spec.md 포함)
│  │  ├─ thumb/                 ← 썸네일 정보형 템플릿·글꼴
│  │  └─ assets/                ← 앱 아이콘·링크 로고·유튜브 프로필
│  ├─ video-skills/             ← 가져온 영상 스킬 원본 (제3자, 커밋 안 함, 기기마다 다시 가져오기)
│  ├─ skills/motion-video/      ← 다른 프로젝트용 전역 스킬 원본 (5장)
│  ├─ docs/                     ← DEVLOG.md, USAGE.md, TOKEN_SAVING.md, OBSIDIAN.md, research/
│  ├─ src/                      ← Remotion 템플릿 (여러 강의에 재사용)
│  └─ .claude/skills/           ← edu-video 스킬(motion-rules·style-guide) + Remotion 공식 스킬
├─ OpenMontage/                 ← 원본 clone (커밋 안 함, 필요하면 다시 clone)
├─ qwen-tts-env/                ← Qwen3-TTS 가상환경 (커밋 안 함, 기기마다 새로 설치)
├─ image-env/                   ← 로컬 이미지 생성 가상환경 mflux + rembg (커밋 안 함, Apple Silicon)
└─ voice-samples/               ← 화자 미리듣기 샘플 (커밋 안 함)

~/.edu-video/                   ← 기기별: models/(Qwen·FLUX 모델), voices/(녹음·클론 프로필·fish.json)
```

**커밋하는 것**: 내가 만든 소스(대본, 장면 HTML, 스토리보드, 설정, 도구)와 버전 기록, 그리고 측정·검사 수치(`renders/*.qa.json`, `style-ref/measure/spec.json`, `assets/music/beats.json`).
**커밋하지 않는 것**: 영상·음성 파일, 참고 영상과 거기서 뽑은 캡처, 음원, 가상환경, node_modules, 폰트·GSAP(npm에서 다시 받음), 목소리 녹음과 클론 프로필, `.env`, `studio/config.local.json`, `video-skills/`.

### MacBook에서 이어서 작업하기 (처음 한 번)

```bash
cd ~/Developments/video-tools
git clone https://github.com/khselect/my-video.git
cd my-video && npm install
python3 tools/new_lecture.py <강의이름> --restore-assets      # 강의마다: 폰트·GSAP 다시 받기
QWEN_VENV=../qwen-tts-env bash tools/setup_qwen_tts.sh 1.7B     # Apple Silicon 16GB+ 권장, 아니면 0.6B
IMAGE_VENV=../image-env bash tools/setup_image_gen.sh            # 로컬 그림 생성 (선택, 모델 9GB)
```
측정·검사 도구와 다시 듣기 검사에 필요한 것(README '필요 환경' 표):
```bash
python3 -m pip install numpy                                   # Studio 를 띄우는 Python 에 (측정·검사·비트)
../qwen-tts-env/bin/pip install faster-whisper "av<16"         # 다시 듣기 검사 (PyAV 19 는 비호환)
brew install ffmpeg                                            # 5.1 이상 (-fps_mode)
sh studio/styles/updates/simple-green-v3/install.sh            # 새 스타일 카드 (카드마다 install.sh)
sh tools/install_global_skill.sh                               # 전역 스킬 motion-video (선택)
```
그리고 Studio의 "이 PC 설정"에 저장합니다: qwen-tts Python (`…/qwen-tts-env/bin/python`), 이미지 생성 Python (`…/image-env/bin/python`), 다시 듣기 검사 Python(qwen-tts 가상환경), 기본 제작 도구(Claude/Codex)와 Claude Code 명령(절대 경로 권장), Obsidian 볼트 폴더(쓰는 경우).
가져온 스킬은 5단계 "+ 스타일 추가"로 다시 가져옵니다 (`video-skills/` 는 git 제외). claude.ai 커넥터(Higgsfield·Fish Audio)는 계정에 붙어 있어 따로 설정이 필요 없습니다.
목소리 클론 프로필(`~/.edu-video/voices/`)은 git으로 옮기지 말고, 맥에서 다시 `enroll` 하거나 개인 드라이브로 직접 복사합니다.

### 매일 작업 흐름

```bash
git pull                       # 시작할 때
# … 작업 …
git add -A && git commit -m "s03 도식 수정"   # 렌더 전에 커밋하면 그 버전을 언제든 다시 만들 수 있음
git push                       # 끝날 때
```

---

## 3. 장면 스크립트 형식 (`scenes.json`)

`scenes.example.json`을 보세요. 최상위에 `language`, `speaker`(CustomVoice 화자), `voice`(내 목소리 프로필)를 두고, 장면마다:

| 필드 | 필수 | 뜻 |
|---|---|---|
| `id` | ✓ | `s01`, `s02` … (파일 이름이 됨, 중복 금지) |
| `narration` | ✓ | 읽을 문장. 장면당 40~55자(약 4~9초). 영어 이름·숫자는 읽는 형태로 ("리모션", "이십이") |
| `shape` | ✓ | 화면 구성: transform, cycle, checklist-terminal, stack, axis, converge, source-figure |
| `on_screen` | | 화면에 띄울 짧은 문구 (내레이션을 그대로 옮기지 않음) |
| `visual` | | 그림 설명 — 모션그래픽을 만들 때 지시문 |
| `instruct` | | CustomVoice 말투 지시 (예: "호기심을 끄는 밝은 톤으로") |
| `pause_after` | | 장면 끝 여백(초), 기본 0.5 |
| `source_ref` | | 원문 위치 (예: p.2) — 사실 확인용 |

---

## 4. 단계별 작업

각 단계: **무엇을 하나 → 명령 → ✋ 사람이 확인할 것 → 산출물**

### 단계 1. 원문 (source)

원문을 `sources/`에 넣고 텍스트를 뽑습니다.
```bash
python tools/new_lecture.py oss-video-tools --title "클로드로 영상 만드는 오픈소스 3개"
python tools/extract_source.py sources/설치가이드.pdf lectures/oss-video-tools
```
- **Obsidian 볼트에서**: Studio 1단계 'Obsidian에서 가져오기'로 Wiki·기획 메모 후보를 고르거나 **Raw 노트 고르기**로 노트를 직접 체크하면, `tools/vault_source.py` 가 원문을 LLM 없이 그대로 묶어 `source.md` + `vault.json` 을 만듭니다. 볼트 원문이 바뀌면 1·7단계에 경고가 뜹니다. 규칙은 [OBSIDIAN.md](docs/OBSIDIAN.md).
- **원본 HTML 슬라이드**: 스크립트·스타일·이미지가 든 단일 HTML 을 올리면 5단계 '원본 HTML 화면 연출' 카드로 원본 화면을 살려 만들 수 있습니다.

✋ 표·목록이 깨지지 않았는지, 빠진 페이지가 없는지 `source/source.md`를 훑어봅니다.
→ `source/source.md`, `source/pages/page-N.png`(원문 도표를 화면에 쓸 때)

### 단계 2. 기획 (brief)

✋ 클로드가 쓰기 전에 사람이 정합니다: **핵심 아이디어 한 문장**, 대상, 강조할 관점(또는 뺄 내용), 목표 길이. (화자는 4단계에서 정함)
시리즈 스타일 가이드와 영상 배경 분위기는 새 프로젝트를 만들 때('프로젝트 · 설정' 창) 고르고, 스토리보드·장면 제작 지침으로 전달됩니다.
→ `lecture.json`의 `brief`

### 단계 3. 대본 (script)

Claude Code 또는 Codex가 `source.md`와 brief로 `scenes.json`을 씁니다 (Studio의 "초안 생성", 또는 Claude Code에 "lectures/oss-video-tools 대본 써줘"). Studio 는 임시 파일로 받아 장면 ID·문구를 검사한 뒤 적용합니다. '원문 위치 → 근거 보기'로 PDF 페이지·문서 제목을 대본 화면에서 확인할 수 있습니다.
✋ 확인할 것: 한 영상 = 한 아이디어 / 질문으로 시작 → 개념 → 예시 하나를 끝까지 → 정리 한 줄 / 원문에 없는 숫자 없음 / 장면마다 다른 shape.
→ `scenes.json`

### 단계 4. 나레이션 (narration) — `tools/narrate.py`

* **입력**: 장면 스크립트 JSON (`scenes.example.json` 형식)
* **출력**: `build/audio/`에 장면별 `<id>.wav`, 이어 붙인 `narration.wav`, 장면별 `start`/`duration`이 담긴 `manifest.json`. **영상 길이는 이 manifest에 맞춰 싱크를 잡습니다.**
* **캐시**: 이미 만든 장면은 건너뜁니다. 문장을 고친 장면은 자동으로 다시 만들고, 그대로인데 다시 듣고 싶은 장면은 `--force s02`로 지정합니다. `--force`만 쓰면 전부 다시 만듭니다.
* **백엔드**: `customvoice`(기본, 내장 화자 — 기본 `uncle_fu` 남성, 한국어 원어민은 `sohee` 여성뿐) · `clone`(내 목소리, 로컬 Qwen, 8장) · `fish`(내 목소리, Fish Audio 유료, 8장) · `silent`(모델 없이 길이만 — GPU 없는 기기에서 화면 작업용)
* **화자 정하기 (Studio)**: 나레이션 방식·기본 화자는 왼쪽 '이 PC 설정'과 4단계 상단이 같은 값(모든 프로젝트에 바로 적용). 장면마다 다른 화자는 4단계 표의 '화자'에서 고름(이 프로젝트만, customvoice) → 명령어로는 `--scene-speaker s02=ryan`. 화자가 바뀐 장면만 다시 만듦.
* **속도 참고**: 이전 버전 테스트에서 `sohee` 화자로 2개 장면(14.2초 분량)에 장면당 약 50초 걸렸습니다(Windows PC GPU).

Windows (PowerShell):
```powershell
$env:PYTHONUTF8="1"
C:\Developments\qwen-tts-env\Scripts\python.exe tools\narrate.py lectures\oss-video-tools\scenes.json --out lectures\oss-video-tools\build\audio
C:\Developments\qwen-tts-env\Scripts\python.exe tools\narrate.py lectures\oss-video-tools\scenes.json --out lectures\oss-video-tools\build\audio --force s02
```
macOS:
```bash
~/.edu-video/qwen-venv/bin/python tools/narrate.py lectures/oss-video-tools/scenes.json --out lectures/oss-video-tools/build/audio
```
`manifest.json` 예:
```json
{ "backend": "customvoice", "speaker": "sohee", "total_duration": 10.2,
  "scenes": [ { "id": "s01", "start": 0.0, "duration": 4.8, "voice_start": 0.3, "voice_seconds": 4.0, "file": "s01.wav" } ] }
```
* **화자 늘리기**: 내장 화자에 말투를 붙인 **말투 묶음**(`<화자>.anchor`·`docu`·`lecture`·`calm`)과, 원하는 목소리를 글로 설명해 만드는 **목소리 만들기**가 있습니다. 목소리 만들기는 VoiceDesign 모델이 후보를 읽고(`tools/voice_design.py preview`), 고른 후보를 프로필로 굳혀(`save`) 화자 `voice:<이름>` 으로 씁니다. 모두 로컬·무료.
* **생성 계획**: 생성 버튼이 다시 만들 장면 수와 이유(새 장면·화자 변경·문장 변경)를 보여 줍니다. 초당 음절이 2.5 미만이거나 10 초과면 길이 경고.
* **다시 듣기 검사** (`tools/stt_check.py`): 장면 음성을 음성 인식(faster-whisper)으로 되읽어 대본과 대조합니다. 일치율 92% 이상 통과, 이름·숫자·화면 글자 같은 핵심어가 틀리면 일치율이 높아도 '확인'. 인식기가 틀린 경우 '맞게 들림'(그 음성에만 유효).

✋ 장면마다 들어봅니다: 영어·숫자 발음, 문장 끝 억양, 장면 간 톤 차이. 검사에 걸린 장면과 어색한 장면만 '다시 생성'합니다. 다시 만들 장면이 없어야 승인할 수 있습니다.
발음이 계속 어색하면 다른 화자(`--speaker`)나 Gemini·ElevenLabs(`tools/tts.py`)로 바꿉니다.
→ `build/audio/*` (Studio는 `assets/voice/narration.wav`로도 복사)

### 단계 5. 장면 (visuals)

Studio 5단계는 세 카드로 진행합니다. 원칙은 **측정 먼저 → 계획(스토리보드) 승인 → 제작 → 같은 측정 코드로 검수**입니다.

1. **영상 형태와 스타일** — 강의 동영상 / 스토리 애니메이션 / 홍보·짧은 클립 중 스타일 하나. 새 스킬은 "+ 스타일 추가"로 가져와 "Claude로 옵션 분석".
   | 스타일 | 형태 | 그림 |
   |---|---|---|
   | 모션그래픽 강의 (기본) `edu-video` | 강의 | 도형·타이포 |
   | 원본 HTML 화면 연출 `edu-html` | 강의 | 원본 HTML 슬라이드 + 나레이션 모식도 |
   | 심플 그린 화면 연출 (v.3) `simple-green` | 강의 | 밝은 정보형: 왼쪽 큰 수치·두 줄 제목, 오른쪽 그래프, 자막 기본 끔 |
   | 심플 블랙 (v.3) `simple-black-v3` | 강의 | 검정 바탕 + 초록(구조)·주황(핵심) 이원화, 사각 판 |
   | AI 일러스트 모션 `ai-motion` | 스토리 | Higgsfield(유료) 또는 로컬 FLUX 일러스트 + 밀기·패닝·패럴랙스 |
   | 종이 콜라주 스토리 `paper-cutout` | 스토리 | 로컬 FLUX 종이 스티커(주인공 캐스팅) |
   | 캐릭터 크루·잉크 먼지 등 | 홍보 | 스킬 고정 안무·템플릿 |

   새 카드는 `sh studio/styles/updates/<카드>/install.sh` 로 설치합니다. 모든 카드에 '규칙 다운로드'(Markdown)와 '카드 삭제'(쓰는 강의가 있으면 거부)가 있습니다.
2. **옵션** + **참고 스타일**(링크 + 스크린샷 → "스타일 메모 만들기", 스크린샷 필수).
   - **시리즈 스타일 가이드 · 참고 영상 측정**: 영상 파일이나 YouTube 주소(+ 구간)를 넣으면 `tools/ref_measure.py` 가 전환 시점·방식, 실효 fps, 움직임 양, 그레인, 팔레트를 잽니다. 스타일 메모는 이 숫자를 근거로 **효과 사양표**(효과 · 근거 · 구현 · 파라미터 초기값)와 ±20% **합격 조건**을 씁니다.
   - **음악·비트**: 음원을 올리거나 검색(잔잔한 피아노 4종, 10초 이상)하면 `tools/beats.py` 가 BPM·박·강박을 분석합니다. 나레이션 영상은 장면 경계를 그대로 두고 장면 안의 등장·강조·전환 시작만 ±0.3초 안의 박에 맞춥니다.
3. **장면 구성표** — 스타일 기본 구성(도형·카메라·다음 장면 전환·화면 글자·그림 설명)이 장면마다 채워져 있고, 고친 칸(★)만 그대로 반영. 유료 그림이면 확인 창이 먼저 뜹니다. 만든 그림은 "캐릭터·이미지" 갤러리에서 확인.
   - **스토리보드 먼저**: Claude/Codex 가 `storyboard.md`(관통 요소·장면표·효과 파라미터·에셋·예상 크레딧·합격 조건) 하나만 쓰고 멈춥니다. 승인하면 제작이 그 계획을 따릅니다. 오래 걸리거나 유료인 스타일은 권장.
   - **제작 범위**: 이 구성으로 장면 제작 / 바뀐 행만 반영 / **선택한 장면만 제작**('형태별 1개씩'으로 샘플을 먼저 보고 카드 비교) / **아직 안 만든 장면 제작**.
   - **묶음 제작**: 장면을 8장면씩 나눠, 첫 묶음(설계 모델)이 공통 키트 `BUILD_KIT.md` 를 만들고 나머지 묶음(구현 모델)이 재사용합니다. 멈추면 '바뀐 행만 반영'으로 이어 만듭니다. 사용량은 '제작 사용량' 표와 `tools/usage_report.py`. 설정·근거는 [TOKEN_SAVING.md](docs/TOKEN_SAVING.md).
   - 모든 제작 지시에는 [motion-rules.md](.claude/skills/edu-video/references/motion-rules.md)(이징·카메라 4종 이상·관통 요소·전환 빈 화면 금지·글자 유지 시간)가 들어갑니다.

기본 스타일(edu-video)에서 Claude Code가 `scenes.json`(무엇을)과 `manifest.json`(언제)으로 `compositions/<id>.html`을 만들고, 루트 `index.html`에 `narration.wav`를 넣습니다.
```bash
cd lectures/oss-video-tools
npx hyperframes check            # 규칙 위반 0개까지
npx hyperframes snapshot --review
npx hyperframes preview          # 브라우저에서 미리보기 (수정도 가능)
```
✋ 스냅샷을 보고 장면별로 피드백합니다 ("s03 제목을 더 크게", "화살표 대신 선이 그려지게"). 피드백한 장면만 다시 만듭니다.
확인 기준: 0초 프레임에 제목이 보임(썸네일) / 글자 28px 이상 / 화면 문구 ≠ 내레이션 그대로 / 요소가 말하는 순간 등장.
→ `index.html`, `compositions/*.html`

### 단계 6. 렌더 (render) — 버전 관리

```bash
git add -A && git commit -m "s03 피드백 반영"
python tools/render_version.py render lectures/oss-video-tools --note "s03 피드백 반영"
python tools/render_version.py list lectures/oss-video-tools
```
→ `renders/v003_2026-11-04_e4f5g6h.mp4` + `renders/manifest.json`(버전·날짜·커밋·길이·sha256·메모).

렌더할 때마다 자동으로:
- 음량을 **−14 LUFS**(피크 −1 dBTP 이하)로 맞춥니다.
- **자동 검사** `tools/qa_render.py`: 빈 화면(0.3초 이상 확인·1초 이상 문제), 4초 이상 멈춤, 음량, 글자 읽기 시간(글자 수÷5+1.5초) → `renders/<파일>.qa.json`, 화면에 통과·확인·문제 배지.
- 참고 영상 측정이 있으면 같은 코드로 재서 **±20% 대조**(`.compare.md`), 음원이 있으면 **박자 검사**(`.beats.json`).

Studio 6단계에서는 플레이어 아래 **장면 타임라인**에서 장면을 골라 그 장면의 구성표를 바로 고치고 저장할 수 있고, 경고 시각으로 이동·빈 화면 직전/직후 비교·이 장면 미리보기(15·50·85%)·시리즈 기준 화면 비교를 합니다. **이 단계 승인은 지금 고른 렌더 버전**에 적용됩니다.
파일명 끝 `-dirty` = 커밋 안 된 상태로 렌더 → 그 영상은 다시 만들 수 없으니 먼저 커밋하세요.
옛 버전을 다시 만들려면 `render_version.py show v002`가 알려주는 커밋으로 돌아가 렌더합니다.
✋ 처음부터 끝까지 한 번 봅니다: 소리와 화면 싱크, 끊김, 오탈자.

이미 렌더한 영상에 나레이션만 바꿔 입힐 때(다시 렌더 없이):
```bash
python tools/voice_clone.py mux lectures/x/renders/v003_….mp4 lectures/x/build/audio/manifest.json -o out/voiced.mp4 --music bgm.mp3
python tools/render_version.py add out/voiced.mp4 lectures/x --from v003 --kind voiced --note "내 목소리"
```

### 단계 7. 게시 (publish)

- **썸네일**: Claude/Codex 가 1280×720 HTML 시안 3개(정보형 기본: 수치 / 두 줄 제목 / 소재 그림)를 쓰고 `tools/thumbnail.py` 가 Chrome 으로 캡처합니다. 참고 썸네일은 ⌘V 로 붙여넣을 수 있고, 고를 시안은 2MB 이하 `thumbnail/thumbnail.jpg` 가 됩니다.
- **제목·설명 자동 생성**: 제목(100자)·설명(5,000자)·태그·해시태그. 영상 챕터는 모델이 아니라 Studio 가 manifest 의 실제 장면 시각으로 계산합니다(00:00 시작·3개 이상·10초 이상 간격). '설명 복사' / '마크다운복사'.
- **Obsidian Wiki 기록**: 게시 승인 때 볼트 `Wiki/videos/` 에 영상 페이지·허브를 남깁니다(원문이 볼트 노트와 연결돼 있고 게시 URL 이 있을 때).

✋ 체크리스트를 모두 확인한 뒤 게시합니다.
- [ ] 업로드 화면에서 **AI 합성 음성/영상 표시**를 체크했다 (YouTube는 사실적인 합성 콘텐츠에 표시를 요구)
- [ ] 화면의 숫자·사실을 원문과 대조했다
- [ ] 도구 라이선스: Remotion은 4인 이상 회사면 유료, OpenMontage는 AGPL(고쳐서 서비스하면 소스 공개), HyperFrames는 Apache-2.0
- [ ] 클론한 목소리는 본인 목소리다 (타인은 서면 동의)
- [ ] 제목·설명·썸네일(0초 프레임)

→ `lecture.json`의 `publish`(게시 버전, URL, 날짜)

---

## 5. 엔진 선택

| 상황 | 엔진 | 이유 |
|---|---|---|
| 장면별 도식·타이포 (기본) | **HyperFrames** | HTML/CSS로 장면마다 자유롭게, 클로드가 고치기 쉬움 |
| 여러 강의에 재사용할 템플릿 (인트로, 자막 바, 엔딩) | **Remotion** (`src/`) | React 컴포넌트로 한 번 만들어 props만 바꿔 재사용 |
| 원본 HTML 슬라이드를 살려 강의로 | **HyperFrames** + '원본 HTML 화면 연출' 카드 | 원본 그림·그래프·실제 입력 반응을 그대로 캡처 |
| 스톡 영상·BGM·품질검사까지 자동화 | **OpenMontage** (`../OpenMontage`) | 파이프라인 12종, Pexels·Pixabay 키 필요 |

**Studio 밖, 다른 프로젝트에서**: 전역 스킬 `motion-video`(`sh tools/install_global_skill.sh` → `~/.claude/skills/motion-video`)가 같은 절차(측정 → 스토리보드 승인 → 제작 → 같은 코드로 검수)와 측정·검사 도구 4개를 담고 있습니다.

---

## 6. Lecture Studio — 승인 지점을 묻는 로컬 앱

```bash
python studio/app.py          # Windows: python, macOS: python3
```
브라우저에서 http://127.0.0.1:8765 를 엽니다 (이 컴퓨터에서만 접속됨).

- 상단 **프로젝트 · 설정 ↗** 창에서 **프로젝트**를 만들거나 고르면, 아직 승인되지 않은 첫 단계가 열립니다 (처음 열 때는 마지막에 본 프로젝트). ✕ 는 프로젝트를 휴지통으로 옮깁니다(되살리기 가능).
- **기본 제작 도구**(Claude/Codex)와 '로그인 상태 확인'은 같은 창의 이 PC 설정에 있습니다. 장면 제작의 묶음 크기·모델·'견본 그림 모든 묶음 첨부'는 기본이 **품질 우선**(8장면 묶음, 그림 모든 묶음)이고, '권장값으로' 버튼으로 되돌릴 수 있습니다.
- Studio 서버 코드(`app.py`·`narrate.py`)가 바뀌면 화면 맨 위에 "Studio 서버를 다시 시작하세요"가 뜹니다.
- 1단계 원문은 파일 선택·끌어놓기로 올립니다 (PDF·HTML·MD·TXT).
- 각 단계 화면 아래 **"이 단계 승인 →"** 을 눌러야 다음 단계로 넘어갑니다. 앞 단계가 승인되지 않았으면 거절됩니다.
- 대본·장면·게시 단계의 생성 버튼은 `claude -p`(Claude Code 헤드리스) 또는 `codex exec` 를 실행합니다. 쓰는 도구가 설치·로그인되어 있어야 합니다. 직접 하고 싶으면 **"프롬프트 복사"** 후 붙여넣으세요.
- 나레이션 단계는 장면별 플레이어와 장면별 **다시 생성** 버튼이 있습니다. 생성 버튼은 다시 만들 장면 수와 이유(화자 변경·문장 변경·새 장면)를 보여 주고, 바뀐 장면을 모두 생성하면 승인할 수 있습니다 (장면별 좋음/다시 판단은 2026-11-13에 없앰).
- 긴 작업은 팝업에 진행 막대(%·경과·남은 시간)로 보이고, 로그는 `lectures/<프로젝트>/build/logs/`에 남습니다.
- 4단계 **내 목소리 화자**: 녹음 한 번으로 Fish Audio 화자(유료 합성)와 로컬 Qwen 프로필(무료)을 만듭니다 (8장).
- **이 PC 설정**: qwen-tts Python 경로, 기본 백엔드·화자는 기기마다 다르므로 `studio/config.local.json`(git 제외)에 저장됩니다.
  - Windows: `C:\Developments\qwen-tts-env\Scripts\python.exe`
  - macOS: `/Users/<사용자>/video-tools/qwen-tts-env/bin/python` (절대경로로)
  - 이미지 생성 Python: `/Users/<사용자>/video-tools/image-env/bin/python`

---

## 7. 렌더 버전 관리 요약

| 명령 | 하는 일 |
|---|---|
| `render_version.py render <강의> --note "…"` | 새 버전 렌더 (엔진 자동 판별: HyperFrames / Remotion) |
| `render_version.py render . --composition HelloWorld` | Remotion 템플릿(`src/`) 렌더 |
| `render_version.py add <파일> <강의> --from v003 --kind voiced` | 밖에서 만든 영상(목소리 합성본 등)을 버전으로 등록 |
| `render_version.py list <강의>` / `show v003 <강의>` | 목록 / 상세 + 다시 만드는 방법 |
| `render_version.py render … --no-loudnorm --no-qa` | 음량 정규화·자동 검사 끄기 (기본은 둘 다 켬) |
| `qa_render.py <영상> --lecture <강의>` | 자동 검사만 따로 (→ `<영상>.qa.json`) |
| `ref_measure.py compare <참고>.measure <영상>` | 참고 영상과 ±20% 대조만 따로 |

---

## 8. 내 목소리로 (Qwen3-TTS 로컬 · Fish Audio)

자세한 녹음 요령은 `.claude/skills/edu-video/references/my-voice.md`.
```bash
python tools/voice_clone.py prep 녹음.m4a -o ~/.edu-video/voices/me.wav          # 10~15초, 조용한 곳
python tools/voice_clone.py enroll ~/.edu-video/voices/me.wav --name me --text "녹음에서 읽은 문장 그대로" --test "제 목소리 같나요?"
python tools/narrate.py lectures/x/scenes.json --out lectures/x/build/audio --backend clone --voice me
```
목소리 파일과 프로필은 `~/.edu-video/voices/`에만 두고 커밋하지 않습니다.

### Studio 에서 (권장) — Qwen 로컬 + Fish Audio

4단계 아래 **내 목소리 화자** 카드:
1. 녹음 파일 올리기 (조용한 곳, 평소 말투, 15~60초) → "이 녹음은 내 목소리이며 복제에 동의합니다" 체크
2. **로컬 Qwen 프로필 만들기 (무료)** — 읽은 문장을 넣으면 더 정확. 나레이션 백엔드 `clone`
3. **Fish Audio 화자 만들기** — 녹음을 Fish 에 올려 비공개 화자로 복제(업로드 원본은 7일 뒤 삭제). 본인 확인이 필요하면 화면의 문장을 녹음해 보냄. 나레이션 백엔드 `fish`

명령어로:
```bash
python tools/fish_audio.py clone 녹음.m4a --title "내 목소리" --consent      # → ~/.edu-video/voices/fish.json
python tools/fish_audio.py narrate lectures/x/scenes.json --out lectures/x/build/audio   # 바뀐 장면만, 잔액 먼저 확인
```
Fish 나레이션은 장면당 500바이트(한글 약 160자) 이하여야 합니다.

---

## 9. 문제 해결

| 증상 | 해결 |
|---|---|
| Windows에서 한글이 깨짐 / UnicodeError | `$env:PYTHONUTF8="1"` 후 실행 (Studio는 자동 설정) |
| `qwen_tts` 를 찾을 수 없음 | 나레이션은 qwen-tts 가상환경의 Python으로 실행 (Studio 설정 확인) |
| 렌더 시 폰트·GSAP 없음 | `python tools/new_lecture.py <강의> --restore-assets` |
| 렌더가 장면마다 45초씩 멈춤 | 장면 호스트 id = composition id = timeline 키가 같은지 확인 |
| 나레이션이 장면보다 김 | 문장을 줄이거나 narrate를 다시 돌려 manifest 길이로 장면을 다시 맞춤 |
| `claude` 명령 없음 | Claude Code 설치 후 로그인, 또는 "프롬프트 복사"로 직접 실행 |
| transformers / qwen_tts 임포트 오류 | `huggingface_hub>=0.34,<1.0` 로 고정 (setup 스크립트가 처리) |
| "FLUX model not found" | `bash tools/setup_image_gen.sh` 후 이 PC 설정에 이미지 생성 Python 입력 |
| 스토리 장면이 대본과 무관한 소품만 씀 | 옵션 '캐릭터·이미지'를 로컬 생성으로, '등장인물' 입력 |
| Higgsfield·Fish 도구를 못 찾음 | `claude mcp list` 에서 claude.ai 커넥터 Connected 확인 (claude.ai 설정에서 연결) |
| Fish 나레이션 "크레딧 부족" | fish.audio 잔액 확인, 또는 백엔드 `clone`(로컬 무료)으로 |
| 참고 스타일 메모가 엉뚱함 | 링크만으로는 JS 페이지를 못 읽음 → 스크린샷 2~3장 추가 |
| `git push` 가 멈춤 (Claude Code) | 샌드박스에서 키체인 자격증명 조회가 막힘 → 터미널에서 직접 push |
| 렌더 검사가 "빈 화면·멈춤 없음"인데 실제론 문제 | ffmpeg 8+ 에서 `-vsync` 삭제 → 도구가 `-fps_mode` 를 쓰도록 고침. ffmpeg 5.1 이상 필요 |
| 측정·검사·비트 분석이 실패 | Studio 를 띄운 Python 에 numpy 없음 → `python3 -m pip install numpy` |
| 다시 듣기 검사가 `metadata_errors` 오류 | faster-whisper 와 PyAV 19 비호환 → `pip install "av<16"` |
| 생성 작업이 `'claude'를 찾을 수 없음` / 인증 오류 | 이 PC 설정 'Claude Code 명령'에 절대 경로, 만료 시 `claude auth login` (Codex 는 `codex login`) |
| 화자를 바꿨는데 목소리가 그대로 | Studio 서버가 옛 코드 → 화면 맨 위 안내대로 서버 재시작 |
| 장면 제작이 5시간 한도에 걸림 | 묶음 제작·모델 분리 설정 확인, [TOKEN_SAVING.md](docs/TOKEN_SAVING.md) |
| '아직 안 만든 장면 제작'이 막힘 | 스타일 옵션이 마지막 제작과 다름 → 옵션을 맞추거나 전체 제작 |

---

## 10. 남은 일

- **실제 렌더 검증이 남은 카드**: 심플 블랙 (v.3), 심플 그린 v.3 의 관통 주황 점 대상 추적 — '형태별 1개씩' 선택 제작으로 샘플을 먼저 확인.
- **토큰 효과 측정**: 실제 긴 강의 제작으로 [TOKEN_SAVING.md](docs/TOKEN_SAVING.md) 4절 표 채우기.
- **실제 순환 1회**: Obsidian 노트 → 영상 → 게시 → Wiki 기록을 한 편 끝까지.
- **유료 경로 실행**: AI 일러스트 모션(Higgsfield), Fish Audio 화자 복제·나레이션.
- **실제 음원 박자 분석**: 합성 음악으로만 검증됨 (스윙·변박·앰비언트는 미확인).
- **발음 확인**: 남성 내장 화자는 한국어 억양이 섞임 → 말투 묶음, 목소리 만들기, 내 목소리(clone/fish) 또는 `sohee`.
