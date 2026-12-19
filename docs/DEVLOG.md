# 개발 로그 — Lecture Studio · 영상 도구 (기능별)

`video-tools/` 작업 공간에서 진행한 주요 작업을 **기능별로** 정리한다. 날짜는 작업일, 상세 사용법은 [WORKFLOW.md](../WORKFLOW.md).
코드 위치는 모두 `my-video/` 기준.

| 기능 | 상태 | 핵심 파일 |
|---|---|---|
| [삭제한 스타일 카드 4개의 참조 정리](#삭제한-스타일-카드-4개의-참조-정리-2026-12-18) | 완료 (재시작 후 스타일 목록 확인) | `studio/app.py` `BUILTIN_STYLE_IDS`·`prompt_analyze`, `studio/styles/SCHEMA.md`, `WORKFLOW.md` |
| [도입 장치 기본값 — 기획에서 채우기](#도입-장치-기본값--기획에서-채우기-2026-12-18) | 완료 (실서버 기획 화면 확인) | `studio/app.py` `hook_defaults`, `studio/index.html` `pBrief` |
| [자동 제작 상자 — 1 원문 아래로](#자동-제작-상자--1-원문-아래로-2026-12-18) | 완료 (headless Chrome으로 1 원문·3 대본 화면 확인) | `studio/index.html` `autoBox`·`autoLine`·`render` |
| [장 표지 — 나레이션이 바뀌면 장 경계도 옮기기](#장-표지--나레이션이-바뀌면-장-경계도-옮기기-2026-12-18) | 완료 (LLM 에이전트 v006 장 경계 화면 확인) | `tools/scene_prep.py` `retime_chapters` |
| [도입 장치 — 자이가르닉 효과 (기획·대본)](#도입-장치--자이가르닉-효과-기획대본-2026-12-18) | 완료 (임시 프로젝트로 기획·대본 실제 생성, 경고 0) · 장면·렌더 실측 전 | `studio/app.py` `hook_rules`·`hook_check`·`hook_scene_note`, `studio/index.html` `pBrief`·`pScript` |
| [터미널 패널 — 내용이 적으면 좁히고 옆에 그림·설명](#터미널-패널--내용이-적으면-좁히고-옆에-그림설명-2026-12-17) | 완료 (LLM 에이전트 s21·s25·s38 합본 화면 확인) · 새 제작 실측 전 | `updates/claude-style/reference/KIT.md`·`SKILL.md` |
| [s18 계산표 — 빈 점수 칸 대신 항목별 상한](#터미널-패널--내용이-적으면-좁히고-옆에-그림설명-2026-12-17) | 완료 (LLM 에이전트 s18 점검·화면 확인) | 강의 장면 파일 |
| [장면 점검 — 다른 장면 간섭](#장면-점검--다른-장면-간섭-2026-12-17) | 완료 (고치기 전 s17 검출, 기존 장면 폴더 15개 비교) · 연재4·5·8 은 고치지 않기로 함 | `tools/scene_check.mjs` |
| [배경음악 사용 이력 표시](#배경음악-사용-이력-표시-2026-12-17) | 완료 (임시 서버에서 실제 검색·화면 확인) | `studio/app.py` `music_usage`·`with_music_usage`, `studio/index.html` `musicUsageHtml` |
| [단계별 기본 제작 도구](#단계별-기본-제작-도구-2026-12-17) | 완료 (임시 서버·브라우저에서 요청 확인, 실제 생성 전) | `studio/app.py` `default_provider`, `studio/index.html` `stageProvider` |
| [쇼츠 3묶음 — 연기 자동 입력·대표 화면 승인·합격 검사](#쇼츠-3묶음--연기-자동-입력대표-화면-승인합격-검사-2026-12-17) | 완료 (홍보 45.0초·심플 45.7초 다시 제작, 합격 검사 10개 모두 합격 · 가로 강의 비교 동일) | `tools/shorts_plan.py`, `tools/shorts_gate.py`, `studio/app.py` `short_sheet`·`short_gate_before`·`_auto_run` |
| [쇼츠 2묶음 — 입력·기획·대본 자동화](#쇼츠-2묶음--입력기획대본-자동화-2026-12-17) | 완료 (홍보 45.0초·심플 45.7초를 1단계 입력부터 렌더까지 시험, 가로 강의 비교 동일). 연기 자동 입력·근거 합격 검사(3묶음)는 미구현 | `tools/shorts_source.py`, `studio/app.py` `set_short`·`short_mode`, `studio/index.html` `shortCard`·`pShortBrief`, `tools/shorts_check.mjs` |
| [새 강의의 기본 카드 = 클로드 스타일](#새-강의의-기본-카드--클로드-스타일-2026-12-17) | 완료 (임시 프로젝트 생성·화면 확인, 기존 17개 카드 변화 없음) | `studio/app.py` `NEW_LECTURE_STYLE`·`new_lecture_style`·`new_lecture`, `studio/index.html` `styleCard` |
| [쇼츠 1묶음 — 세로 제작·렌더를 Studio 에](#쇼츠-1묶음--세로-제작렌더를-studio-에-2026-12-17) | 완료 (MTBF 41.2초를 손대지 않고 자동 제작·렌더, 점검 오류 0 · 가로 강의 명령 비교 동일) | `studio/styles/stickman-shorts.json`, `tools/shorts_prep.py`·`shorts_check.mjs`, `studio/app.py` `is_short`·`short_*`, `studio/index.html` |
| [스틱맨 쇼츠 카드 · 세로 샘플](#스틱맨-쇼츠-카드--세로-샘플-2026-12-16) | 카드 md·48초 샘플 렌더·측정 대조 완료 (Studio 등록은 아래 '쇼츠 1묶음') | `video-skills/stickman-shorts/` (SKILL.md·reference/kit.js·sample/) |
| [심플 쇼츠(신규) 제작 방식 시험](#심플-쇼츠신규-제작-방식-시험-2026-12-16) | MTBF 41초·정비 간격 48초 시험 완료, 합격 조건 6개 통과 (Studio 코드는 미수정) | [simple-shorts-method.md](research/simple-shorts-method.md) · `video-skills/stickman-shorts/trials/` |
| [제작 도구 선택 유지 (단계 탭별)](#제작-도구-선택-유지-단계-탭별-2026-12-16) | 완료 (브라우저에서 요청·표시 확인) | `studio/index.html` `toolPick`·`setToolPick`·`act` |
| [장면 설명(visual) — 비유 말고 주장이 보이게](#장면-설명visual--비유-말고-주장이-보이게-2026-12-15) | A 그림은 하늘색·노란색을 제외한 B·C 팔레트의 밝은 톤 사용 · 연재7 s39 수정·화면 확인 (새 대본 생성으로는 실측 전) | `studio/app.py` `prompt_script`·`motion_hint` |
| [자동 제작 — 나레이션부터 렌더까지 자동 승인](#자동-제작--나레이션부터-렌더까지-자동-승인-2026-12-15) | 구현 · 연재7로 앞부분(음악·나레이션·승인) 실제 확인, 장면 이후는 실제 실행 전 | `studio/app.py` `auto_start`·`_auto_run`·`series_prev`·`auto_view`, `index.html` `autoBox` |
| [엔딩 — 디자인 먼저 고르고 하나만 만들기](#엔딩--디자인-먼저-고르고-하나만-만들기-2026-12-15) | 완료 (임시 사본에서 B 하나 7초, 다른 시안 삭제 확인 · 화면 확인) | `tools/endcard.py` `build`·`samples`, `studio/app.py` `ENDCARD_DESIGNS`·`make_endcard`, `index.html` `endcardBox`·`pickEndcard`, `studio/assets/endcard/*.png` |
| [엔딩 나레이션 — 강의 나레이션 목소리로](#엔딩-나레이션--강의-나레이션-목소리로-2026-12-14) | 완료 (연재5 실제 생성 · 음성 0.84~4.83초 확인) | `tools/endcard.py` `--voice`, `studio/app.py` `endcard_voice`·`make_endcard`, `index.html` `endcardBox` |
| [클로드 스타일 rev.3.1 — 사물 그림 부품](#클로드-스타일-rev31--사물-그림-부품-2026-12-14) | 완료 (연재5 사본 s28·s30 점검 오류·주의 0, 카드 설치) · 새 제작 실측 전 | `reference/kit.js` `CK.prop`·`propTile`·`K.pinOver`, `KIT.md`, `tools/scene_check.mjs` |
| [썸네일 A 시안 — 바탕·틀은 b·c와 통일](#썸네일-a-시안--바탕틀은-bc와-통일-2026-12-15) | 지시문 변경 완료 · 연재7·연재5 A 직접 수정·캡처 확인 (새 생성 실측 전) | `studio/app.py` `prompt_thumb`·`THUMB_LAYOUT` |
| [썸네일 A 시안 — 밝은 그림 중심으로 차별화](#썸네일-a-시안--밝은-그림-중심으로-차별화-2026-12-14) | 지시문 변경 완료 (실제 생성 확인 전) | `studio/app.py` `prompt_thumb`·`THUMB_LAYOUT` |
| [제작 도구 실패 원인 안내 (크레딧·로그인)](#제작-도구-실패-원인-안내-크레딧로그인-2026-12-11) | 완료 (실제 실패 로그 2건으로 판별 확인) | `studio/app.py` `stop_reason`·`run_job` |
| [3D 비율 맞추기 · 떠 있는 선 점검](#3d-비율-맞추기--떠-있는-선-점검-2026-12-10) | 완료 · 3편 3D 0→31% · s33 막대 제거 · 다시 렌더 | `tools/scene_check.mjs`, `studio/app.py` `card_check_steps`·`mode_tally_note`·`scene_fix`, `reference/KIT.md` |
| [프로젝트 그룹 (연재물 묶기)](#프로젝트-그룹-연재물-묶기-2026-12-10) · 새 프로젝트 제목 하나로 | 완료 (임시 프로젝트로 설정 창·생성 확인) | `studio/app.py` `set_lecture_group`·`rename_group`·`slug_from_title`, `studio/index.html` `renderProjectList()` |
| [클로드 스타일 rev.3 — 카드 키트 · Studio 준비·점검](#클로드-스타일-rev3--카드-키트--studio-준비점검-2026-12-10) | 구현·오프라인 검증 완료 (실제 전체 제작 실측 전) | `video-skills/claude-style/reference/kit.js`·`KIT.md`, `tools/scene_prep.py`, `tools/scene_check.mjs`, `studio/app.py` `card_*` |
| [프로젝트 목록 7칸 정방형 카드](#프로젝트-목록-7칸-정방형-카드-2026-12-10) | 완료 (1600·1000px 화면 확인) | `studio/index.html` `loadList()`, `.settings-window #lectures` |
| [엔딩 시안 C 채널 원 위로](#엔딩-시안-c-채널-원-위로-2026-12-10) | 완료 (RAMS 강의 C 다시 렌더) | `tools/endcard.py` `body()` c |
| [카드 버전 표기 rev 로 통일](#카드-버전-표기-rev-로-통일-2026-12-10) | 완료 | `studio/styles/*.json`, `studio/styles/updates/*`, `video-skills/*/SKILL.md` |
| [클로드 스타일 rev.2 — 뜻이 먼저](#클로드-스타일-rev2--뜻이-먼저-도형은-나중-2026-12-10) | 카드·견본 3장·공용 부품 완료, 구성표 계산 확인 (재제작은 미실행) | `studio/styles/updates/claude-style/SKILL.md` 0절, `reference/claude.css`·`iso.js`·`scene-T·F·R` |
| [장면 제작 기록 내려받기](#장면-제작-기록-내려받기-2026-12-09) | 완료 (실제 QA 작업·브라우저 다운로드로 확인) | `studio/app.py` `scene_logs()`·`scene_logs_zip()`, `index.html` `sceneLogBox()` |
| [참고 영상 분석 통합](#참고-영상-분석-통합--측정--해석--가이드-카드--강의-카드-초안-2026-12-09) | 완료 (Codex·Claude 실제 실행) | `tools/ref_measure.py`, `studio/app.py` `analyze_ref`·`card_draft_job` |
| [5단계 스타일 카드 목록 3칸 배치](#5단계-스타일-카드-목록-3칸-배치-2026-12-09) | 완료 (1600·1000px 화면 확인) | `studio/index.html` `styleGroups()` |
| [검사업무시스템 고도화 실사례 장면](#검사업무시스템-고도화-실사례-장면-2026-11-26) | 7장면 제작 · Chrome 정지 프레임 검수 | 강의 `storyboard.md`, `source/html-motion/`, `compositions/` |
| [전동차 강의 원본 HTML 화면 연출](#전동차-강의-원본-html-화면-연출-2026-11-20) | 장면·큐 제작, 원본 Chrome 검증 완료 | 강의 `source/html-motion/`, `compositions/`, `tools/html_slide_match.mjs` |
| [전동차 부품 유지관리 효율화 강의 장면](#전동차-부품-유지관리-효율화-강의-장면-2026-11-20) | 제작·검수 완료 | 강의 `index.html`, `compositions/`, `storyboard.md` |
| [1. 설치·환경](#1-설치환경-2026-11-04) | 완료 | `tools/setup_qwen_tts.sh`, `tools/setup_image_gen.sh` |
| [2. Studio 기본 화면](#2-studio-기본-화면-2026-11-04) | 완료 | `studio/app.py`, `studio/index.html` |
| [2-1. 화자 설정 일원화](#화자-설정-일원화-2026-11-06) | 완료 | `app.py` `set_voice`, `narrate.py --scene-speaker` |
| [3. 진행률 팝업](#3-진행률-팝업-2026-11-04) | 완료 | `app.py` `job_progress()` |
| [4. 영상 스타일(스킬) 선택](#4-영상-스타일스킬-선택-2026-11-04) | 완료 | `studio/styles/*.json`, `SCHEMA.md` |
| [5. 장면 구성표](#5-장면-구성표-2026-11-04) | 완료 | `app.py` `plan_view()` |
| [6. 참고 스타일 메모](#6-참고-스타일-메모-2026-11-04) | 완료 | `app.py` `make_brief` |
| [7. 로컬 캐릭터·이미지 생성](#7-로컬-캐릭터이미지-생성-2026-11-04) | 완료 (Studio 전체 제작은 미검증) | `tools/sticker_local.py`, `tools/cutout.py` |
| [8. 프로젝트 이름·삭제](#8-프로젝트-이름삭제-2026-11-04) | 완료 | `app.py` `delete_lecture()` |
| [9. AI 일러스트 모션 (Higgsfield)](#9-ai-일러스트-모션-higgsfield-2026-11-06) | 구현 · 유료 실행 미검증 | `studio/styles/ai-motion.json` |
| [10. 내 목소리 화자 (Fish Audio · Qwen)](#10-내-목소리-화자-fish-audio--qwen-2026-11-06) | 구현 · 유료 실행 미검증 | `tools/fish_audio.py`, `tools/narrate.py` |
| [12. 모션 연출 규칙 (P0-1)](#12-모션-연출-규칙-p0-1-2026-11-12) | 구현 · 실제 제작 미검증 | `.claude/skills/edu-video/references/motion-rules.md`, `app.py` `motion_hint()` |
| [13. 렌더 후 자동 검사 (P0-2)](#13-렌더-후-자동-검사-p0-2-2026-11-12) | 완료 (합성·실제 렌더로 검증) | `tools/qa_render.py`, `render_version.py` `finalize()` |
| [14. 레퍼런스 영상 측정 (P1-1)](#14-레퍼런스-영상-측정-p1-1-2026-11-12) | 완료 (합성 정답 영상·실제 렌더로 검증) | `tools/ref_measure.py` |
| [15. 효과 사양표·스토리보드 승인 (P1-2)](#15-효과-사양표스토리보드-승인-p1-2-2026-11-12) | 완료 (실제 Claude 호출로 검증) | `app.py` `measure_ref`·`make_storyboard`, `render_version.py` |
| [16. 음악 비트 동기화 (P2-1)](#16-음악-비트-동기화-p2-1-2026-11-12) | 완료 (합성 음악으로 검증, 실제 음원 미검증) | `tools/beats.py`, `app.py` `beat_hint()` |
| [17. 나레이션 다시 듣기 검사 (P2-2)](#17-나레이션-다시-듣기-검사-p2-2-2026-11-12) | 완료 (맥에서 faster-whisper large-v3 로 실제 인식 검증, 19장) | `tools/stt_check.py`, Studio 4단계 |
| [18. 영상 제작 전역 스킬 motion-video](#18-영상-제작-전역-스킬-motion-video-2026-11-12) | 완료 (헤드리스 시험 8/8, 맥에 설치) | `skills/motion-video/`, `tools/install_global_skill.sh` |
| [19. 맥 환경 반영 · ffmpeg 9 호환](#19-맥-환경-반영--ffmpeg-9-호환-2026-11-12) | 완료 | `tools/qa_render.py`, `tools/ref_measure.py`, `studio/config.local.json` |
| [20. 화면 캡처 · 단계별 사용법](#20-화면-캡처--단계별-사용법-2026-11-12) | 완료 | `docs/USAGE.md`, `docs/images/studio/` |
| [21. 나레이션 생성 계획 · 판단 칸 제거 · 길이 경고](#21-나레이션-생성-계획--판단-칸-제거--길이-경고-2026-11-13) | 완료 | `narrate.py` `plan()`·`pace_warning()`, `app.py` `narration_plan()`, Studio 4단계 |
| [22. 유튜브 썸네일 생성 (7 게시)](#22-유튜브-썸네일-생성-7-게시-2026-11-15) | 완료 (실제 강의·실제 Claude 호출로 검증) | `tools/thumbnail.py`, `app.py` `prompt_thumb()`·`make_thumb`, Studio 7단계 |
| [28. 유튜브 업로드 메타데이터 자동 생성 (7 게시)](#28-유튜브-업로드-메타데이터-자동-생성-7-게시-2026-11-28) | 구현 · 로컬 검증 · 영상 챕터·Markdown 복사 추가 | `app.py` `prompt_publish_meta()`·`publish_chapter_block()`·`make_publish_meta`, `index.html` `publishMarkdownText()` |
| [27. 렌더 화면에서 장면 구성표 수정](#27-렌더-화면에서-장면-구성표-수정) | 구현 | `studio/index.html` |
| [26. 설정 창과 영상 배경 분위기](#26-설정-창과-영상-배경-분위기) | 구현 | `studio/index.html`, `tools/new_lecture.py` |
| [25. 렌더 장면 타임라인](#25-렌더-장면-타임라인) | 구현 | `studio/app.py`, `studio/index.html` |
| [24. 제작 도구 선택](#24-제작-도구-선택) | 구현 | `studio/app.py`, `studio/index.html` |
| [23. 장면 검수·부분 제작·승인 기록](#23-장면-검수부분-제작승인-기록-2026-11-19) | 구현 · 실제 렌더와 Chrome에서 검증 | `studio/app.py`, `studio/index.html`, `tools/qa_render.py`, `tools/scene_timeline.py` |
| [25. Lecture Studio 화면별 사용법 영상](#25-lecture-studio-화면별-사용법-영상-2026-11-19) | 장면 제작·검수 완료 | `lectures/Lecture_Studio_화면별사용법/` |
| [Lecture Studio 아이콘·상단 주황 계열로 분리](#lecture-studio-아이콘상단-주황-계열로-분리-2026-11-30) | 완료 (Chrome 캡처로 밝은·어두운 모드 확인) | `studio/assets/lecture-studio-icon.svg`, `lecture-studio-link-logo.svg`, `tools/render_brand.mjs`, `index.html` 상단 |
| [유튜브 프로필 PNG · 파란 배경](#유튜브-프로필-png--파란-배경-2026-12-01) | 완료 (렌더·원형 축소 미리보기 확인, 업로드는 직접) | `studio/assets/youtube-profile-sielain.svg`·`.png`, `tools/render_brand.mjs` |
| [유튜브 프로필도 주황 계열로](#유튜브-프로필도-주황-계열로-2026-11-30) | 완료 (렌더 확인, 원형 크롭 여유 계산) | `studio/assets/youtube-profile-sielain.svg`·`.jpg`, `tools/render_brand.mjs` |
| [나레이션 화자 다양화: 말투 묶음 · 목소리 만들기](#나레이션-화자-다양화-말투-묶음--목소리-만들기-2026-11-30) | 완료 (실제 생성·음높이·되읽기 측정, 화면 캡처) | `tools/voice_design.py`, `tools/narrate.py` `parse_speaker`·`STYLES`, `app.py` `voice_action`·`SPEAKER_RE`, `index.html` `designCard()`·`speakerOptions()` |
| [나레이션 생성 중 화자 표시 · 재시작 안내](#나레이션-생성-중-화자-표시--재시작-안내-2026-11-30) | 완료 (시험 서버로 재현·수정 확인, 음높이 144→101Hz) | `app.py` 나레이션 작업 `scenes`·`made`, `code_stamp()`, `index.html` `narrJob`·`restartNote()` |
| [설정 창 닫기 버튼](#설정-창-닫기-버튼-2026-11-30) | 완료 (헤드리스 Chrome 4가지 경로 확인) | `index.html` `closeSettings()`·`cfgDirty()` |
| [Obsidian Raw 노트 직접 고르기 · 볼트 경로 보정](#obsidian-raw-노트-직접-고르기--볼트-경로-보정-2026-11-30) | 완료 (시험 서버·헤드리스 Chrome·가짜 볼트 게시로 확인) | `vault_source.py` `find_root()`·`browse()`·`bundle(notes)`, `app.py` `normalize_vault()`·`vault_browse`, `index.html` `rawBrowser()` |
| [썸네일 정보형 기본 디자인 · 참고 이미지 실제 첨부](#썸네일-정보형-기본-디자인--참고-이미지-실제-첨부-2026-12-01) | 완료 (실제 Codex 생성 1회·수치 대조·붙여넣기·실패 처리 확인) | `studio/thumb/template-info.*`, `app.py` `prompt_thumb()`·`make_thumb`, `index.html` `thumbBox()` |
| [심플 그린 v.3 · 품질 우선 기본값](#심플-그린-v3--품질-우선-기본값-2026-12-02) | 규칙·카드·견본·설치 스크립트 · 설정 이전 시험 (실제 렌더 전) | `studio/styles/updates/simple-green-v3/`, `app.py` `DEFAULT_CONFIG`·`load_config()` |
| [심플 그린 v.3 관통 주황 점 대상 추적](#심플-그린-v3-관통-주황-점-대상-추적-2026-12-04) | 규칙·카드·합격 조건 반영 (실제 렌더 전) | `simple-green-v3/SKILL.md`, `simple-green.json`, `docs/USAGE.md` |
| [이미지 에셋·모션그래픽 충돌 방지](#이미지-에셋모션그래픽-충돌-방지-2026-12-04) | 원인 확인·그린/블랙/공통 규칙 반영 | `motion-rules.md`, `simple-green-v3/SKILL.md`, `simple-black-v2/SKILL.md` |
| [심플 그린·블랙 카드 v.3.1 구분 표시](#심플-그린블랙-카드-v31-구분-표시-2026-12-05) | Studio 카드명·설치 문서 표시 갱신, 기존 ID·폴더 호환 유지 | `studio/styles/simple-green.json`, `studio/styles/simple-black-v3.json`, 각 v3 update 폴더 |
| [심플 블랙 v.3.1 주황 점 대상 추적](#심플-블랙-v31-주황-점-대상-추적-2026-12-07) | 원인 확인·기존 장면 수정·카드 규칙 반영, 스냅샷 검증 | `studio/styles/updates/simple-black-v3/reference/dot-track.js`, 같은 폴더 `SKILL.md`·`simple-black-v3.json` |
| [6 렌더 엔딩 화면 (구독·좋아요)](#6-렌더-엔딩-화면-구독좋아요-2026-12-07) | 구현 · 강의 사본에서 시안 생성·선택·렌더 등록 검증 | `tools/endcard.py`, `tools/render_version.py`, `tools/render_style.py`, `studio/app.py`, `studio/index.html` |
| [영상 스타일 '클로드 스타일' 카드](#영상-스타일-클로드-스타일-카드-2026-12-09) | 카드·스킬·공용 코드·견본 4장 완료, 구성표 계산 검증 (실제 장면 제작은 미실행) | `studio/styles/updates/claude-style/`, `studio/styles/claude-style.json`, `studio/app.py` `_smooth_runs` |
| [원문 진단·구조화 기획·근거 연결 대본](#원문-진단구조화-기획근거-연결-대본-2026-12-09) | 1~3단계 품질 점검·기획 초안·원문 근거 연결 반영, 구문 검사 완료 | `studio/app.py`, `studio/index.html`, `docs/USAGE.md` |
| [새 프로젝트 원문 입력 흐름 개선](#새-프로젝트-원문-입력-흐름-개선-2026-12-09) | 프로젝트 전환·직접 파일 추출·Obsidian 선택 흐름과 상태 안내 개선 | `studio/index.html`, `studio/app.py`, `docs/USAGE.md` |
| [심플 블랙 v.2 신규 카드 · 자막 공간 확장](#심플-블랙-v2-신규-카드--자막-공간-확장-2026-12-02) | 신규 카드·규칙·견본·설치 스크립트 완료 (실제 렌더 전) | `studio/styles/simple-black-v2.json`, `studio/styles/updates/simple-black-v2/` |
| [자막 off 효율화 · 지하철 전동차 그림 규칙](#자막-off-효율화--지하철-전동차-그림-규칙-2026-12-02) | 규칙·절감 방법 반영 (실제 재렌더 전) | `video-skills/simple-green/SKILL.md`, `video-skills/simple-black-v2/SKILL.md`, `docs/TOKEN_SAVING.md` |
| [잔잔한 피아노 배경음악 검색 버튼 세분화](#잔잔한-피아노-배경음악-검색-버튼-세분화-2026-12-02) | 추천 검색어를 10건 이상 결과 중심으로 보정, 인스트루멘털 버튼 추가 | `studio/index.html`, `app.py`, `tools/music_catalog.py` |
| [지하철 전동차 SVG 단순화](#지하철-전동차-svg-단순화-2026-12-02) | 그린·블랙 기준 자산 단순화 | `studio/styles/updates/simple-black-v2/reference/subway-train.svg`, `simple-green-v3/reference/subway-train.svg` |
| [심플 그린 v.2: 그림 한 판 + 자막](#심플-그린-v2-그림-한-판--자막-2026-12-01) | 규칙·카드·견본 완료, 설치 스크립트 시험 (실제 장면 제작 전) | `studio/styles/updates/simple-green-v2/` (SKILL.md·simple-green.json·reference·install.sh·합본 md) |
| [영상 스타일 '심플 그린 화면 연출' 카드](#영상-스타일-심플-그린-화면-연출-카드-2026-12-01) | 카드·스킬 완료, 정지 견본 2장 확인 (실제 장면 제작은 미실행) | `studio/styles/simple-green.json`, `video-skills/simple-green/` (git 제외), `app.py` `style_images()`·`_plan_default` |
| [모든 스타일 카드 삭제 가능](#모든-스타일-카드-삭제-가능-2026-12-01) | 완료 (임시 사본 4가지 경우·화면 9/9 확인) | `app.py` `load_styles()` `deletable`·`delete_style()`·`lecture_style()`, `index.html` `deleteStyle()` |
| [Wiki 기록 안 되는 이유 표시 · 노트만 나중에 연결](#wiki-기록-안-되는-이유-표시--노트만-나중에-연결-2026-12-01) | 완료 (사본 프로젝트·가짜 볼트로 확인) | `vault_source.py` `bundle(link_only)`·`find_notes()`, `app.py` `vault_find`·`vault_link`, `index.html` `vaultPublishBox()` |
| [장면 선택 제작 · 아직 안 만든 장면 제작](#장면-선택-제작--아직-안-만든-장면-제작-2026-12-01) | 완료 (작업 실행만 가로채 지시문·모델 확인, 화면 확인) | `app.py` `build_visuals` `selected`·`unbuilt`, `partial_note()`, `batch_note(partial)`, `index.html` `planTable()`·`pickScenes()` |
| [영상 스타일 '심플 블랙 (v.3)' 카드](#영상-스타일-심플-블랙-v3-카드-2026-12-03) | 카드·스킬·견본 3장 완료 (실제 장면 제작은 미실행) | `studio/styles/updates/simple-black-v3/`, `studio/styles/simple-black-v3.json`, `video-skills/simple-black-v3/` (git 제외) |
| [장면 제작 토큰 절감](#장면-제작-토큰-절감-2026-11-30) | 구현 (Codex 모델 분리 포함) · 시뮬레이션·실호출 검증, 실제 제작 비교 미측정 | `app.py` `run_job`·`batch_note`·`generation_cmd`, `index.html` `usageBox`, [TOKEN_SAVING.md](TOKEN_SAVING.md) |
| [기본 시리즈 가이드 측정 Markdown](#기본-시리즈-가이드-측정-markdown-2026-11-30) | 완료 (재측정 일치·시험 서버로 다운로드 확인) | `studio/series/library/studio-lecture/spec.md`, `index.html` `seriesPanel()`, `app.py` `send_file()` |
| [Lecture Studio 사용법 영상 시리즈 적용](#lecture-studio-사용법-영상-시리즈-적용-2026-11-20) | 장면 제작·검수 완료 | 강의 프로젝트의 `storyboard.md`, `REVIEW.md` |
| [Obsidian 볼트 연결: 원문 묶음 · 게시 기록](#obsidian-볼트-연결-원문-묶음--게시-기록-2026-11-30) | 완료 (볼트 사본 + Studio 서버로 처음~게시까지 검증, 실제 영상 미제작) | `tools/vault_source.py`, `app.py` `vault_*`, `index.html` `vaultCard()`·`vaultPublishBox()`, [OBSIDIAN.md](OBSIDIAN.md) |
| [11. 교훈·문제 해결](#11-교훈문제-해결) | — | — |

---

## 삭제한 스타일 카드 4개의 참조 정리 (2026-12-18)

- **무엇을**: `bs-launchmotion-ui-agent-shortlists-influencers`·`ink-crumble`·`paper-cutout`·`plush-crew` 카드를 지운 뒤(`d5debcd`) 남은 이름을 정리.
  - `BUILTIN_STYLE_IDS` 에서 네 id 제거.
  - '+ 스타일 추가 → Claude로 옵션 분석' 안내문(`prompt_analyze`)의 예시 카드를 `stickman-shorts.json`(자체 렌더·점검 스크립트)·`claude-style.json`(강의 카드 키트)로 교체. 필수 입력 예시는 SCHEMA.md 를 보게 함.
  - `SCHEMA.md` 예시 id·skill_dir 를 가상의 `my-story` 로, `WORKFLOW.md` 스타일 표·남은 일에서 종이 콜라주·캐릭터 크루 행 제거(클로드 스타일·스틱맨 쇼츠로 교체), `tools/render_style.py`·`sticker_local.py` 설명문 정리.
- **왜**: 안내문이 없는 파일을 예시로 가리키면 스타일 분석 때 모델이 예시를 찾지 못함.
- **검증**: Studio 재시작 후 `restart_needed False`, `/api/styles` 에 남은 카드 9개가 나오고 builtin 표시가 stickman-shorts·ai-motion·edu-html·edu-video 에만 붙음. 저장소(강의 폴더·DEVLOG 제외)에서 네 이름 검색 0건.
- **추가 (2026-12-19)**: `claude-style` 은 새 프로젝트 기본 카드(`NEW_LECTURE_STYLE`)인데 builtin 이 아니라 화면에서 지울 수 있었음 → `BUILTIN_STYLE_IDS` 에 추가. 재시작 후 `/api/styles` builtin 5개(stickman-shorts·ai-motion·edu-html·edu-video·claude-style) 확인.

## 도입 장치 기본값 — 기획에서 채우기 (2026-12-18)

- **왜**: 도입 장치 칸 넷은 '기획 초안 만들기'를 다시 돌려야만 채워졌다. 이미 기획이 있는 강의는 늘 빈칸이었다(사용자 요청: 기획 내용을 반영한 기본값). 하이라이트를 대본 단계로 옮길지도 검토했는데, 기획 칸은 '무엇이 드러나는지(내용)'만 정하고 '몇 번째 장면인지'는 이미 3단계 역할 표시·점검이 맡으므로 칸은 2단계에 둔다.
- **무엇을**: `hook_defaults(brief)` (모델 없음) — 메시지 = 마지막에 기억할 한 문장(없으면 핵심 아이디어). 질문·하이라이트 = '예상 오해' 항목 중 핵심 아이디어·강조·결론과 두 글자 묶음이 가장 많이 겹치는 것의 '오해 → 바로잡기'를 "‘오해’ — 정말 그럴까요?" / 바로잡기 문장으로. 숨길 답 = 바로잡기에 나오는 수치(단위 포함)·영문 대문자 낱말·핵심 용어 중 질문에 없는 것. 강의 화면 응답에 `hook_defaults` 로 싣고, 기획 화면은 비어 있는 칸만 노란 '기본값' 칸으로 채운다. 저장해야 기획에 들어가므로 저장하지 않은 예전 강의의 대본 점검은 그대로(꺼짐).
- **검증**: 'LLM 에이전트' 기획 → 질문 ‘시스템 메시지에 규칙을 적으면 모델이 항상 지킨다’ — 정말 그럴까요? · 하이라이트 '그 규칙은 모델에 하는 부탁… 하드 제약…(1장 주의, 4장)' · 메시지 = 결론 · 숨길 답 '하드 제약'. 숫자가 있는 가상 기획(MTBF) → 숨길 답 '3,200시간, 10%, 800시간'. 예상 오해가 없는 기획(머신러닝 기초 1강)은 메시지만. 실서버 재시작 뒤 headless Chrome으로 기획 화면에 네 칸이 기본값으로 채워지고 페이지 오류 0.
- **남은 일**: 기본값 질문은 오해 문장을 그대로 따와 말투가 딱딱할 수 있다 — 저장 전에 다듬는다. '기획 초안 만들기'(Claude)는 지금처럼 원문에서 더 자연스러운 값을 쓴다.

## 자동 제작 상자 — 1 원문 아래로 (2026-12-18)

- **왜**: 자동 제작 여부는 원문을 넣은 뒤 한 번 정하면 되는데, 상자가 모든 단계 제목 아래에 떠서 화면을 차지했다(사용자 요청).
- **무엇을**: `autoBox()`는 1 원문 화면 맨 아래(원문 입력·Obsidian 가져오기 다음)에만 그린다. 다른 단계에는 `autoLine()` — 자동 제작이 진행 중·대기·멈춤일 때만 한 줄과 링크(1 원문에서 보기 / 대기 중이면 5 장면에서 승인). 나타나는 조건(남은 단계가 있거나 자동 제작 기록이 있을 때)은 그대로.
- **검증**: headless Chrome(puppeteer-core)으로 실서버를 열어 — 승인이 남은 '머신러닝 기초 1강'은 1 원문 맨 아래에만 상자, 3 대본에는 없음. 모두 승인된 'LLM 에이전트와 위험 예측'은 어디에도 없음. 페이지 오류 0.

## 장 표지 — 나레이션이 바뀌면 장 경계도 옮기기 (2026-12-18)

- **왜**: 'LLM 에이전트와 위험 예측' 3장 대본(s17·s19·s20)을 국내 등가사망 기준으로 고친 뒤 나레이션이 약 3초 길어졌다. Studio 준비 단계(`scene_prep.py`)는 장면 자리의 시작 시각은 새로 쓰지만, 장 표지 칸(CHAPTERS)은 제작 도구가 쓴 그대로 이어 써서 4장 표지가 139.12초(옛 s21 시작)에 그대로 남았다. 렌더 v005에서 3장 마지막 3초 동안 '4 하드 제약' 표지가 먼저 떴다. 자동 검사(빈 화면·멈춤·음량·읽기 시간)는 이를 잡지 못한다.
- **무엇을**: `retime_chapters(block, old, rows, total)` — 옛 루트에서 각 장 표지의 시작·끝과 같은 시각(±0.06초)에 시작하던 장면을 찾아 그 장면의 새 시작 시각으로 옮긴다. 끝이 옛 전체 길이면 새 전체 길이. 짝을 못 찾으면 그 표지는 그대로 둔다. 루트를 쓸 때(⑤) 항상 거친다.
- **검증**: ① 이 강의 루트에 적용 — 3장 96.24→142.16(s21), 4장 142.16→197.2(s29), 5장 →240.72(s35), 6장 끝 285.28 = 전체 길이. ② 시각이 그대로인 루트에 적용하면 장 표지 칸이 한 글자도 바뀌지 않음. ③ 다시 렌더한 v006에서 139·141.6초는 '3 위험도 점수', 142.6초는 '4 하드 제약', 196.5→197.6초에서 '5 예측과 이상 탐지'로 바뀜을 프레임으로 확인.
- **함께 한 일**: 3장 대본 수정(s17 '해설서 시스템' 표지, s19 부상 100 / 중상 10 / 경상 200 기둥, s20 부상자 30명의 등가사망 3 · 0.15 · 0.3명 막대)과 '원자료' → '해설서' 표기 정리(s12·s14·s36, 쇼츠 s03·s07·s10). 시작 시각만 밀린 장면은 모델을 부르지 않고 '선택 제작'(내용이 바뀐 5장면)으로 처리했다.
- **남은 일**: 이미 만든 다른 강의는 다음 준비 단계 때 적용된다. 옛 루트에 장면 시각이 없는 강의(예전 루트)는 대상이 아니다.

## 도입 장치 — 자이가르닉 효과 (기획·대본) (2026-12-18)

- **왜**: 영상 초반에 답하지 않은 질문을 열고 후반 하이라이트에서 닫아, 끝까지 보게 하고 메시지를 오래 남기려고(사용자 요청 · 앞으로 만들 영상의 새 기능). 렌더 단계에서 장면을 잘라 붙이는 방식(방법 2)은 만들지 않기로 했다.
- **무엇을**:
  - 2단계 기획에 칸 넷: `hook_question`(도입 질문, 답 없음) · `hook_highlight`(답이 드러나는 순간, 후반) · `hook_message`(도입에서 예고할 메시지) · `hook_reveal`(도입에서 금지할 답 낱말·숫자). '기획 초안 만들기'가 원문에서 채운다(`prompt_brief`). 화면은 '도입 장치' 묶음.
  - 3단계 대본 지시문(`hook_rules`): 처음 1~3장면(약 15초)에 `"role": "hook"`, 답이 나오는 장면 하나에 `"role": "highlight"`(뒤쪽 절반), 도입에 답 낱말 금지, 마지막 장면이 메시지로 닫음. 칸이 비어 있으면 대본 작성자가 원문에서 정한다.
  - 대본 점검(`hook_check`, 3단계 품질 상자): 첫 장면이 도입인지, 도입이 처음 3장면·15초(나레이션 6.5자/초 어림) 안인지, 질문(?)이 있는지, 답 낱말이 새는지, 하이라이트가 있고 후반인지. **기획에 도입 칸을 정한 강의만** 검사한다(예전 강의는 경고 없음). 대본 화면의 장면마다 '역할' 선택(없음·도입·하이라이트) — 저장해도 role 이 남는다.
  - 5단계 장면 지시문(`hook_scene_note`): 대본에 role 이 있으면 "도입 장면은 답 직전 상태에서 멈춘 화면, 하이라이트에서 처음 답을 보이고 가장 강하게 강조"를 덧붙인다.
- **검증**: ① 점검 규칙 — 'LLM 에이전트' 대본에 s01 도입·s24 하이라이트를 붙이면 경고 0, 도입 위치·질문 없음·답 노출(60점)·앞쪽 하이라이트를 일부러 만들면 다섯 경고 모두 나옴, 기획 칸이 빈 예전 강의는 경고 0. ② 임시 서버(8799)·임시 프로젝트에 같은 원문을 넣고 Claude 로 기획 → 대본 실제 생성: 도입 칸 넷이 원문 근거와 함께 채워짐, 대본은 s01·s02 도입(약 11.5초, "답은 끝에서 확인합니다"), 40장면 중 s25 하이라이트("처음의 질문, 무엇이 바로잡을까요? … 육십 점, 하이로 덮어씁니다"), 점검 경고 0. 시험 프로젝트는 휴지통으로 옮겼다. ③ 실서버 재시작 뒤 2단계 화면에 '도입 장치' 표시.
- **남은 일**: 장면 제작·렌더까지 이어 만든 실측(도입 장면이 정말 답 없이 그려지는지). Codex 로 기획·대본을 만들 때도 지키는지 확인. 쇼츠는 기존 `hook`(첫 질문) 그대로.

## 터미널 패널 — 내용이 적으면 좁히고 옆에 그림·설명 (2026-12-17)

- **왜**: 값 몇 개뿐인 표를 전체 폭(1680px) 터미널에 넣어 가운데가 크게 비었다(사용자 지적, LLM 에이전트 s21).
- **무엇을**: 패널을 800~860px로 줄이고 옆에 행과 짝이 되는 것을 뒀다. s21 = 인명·물적·지연 점수 그림과 설명, s25 = 하한 60·80·90 에 비례한 기둥과 등급, s38 = 질문마다 근거 그림과 답. 행과 그림은 같은 낱말에 함께 나타나고 강조된다. 같은 규칙을 카드 지침(KIT.md 'C 터미널', SKILL.md 배치 표)에 넣고 설치본 `video-skills/claude-style/` 에도 복사했다.
- **검증**: 전체 점검 40장면 오류·주의 0, 합본 스냅샷으로 세 장면 확인.
- **추가 (2026-12-18)**: s18 계산표의 빈 '점수' 칸(대본의 '빈 점수 칸', 별 뜻 없음)을 없애고 표를 980px로 줄인 뒤, 오른쪽 같은 높이에 원문의 항목별 상한(인명 40·물적 20·지연 15·유형 15점)을 길이 비례 막대로 넣었다. 행과 같은 낱말에 함께 나타나고 강조된다. 점검 오류·주의 0.
- **남은 일**: 새 지침으로 장면을 새로 만들어 보는 실측. 점검 도구가 빈 폭을 재지는 않는다.

## 장면 점검 — 다른 장면 간섭 (2026-12-17)

- **왜**: 'LLM 에이전트와 위험 예측' s17 의 `K.tl.to('[data-target="inj"]', …)` 가 s21 의 같은 이름 행까지 움직여 합본 영상에서 글자가 겹쳤다. 장면 점검은 장면을 하나씩 열어 오류 0 으로 통과시켰다.
- **무엇을**: 장면 스크립트가 도는 동안 문서 전체 검색(`document.querySelector(All)`·`getElementById`, GSAP 에 문자열로 준 대상 포함)을 적어 두고, 그 이름이 다른 장면의 요소와도 맞으면 원인 장면에 오류를 낸다. `--scenes` 로 일부만 점검해도 나머지 장면은 파일 HTML 로 견준다. 오류라서 '점검하고 고치기' 대상이 된다.
- **검증**: 고치기 전 s17 → 오류 2(death·inj ↔ s21), 고친 뒤 0. 기존 강의 장면 폴더 15개를 옛 점검과 비교해 12개는 오류·주의 수가 같고, 연재4 s14(→s09)·연재5 s36(→s32·s35·s45)·연재8 s34·s36(→서로·s40)이 새로 잡힘. 렌더 영상과 장면 단독 화면(85% 시점)을 견줘 연재5 s35('비용 비교' 이름표가 위로 밀려 선과 겹침)·연재8 s40(1~7편 카드가 작아지고 아래로 밀림)은 실제로 어긋나 있음을 확인. 연재4 s09 는 그 시점에서 차이 없음.
- **한계**: CSS 로 새는 간섭은 보지 않는다. 쇼츠 점검(`shorts_check.mjs`)에는 넣지 않았다. '점검하고 고치기'로 실제 자동 수정까지 돌려 보지는 않았다.
- **결정**: 연재4·5·8 장면은 고치지 않고 그대로 둔다(사용자 결정, 2026-12-17).

## 1. 설치·환경 (2026-11-04)

- `khselect/my-video` 를 `video-tools/my-video` 에 clone, `npm install`, `new_lecture.py --restore-assets` 로 폰트·GSAP 복원.
- **Qwen3-TTS 1.7B**: 가상환경 `video-tools/qwen-tts-env` (`QWEN_VENV` 로 위치 지정), 모델은 `~/.edu-video/models/` 에 로컬 저장.
  - `huggingface_hub` 2.x 가 transformers 를 깨뜨려 **`huggingface_hub>=0.34,<1.0` 고정** (setup 스크립트에도 반영).
  - `narrate.py`·`voice_clone.py` 는 로컬 모델 폴더를 먼저 쓰도록 수정 (매번 재다운로드 방지).
- `video-tools/OpenMontage` clone (선택, 저장소 미포함).
- **로컬 이미지 생성 환경**: `video-tools/image-env` (mflux 0.24 + rembg), 모델 `~/.edu-video/models/FLUX.1-schnell-mflux-4bit` (9.0GB, Apache-2.0, HF 로그인 불필요). 설치: `IMAGE_VENV=… bash tools/setup_image_gen.sh` (Apple Silicon 전용).
- 기기별 설정은 `studio/config.local.json` (git 제외): `qwen_python`, `image_python`, 기본 화자 등.

## 2. Studio 기본 화면 (2026-11-04)

- 기본 문구를 Lecture Studio 에 맞게 교체 (샘플 강의 제목 하드코딩 제거).
- **원문 선택**: `sources/` 목록 대신 파일 선택/드래그 업로드 (PDF·HTML·MD·TXT, 200MB) → `build/upload/` 경유 `extract_source.py`.
- **화자**: 기본 `uncle_fu`(남성). 한국어 원어민 화자는 `sohee`(여성) 하나뿐이라 남성 화자는 억양이 섞임 → 화자 드롭다운에 설명 표시. 내 목소리는 Qwen clone(로컬) 또는 Fish Audio(10장).
- **오른쪽 화면**: 처음부터 마지막으로 연 프로젝트(없으면 첫 프로젝트)를 자동으로 연다 (`localStorage.studio_last_lecture`).

### 화자 설정 일원화 (2026-11-06)

- 문제: 화자를 고르는 곳이 셋(이 PC 설정·2 기획·4 나레이션 '설정값 사용')이고, 이 PC 설정은 '저장'을 눌러야 반영 + 기획 화자가 우선해 바꿔도 안 바뀌는 것처럼 보임. 4단계 '설정값 사용'은 화자가 아니라 백엔드 선택이었음.
- 해결: **기본 화자·나레이션 방식 = 이 PC 설정 하나** (왼쪽과 4단계 상단이 같은 값, 고르는 즉시 저장·모든 프로젝트 적용). 2 기획의 화자·목소리 칸 삭제.
- 4단계 표에 **장면별 화자**(기본 또는 다른 화자, 이 프로젝트만 `lecture.json scene_speakers`) + '만든 화자'·'바뀜 — 생성 시 다시 만듦' 표시. `narrate.py --scene-speaker ID=SPEAKER`, 캐시 키가 장면 화자 기준이라 바뀐 장면만 재생성.

## 3. 진행률 팝업 (2026-11-04)

- 작업 팝업에 진행 막대·%·경과·남은 시간(10% 이후). 작업 로그를 해석해 계산:
  - 나레이션: 장면별 `made/skip` 줄 (Fish 는 5–85% 음성 받기 → 85–100% 변환)
  - 렌더: HyperFrames `@hf-progress` JSON → 인코딩/캡처 프레임 수
  - 규칙 검사: 단계별 고정 구간(samples/craft/overlap/analyze) — 막대가 뒤로 가지 않게
  - Claude 장면 제작: 새로 쓴 `compositions/*.html` 수, 생성 이미지 수
- 반쯤 쓰인 줄("159/23")을 읽어 424% 가 되던 문제 → 완결된 줄만 해석, 실행 중 최대 99%.
- `claude -p` 가 stdin 을 기다리던 경고 → `stdin=DEVNULL`.

## 4. 영상 스타일(스킬) 선택 (2026-11-04)

- skillry.dev 에서 받은 스킬 3개를 분석해 **영상 형태 3분류**로 정리:
  - 강의 동영상: `edu-video` (기본, HyperFrames, 나레이션 동기화)
  - 스토리 애니메이션: `paper-cutout` (종이 콜라주, 대본 내용으로 장면 구성)
  - 홍보·짧은 클립: `plush-crew`(제품 캐릭터 고정 안무), `ink-crumble`(17슬롯 문구 템플릿) — 대본 이야기를 그릴 수 없어 promo 로 분리
- 스타일 = `studio/styles/<id>.json` manifest (옵션·제작 지시·허용 명령·QA·렌더). 형식은 [`studio/styles/SCHEMA.md`](../studio/styles/SCHEMA.md).
- **스타일 추가**: 5단계 ①카드 "+ 스타일 추가" → 스킬 폴더 선택 → `video-skills/`(git 제외)에 복사 → 기본 manifest → "Claude로 옵션 분석"이 SKILL.md 를 읽어 옵션·구성표 작성(실패 시 백업 복원).
- 스킬 스크립트가 읽는 API 키(FAL·ElevenLabs)는 Studio 작업에서 환경변수를 지우고 실행.
- `render_style.py`: 나레이션 + 음악(볼륨 0.13)을 섞어 스킬 렌더에 붙이고 버전 등록.

## 5. 장면 구성표 (2026-11-04)

- 모호했던 "프롬프트 복사"·장면별 피드백 칸 대신, **고른 스타일의 기본 화면 구성을 장면마다 미리 채운 표**를 보여 주고 사용자가 고친다.
- manifest `plan.columns` 의 기본값: `scene.<필드>`, `opt.<옵션>`, 위치별 순서(`first/last/cycle`), 다른 열에서 유도(`from/map`).
- 사용자가 고친 칸은 ★ 로 Claude 에게 전달, "바뀐 행만 반영"은 마지막 제작 이후 달라진 행만 다시 만든다.
- "Claude에게 보낼 제작 지시 보기"로 실제 프롬프트 확인·복사.

## 6. 참고 스타일 메모 (2026-11-04)

- 5단계 ②에 참고 링크 + 스크린샷 → "스타일 메모 만들기" → `lectures/<p>/style-ref/brief.md` (색 hex·형태·인물·배치·모션, 마지막 줄 `IMAGE_STYLE:`). 모든 스타일의 제작 지시에 자동 포함.
- ted.com 등은 JS 로 그려져 링크만으로는 내용을 못 읽음 → 첫 메모가 "흔한 관례"로 채워짐 → **근거 없으면 "근거 부족"으로 쓰도록 규칙 추가. 스크린샷 2~3장 필수.**
- TED 영상은 CC BY-NC-ND: 프레임·캐릭터는 쓰지 않고 스타일 특징만 메모. 스크린샷은 git 제외.

## 7. 로컬 캐릭터·이미지 생성 (2026-11-04)

- 종이 콜라주 스토리가 대본과 무관한 기본 소품(사람·문·꽃)만 재사용하던 문제: Studio 지시가 이미지 생성을 막고 주인공을 그리라는 지시가 없었음.
- `.env` 에 이미지 API 키 없음 → **로컬 FLUX(무료)** 로 결정.
- `tools/sticker_local.py`: 종이 질감 프롬프트 → FLUX.1-schnell 4-bit → rembg 배경 제거 → 피사체만 잘라 투명 PNG. 장당 약 30~40초. 배치(`--batch`)·캐시(`<out>.json`), `--plain --width --height` 로 장면 전체 그림도 생성.
- **일관성 실험 결과**: img2img(참조 이미지)는 strength 0.3 에서도 **포즈가 고정**됨 → 규칙: *같은 외형 문장 + 같은 seed, 동작이 바뀌면 참조 없이 생성*, 참조는 표정 변화에만.
- 남는 한계: 얼굴 비율이 조금씩 다르고 맨발 등 작은 결함 → Claude 가 PNG 를 보고 어긋난 것만 다시 그림.
- paper-cutout 옵션: 캐릭터·이미지(로컬/SVG/내장 소품), 등장인물, 구성표 "인물·동작" 열, 5단계 "캐릭터·이미지" 갤러리.
- `tools/cutout.py`: 그림에서 인물만 떼어 같은 크기·위치로 저장 (패럴랙스 전경 층).

## 8. 프로젝트 이름·삭제 (2026-11-04)

- 왼쪽 목록 "강의" → **"프로젝트"** (영상 형태가 강의·스토리·홍보로 넓어짐). 내부 폴더명 `lectures/`·API 경로는 호환 위해 유지.
- 프로젝트 ✕ → 확인 → **macOS 휴지통으로 이동**(되살리기 가능, 같은 이름이면 날짜 붙임). 작업 중인 프로젝트는 삭제 불가.

## 9. AI 일러스트 모션 (Higgsfield) (2026-11-06)

- 새 스타일 `ai-motion` (스토리 애니메이션, engine `edu-video` + 자체 prompt): 원문·대본에 맞는 장면 일러스트 → HyperFrames 모션그래픽, 나레이션 동기화.
- 그림 만들기: **Higgsfield**(claude.ai 커넥터 MCP, 유료) / 로컬 FLUX(무료) / 없음.
  - Higgsfield: 잔액 확인 → 주인공이 잘 보이는 1장 먼저 → 나머지는 첫 장 job_id 를 참조 이미지로 넣어 인물 유지 → `jobs_wait` → curl 로 `assets/images/` 저장 → `credits.json` 기록. 잔액 부족분은 로컬 FLUX 로.
  - 모델: `nano_banana`(기본, 참조 이미지 지원) / `seedream_v4_5`.
- 모션(무료, 코드): 밀기·당기기·패닝·패럴랙스(인물 분리 두 겹)·드러내기. 구성표에서 장면별 "그림 내용"·"모션" 지정.
- 영상 클립(이미지→영상)은 핵심 장면 1개 옵션, 기본 꺼짐.
- **유료 안전장치**: manifest `paid`(확인 창 문구) + `mcp_tools`(조건 맞을 때만 `--allowedTools` 에 추가). 확인 없이 제작 요청하면 서버가 거절(`paid_ok`).
- 2026-11-06 기준 비용(get_cost 확인): 이미지 1크레딧/장, 5초 영상 35크레딧. 잔액 10크레딧(무료 플랜) → 영상 클립 불가.
- 검증: 옵션·제작 지시 치환, 유료 도구 조건부 허용, 헤드리스 `claude -p` 에서 Higgsfield 호출 가능(balance). **실제 이미지 생성 제작은 미실행.**

## 10. 내 목소리 화자 (Fish Audio · Qwen) (2026-11-06)

- 4단계 "내 목소리 화자" 카드: 녹음(15~60초) 업로드 → 본인 동의 체크 →
  - **Fish Audio 화자**: `tools/fish_audio.py clone` — 녹음 정리(ffmpeg) → 범위를 좁힌 `claude -p` 가 `get_upload_url` → curl PUT → `create_voice_clone`(비공개). 본인 확인이 필요하면 읽을 문장을 화면에 표시 → `verify`. 결과 `~/.edu-video/voices/fish.json`.
  - **로컬 Qwen 프로필**: `voice_clone.py prep` + `enroll` (무료, 문장 입력 시 정확도 향상).
- 나레이션 백엔드 `fish` 추가: `fish_audio.py narrate` 가 바뀐 장면만 골라 `text_to_speech`(s2.1-pro) → `build/audio/fish/<id>-<hash>.mp3` → `narrate.py --backend fish` 가 변환·타이밍·manifest (기존 캐시·`--force` 그대로).
  - 잔액 먼저 확인, 부족하면 생성하지 않고 멈춤. 1회 한도 500바이트(한글 약 160자)/장면.
- 비용: 텍스트 1바이트 ≈ 1크레딧(한글 1자 ≈ 3). 잔액 8,000크레딧(무료 플랜). 업로드 원본은 Fish 서버에서 7일 뒤 자동 삭제.
- 검증: 받아 둔 mp3 → 변환·manifest 정상(16.5초), 빠진 장면 → Claude 경로·크레딧 부족 오류 처리, 무료 호출(잔액·업로드 링크·dry_run 견적). **실제 복제·합성은 미실행.**

## 11. 교훈·문제 해결

| 상황 | 원인 / 해결 |
|---|---|
| 나레이션을 고쳐 다시 렌더했더니 장 끝 몇 초 동안 다음 장 표지가 먼저 뜸 (LLM 에이전트 v005, 2026-12-18) | `scene_prep.py`가 장 표지 칸을 옛 시각 그대로 이어 썼다 → `retime_chapters`가 옛 루트에서 같은 시각에 시작하던 장면을 찾아 새 시각으로 옮긴다. 자동 검사로는 안 잡히니 장 경계 앞뒤 프레임을 본다 |
| 장면 하나만 열면 정상인데 합본에서만 글자가 겹침 (LLM 에이전트 s21 '부상' 행, 2026-12-17) | s17이 `K.tl.to('[data-target="inj"]', …)`로 범위 없이 움직여, 같은 이름을 쓰는 s21 행의 폭·위치까지 바꿈. `K.enter` 등 키트 함수는 자기 무대 안만 찾지만 `K.tl.*`에 문자열을 직접 주면 문서 전체에서 찾는다. `scene_check.mjs`는 장면을 따로 열어 못 잡음 → `#s17-stage [data-target=…]`로 범위 지정. 합본 스냅샷(`hyperframes snapshot`)으로 확인. 이제 장면 점검이 '다른 장면 간섭' 오류로 잡는다 |
| 쇼츠 연기 자동 입력이 '선택 막대'를 막대그래프로 봄 (2026-12-17) | 낱말만 찾았다 → '막대가 자라·평평'처럼 움직임까지 맞을 때만 고르고, '짚으면·도장'처럼 사람이 하는 동작을 먼저 본다 |
| 제작 도중 도구를 Claude → Codex 로 바꾸기 (2026-12-17) | 멈춘 뒤 '바뀐 행만 반영'을 다른 도구로 누르면 끝난 묶음은 남고 나머지 장면과 전체 점검이 이어진다. 묶음의 첫 장면 파일이 나오기 전에 멈추면 버리는 장면이 없다 |
| 쇼츠 '전체 제작'을 다시 해도 구도가 그대로 (2026-12-16) | 옛 장면을 작업 폴더 `scenes-old/` 에 두니 제작 모델이 `cp` 로 되가져와 고쳤다 → 강의 `build/scenes-old/<시각>/` 으로 옮겨 보관 |
| 쇼츠 점검은 통과인데 슬라이드처럼 보임 (2026-12-16 1차) | 점검이 '1.5초 멈춤'만 봤다 → 장면마다 바뀌는 면적 4.5% 이상·거의 멈춘 때 28% 이하·인물 얼굴 30% 이상을 재고, KIT.md 에 '움직임 세 겹'과 움직임 많은 견본 추가 |
| 쇼츠 점검은 통과인데 그림이 글자를 가림 (2026-12-17) | 점검이 글자끼리·얼굴 위 글자만 봤다 → 글자 상자 안 점마다 `elementsFromPoint` 로 나중에 그린 도형을 찾아 20% 넘게 1초 이상 덮으면 '글자 가림' 오류 |
| 쇼츠 '글자 가림'을 자동으로 고치니 가로축 이름이 세로축 위로 감 (2026-12-17) | 안내가 '글자나 그림을 옮긴다'였다 → 이름표는 제자리, 덮는 그림을 옮기라고 점검 문구와 KIT.md 를 바꿈 |
| 심플 쇼츠 근거에 엉뚱한 단락이 앞에 옴 (2026-12-17) | '자주·하면' 같은 풀이말이 드물어서 점수가 높았고 '예방 정비'와 '예방정비'를 다르게 봤다 → 풀이말 제외, 띄어쓰기 무시, 긴 단락 감점, 가장 관련 높은 강의의 절별 핵심 문장 추가 |
| 쇼츠 점검 캡처에서 사람·막대가 사라짐, 렌더는 정상 (2026-12-16) | 필터가 겹친 SVG 를 Chrome 이 일부만 다시 칠함 → 캡처 전에 루트를 숨겼다 보여 통째로 다시 칠하게 함 |
| 점검이 끝났는데 작업이 안 끝남 (2026-12-16 `shorts_check.mjs`) | 로컬 서버의 keep-alive 연결이 프로세스를 붙잡음 → 결과를 쓴 뒤 `process.exit` |
| 쇼츠 낱말 시각이 문장 안에서 고르게 퍼짐 (2026-12-16) | 인식 글자와 대본 글자의 일치 덩어리 끝만 기준점으로 씀 → 맞은 글자마다 기준점 |
| HyperFrames check 는 통과했는데 튀어나오는 SVG 카드가 왼쪽 위로 밀림 (2026-12-16) | `transformOrigin %` 도 `svgOrigin` 도 숨은 장면에서 어긋났다 → SVG 그림에는 GSAP transform 을 쓰지 않고 시간 함수가 `transform` 속성을 직접 쓰게 함(`kit.js` `track`). check 통과와 별개로 스냅샷을 눈으로 본다 |
| 얇은 선의 떨림 주기가 `ref_measure.py` 에서 '매 프레임 움직임'으로 나옴 (2026-12-16) | 화면을 작게 줄여 재기 때문 → 원본 해상도에서 선이 있는 40px 타일만 골라 잼(`stickman-shorts/source/boil.md`) |
| transformers 임포트 오류 | huggingface_hub 2.x → `<1.0` 고정 |
| 진행률 424% | 반쯤 쓰인 로그 줄 해석 → 완결된 줄만 |
| Chrome 확장으로 localhost 확인 불가 | 확장이 localhost 차단 → playwright-core 헤드리스로 확인 |
| 대본 visual 이 비유('카드가 상자 위에 얹힌다')뿐이라 장면이 빈 도형 쌓기로 나옴 (2026-12-15 연재7 s39) | 장면 제작은 visual 을 글자 그대로 그린다 → 대본 지시에 '주장이 보이는 구성(비교·대응·차이)으로 쓰기' 규칙 추가. visual 만 고칠 땐 대본 승인 지문만 다시 계산하면 나레이션 승인은 유지된다 |
| 강의 폴더 이름을 바꾸면 승인이 풀림 (2026-12-15 연재1~4 → `신뢰성공학 연재N`) | 폴더 이름 = slug. `lecture.json` `slug`·`meta.json` id/name·manifest 속 절대경로(`lectures/<이름>/`)를 새 이름으로 바꾸면, 승인 지문(`stage_artifact`)이 manifest **내용**으로 계산돼 나레이션·렌더·게시 승인이 풀린다 → 경로만 옛 이름으로 되돌린 상태의 지문이 저장값과 같을 때에만 새 지문으로 갱신. 로그는 기록이라 그대로. 실행 중 작업이 없을 때 바꿀 것 |
| 결과 분류 장면이 같은 흰 정육면체 네 개 (연재5) | 키트에 사물 그림이 없고 직접 `<polygon>` 금지라 빈 타일만 가능했음 → 키트 `CK.prop`·`propTile` + 점검 '빈 타일 반복' 오류 (rev.3.1) |
| '점검하고 고치기'에서 새 키트 함수가 없음 | 고치기는 `scene_prep` 을 건너뛰어 강의 `kit.js` 가 옛 판 → `sync_card_kit` 으로 고치기 전에 카드 키트 동기화 |
| Studio 재시작 직후 POST 가 501 | 같은 8765 포트에 오래 떠 있던 `python3 -m http.server`(IPv6 *:8765)가 재시작 틈에 받음 → Studio 가 뜬 뒤 다시 요청 |
| `K.pinOver` 이름표가 그림을 가림 (s03) | `getBBox` 는 도형 자신의 transform(`CK.lift`)을 빼고 잼 → `getScreenCTM` 으로 SVG 좌표 상자 계산 |
| 고치기 뒤에도 블록 조합 사물이 남음 (연재5 s02·s26·s29) | '빈 타일 반복'은 빈 타일만 셈 → 항목 낱말(`CK.PROP_WORDS`)과 블록 2개 이상 조립을 함께 보는 '직접 조립한 사물' 오류 추가 |
| s36 쌓은 층에 그림이 끼어 엉킴 (연재5 고치기 뒤) | '빈 타일 반복'이 겹쳐 쌓은 3D-B 층을 빈 타일로 잘못 셈 → 서로 겹치는 타일은 제외. `CK.lift` 는 문자열 첫 `<g>` 만 올리므로 여러 묶음을 한 번에 넘기면 안 됨 |
| 그림 위 이름표 높이를 한 줄로 맞추니 '이름표 거리' 주의 | 그림 높이가 제각각 → 그림마다 `K.pinOver` 로 윗끝 바로 위에 붙임 |
| 손으로 바꾼 썸네일 색이 '고치기' 뒤 원래대로 | 시안별 규칙(A 밝은 배경)이 짧은 피드백보다 강했음 → 피드백 우선·피드백 밖은 그대로 두라는 규칙 추가 |
| 장면 제작이 "남은 장면을 이어서 만드세요"로 멈췄는데 장면은 50개 다 있음 | 3D 비율 맞추기 단계에서 Codex 크레딧 소진(`out of credits`). 안내가 묶음 단계를 구분 못 함 → `stop_reason` 으로 원인 표시, 점검·3D·고치기 단계면 '점검하고 고치기'로 안내 |
| 기획 초안이 1초 만에 실패 (토큰 0) | Claude CLI 로그인 만료(`reached its time limit`) → `claude auth login`. 이제 로그에 "멈춘 이유" 줄로 표시 |
| 렌더에 3D 장면이 하나도 없음 (권장 30~50%) | 비율이 권장 문구뿐이고 점검은 집계만 → 블록 강의 전체 제작 끝에 '3D 비율 맞추기' 단계, 묶음마다 배분을 지시문에 |
| 뜻 없는 막대가 나왔다 사라짐 | 모델이 잇는 대상 없는 선을 좌표로 그림 → 점검 '떠 있는 선' 오류(곧은 막대 · 양 끝 · 보이는 동안 내내 — 느슨한 첫 규칙은 화살표·가지선 오탐) |
| '이미 있는 프로젝트입니다' — 카드에 없는 이름인데 | 폴더 이름(프로젝트 이름)이 겹친 것. 카드엔 제목만 보여 알 수 없었음 → 제목만 받고 폴더 이름은 자동(`-2` 붙임) |
| `git push` 가 멈춤 | 샌드박스에서 macOS 키체인 자격증명 조회가 막힘 → 샌드박스 밖에서 실행 |
| 참고 링크만으로 엉뚱한 메모 | JS 렌더 페이지는 내용 없음 → 스크린샷 필수, 근거 없으면 "근거 부족" |
| 블랙 v.3.1 주황 점이 왼쪽 위만 배회 | 버전 이름만 올리고 그린의 대상 추적 규칙을 블랙에 옮기지 않음 + 모델이 짐작한 고정 좌표 `"(x, y)"`가 NaN → 공통 `dot-track.js`로 CUES 대상 DOM을 직접 추적, 카드 버전을 올릴 때 규칙 diff를 두 카드에 함께 적용 |
| 6분 강의 장면 제작이 5시간 한도에 걸림 | 48장면을 `claude -p` 한 세션으로 제작 → 대화가 쌓여 뒤쪽 턴이 비쌈. 8장면 묶음 + `BUILD_KIT.md` + 구현은 sonnet ([TOKEN_SAVING.md](TOKEN_SAVING.md)) |
| 묶음 제작이 멈췄는데 남은 장면이 0개로 보임 | 이전 제작 기록이 남아 있었음 → 전체 다시 제작의 첫 묶음에서 기록을 비움 |
| img2img 로 포즈가 안 바뀜 | 참조는 포즈를 고정 → 동작 변화는 참조 없이 같은 seed |
| 스킬 예시 소품만 재사용 | 지시에 "주인공을 대본에서 정해 그린다"가 없었음 → 캐스팅 절차 추가 |
| 유료 MCP 오남용 우려 | 조건부 `--allowedTools` + 확인 창 + 서버 `paid_ok` 검사 + 잔액 선확인 |
| 렌더 검사가 "빈 화면·멈춤 없음"으로 통과하는데 실제론 문제 있음 (2026-11-12) | ffmpeg 8+ 에서 `-vsync` 삭제 → 프레임 0개 읽고 **가짜 통과**. `-fps_mode` 로 교체, 프레임 읽기 실패 시 오류로 멈춤 (19장) |
| 다시 듣기 검사가 `open() got an unexpected keyword argument 'metadata_errors'` (2026-11-12) | faster-whisper 1.2.1 과 PyAV 19 비호환 → `pip install "av<16"` |
| 측정 미리보기(contact·cuts.jpg)가 안 생김 (2026-11-12) | 글꼴 경로가 리눅스 전용 + Homebrew ffmpeg 에 `drawtext` 없음 → 맥 글꼴 탐색, drawtext 없으면 시간 표시만 생략 |
| '대본 Claude로 초안 생성'이 바로 실패: `실행 파일을 찾을 수 없습니다: 'claude'` (2026-11-13) | `~/.local/bin` 이 PATH 에 없음 → 이 PC 설정 `claude_cmd` 를 절대 경로 `/Users/sielain/.local/bin/claude` 로. 로그인 만료 시 `claude auth login` (무인 작업은 `claude setup-token`) |
| Studio 를 띄운 Python 에 numpy 없음 → 측정·검사 도구 실패 (2026-11-12) | Studio 는 도구를 자기 Python(`sys.executable`)으로 실행 → 그 Python 에 `pip install numpy` |
| 헤드리스 브라우저 검사 스크립트에서 페이지 함수(`openLecture`)가 `not defined` (2026-11-15) | patchright 의 `page.evaluate` 는 격리된 컨텍스트라 페이지 전역 함수가 안 보임 → 화면 요소를 직접 클릭해 이동 |
| 오프라인 환경에서 `npx hyperframes`가 npm 레지스트리 조회에 실패 | 프로젝트가 지정한 HyperFrames 0.9.70을 로컬 캐시에서 연결하고 기존 Chrome 헤드리스 실행 파일로 검사 |
| 원본 HTML의 인용문과 아이콘 옆 설명이 강조 후보에서 빠짐 | 인용문과 직접 텍스트가 있는 컨테이너를 색인한다. 아이콘 옆 문구는 하나의 플렉스 항목 안에서 강조 범위를 감싼다. |
| 활성 장표만 표시하는 원본에서 캡처 대상 영역의 크기가 0 | 큐의 `nextSlide`로 원본 다음 버튼을 누르고 대상 장표가 열린 뒤 강조와 캡처를 적용한다. |
| 다운로드 중인 VoiceDesign 모델이 "준비됨"으로 잡혀 후보 만들기가 시작됨 | `hf download`가 `config.json`부터 받음 → `model.safetensors` 존재 + `.cache/**/*.incomplete` 없음일 때만 준비됨 |
| 이 PC 설정의 장면 묶음 크기가 0, 모델이 모두 '기본값'으로 보임 → 토큰 절감 꺼짐 (2026-11-30) | 칸이 비어 있는 상태에서 저장하면 묶음이 0으로 저장됨 → 빈 칸은 8로 저장, 옛 설정은 한 번 권장값으로 되돌림, '토큰 절감 권장값으로' 버튼 |
| 심플 그린 장면에서 라벨 앞이 잘리고, 같은 수치가 제목·그래프·자막에 세 번 보임 (2026-12-01) | 왼쪽 글자 열·위쪽 제목이 자막과 겹치고 그림을 줄임, 카메라 pan·zoom 끝 상태를 검사하지 않음 → v.2: 그림 한 판 + 자막, 수치는 그래프 라벨 한 곳, 끝 상태 DOM 검사 |
| 토큰 절감 설정(25장면 묶음·그림 첫 묶음만)과 카드 v.2 를 한꺼번에 바꿔 렌더 정밀도가 떨어짐 (2026-12-02) | 원인을 하나로 가를 수 없음 → 품질 우선 기본값(v007 조건)으로 되돌리고, 절감 설정은 한 번에 하나씩 바꿔 렌더로 비교 |
| Codex 묶음 제작이 일괄 제작보다 토큰·시간이 더 듦 (75장면 698,979토큰·46분, 2026-12-01) | 묶음마다 새 세션 고정 약 29k(견본 그림 5장 첨부 포함) × 10묶음 → Codex 묶음 크기 25 를 따로 두고, 그림은 첫 묶음만 |
| 게시 기록 직후 영상이 '원문 변경'으로 표시됨 (2026-11-30) | 게시 기록이 출처 Raw의 `wiki-updated` 속성을 고쳐 파일 sha1이 바뀜 → frontmatter를 뺀 본문 sha1로 비교 |
| 심플 블랙 v.2 로 만든 장면이 그린 v.3 보다 단조롭고 전동차가 회색 작은 아이콘 (2026-12-03) | ① 견본 그림이 규칙과 어긋남(자동차 선화·자막·라벨 겹침·잘림·glow) → 모델이 견본을 따라감 ② 키트가 차량에 `filter:grayscale(1)` ③ 어두운 차체·판이 검정 바탕과 1.1~1.2 : 1 → v.3 에서 견본 3장을 규칙대로 새로 그리고, 밝은 차체 SVG·필터 금지·최소 폭, 판 테두리 |
| 올린 원문 파일과 같은 이름의 볼트 노트를 못 찾음 (2026-12-01) | macOS 업로드 파일 이름은 NFD(풀어 쓴 한글), 볼트 파일 이름은 NFC → 겉보기 같아도 문자열이 다름. 양쪽을 NFC 로 맞춰 비교 |
| 참고 썸네일을 넣고 다시 만들었는데 비슷한 검은 화면 시안만 나옴 (2026-12-01) | Codex 는 이미지 파일을 '읽어도' 그림을 보지 못함(로그에서 base64 로 뽑아 보려다 실패) → `codex exec --image` 로 기본 디자인·참고 썸네일·프레임을 실제 첨부 |
| 생성이 HTML 을 안 써도 옛 HTML 을 다시 찍어 '새 시안'처럼 보일 수 있었음 (2026-12-01) | 캡처 전에 시안 HTML 수정 시각이 이번 실행 이후인지 검사, 아니면 작업 실패로 알리고 PNG 는 그대로 둠 |
| 1단계 '후보 불러오기'에서 "볼트 폴더(Wiki/ 가 있는 폴더)를 먼저 지정하세요" (2026-11-30) | 볼트 칸에 노트 파일 경로를 넣었기 때문(검사는 그 경로 바로 아래 `Wiki/`만 봄) → 상위로 올라가며 `Wiki/`가 있는 폴더를 찾고, 저장 때 볼트 폴더로 고친 뒤 노트 폴더는 'Raw 노트 기본 폴더'로 옮김 |
| 화자를 바꾸고 다시 생성했는데 기존 목소리로 나옴 | Studio 서버가 업데이트 전 코드로 실행 중이었음. index.html은 새 파일이라 새 화자가 보였지만 옛 서버가 새 값을 말없이 버림 → 코드가 바뀌면 상단에 재시작 안내, 알 수 없는 화자는 오류로 알림 |
| 내장 화자만으로는 굵은 목소리가 안 나옴 (말투 지시로 223→185Hz가 한계) | VoiceDesign으로 설명→후보(116Hz 등)를 만들고, 한 후보를 Base 복제 프로필로 굳혀 장면마다 같은 목소리 유지 |
| 같은 참고 영상을 Codex로 분석하면 스크린샷을 못 봄 (2026-12-09) | `make_brief` 가 그림을 `--image` 로 넘기지 않았고 WebFetch 도 Codex 에 없음 → 그림은 `analysis_images()` 로 두 도구에 같은 목록, 링크 정보는 Studio 가 미리 받아 파일로 |
| 스타일 메모가 측정 숫자를 못 봄 (2026-12-09) | 메모가 측정보다 먼저 끝남 → 측정·해석을 한 작업의 연속 단계로, 늦은 단계 명령은 실행 직전에 만듦 (`run_job` 함수형 cmd), 오래된 메모는 `brief_stale` 경고 |
| `curl localhost:8765`가 Studio가 아닌 404(`SimpleHTTP`)를 돌려줌 (2026-12-09) | 11월 30일부터 떠 있던 `python3 -m http.server 8765`가 IPv6 `*:8765`를 잡고 있고, Studio는 `127.0.0.1:8765`만 듣는다. `localhost`가 `::1`로 먼저 풀려 엉뚱한 서버로 간다 | 확인·자동화는 `127.0.0.1:8765`로 한다. 남은 http.server는 `lsof -nP -iTCP:8765 -sTCP:LISTEN`으로 찾아 끈다 |
| 렌더한 장면의 도형이 나레이션과 연결되지 않음 — 이름 없는 블록, 오른쪽 라벨 열, 뜻 없는 큐브 (2026-12-10) | 스타일 메모가 shape → 블록 배치를 정했고, '뜻 먼저'·'도형마다 이름표' 규칙과 글 중심·2D 배치가 없었다. 제작 도구는 규칙대로 블록부터 놓았다 | 스타일 메모 맨 앞에 장면 설계 순서(메시지 → 항목 → 방식 → 연결 점검)를 두고, 배치 기본값을 auto 로, 견본에 이름표 붙은 예를 넣는다. 검수는 '도형을 가리면/라벨을 가리면' 시험 |
| 점검 스크립트가 첫 장면에서 멈춤 — `Runtime.callFunctionOn timed out` (2026-12-10) | `page.evaluate(() => tl.seek(t))` 가 GSAP 타임라인 객체를 돌려줘 puppeteer가 거대한 순환 객체를 직렬화하다 멈췄다 | evaluate 안에서 값을 돌려주지 않는다(`() => { tl.seek(t); }`). 브라우저 호출 결과는 숫자·문자열·작은 객체만 |
| 예전 루트를 `film/` 안에 백업하자 `hyperframes check` 가 `multiple_root_compositions` 오류 (2026-12-10) | `data-composition-id` 가 있는 HTML이 film 안에 둘 | 백업은 film 밖(`style-…/lecture-old/`)에 둔다 |
| 확대 컷을 늘려도 이전 샘플과 차이가 안 느껴짐 | 프레임의 49%가 거의 정지(이전 53%). 컷 속도만 맞추고 움직이는 면적은 재지 않았음 | 그림 자체를 시간에 따라 다시 그리고(막대·곡선·바퀴) 카메라가 따라가게 함 → 정지 6%, 면적 5.34% |

### 남은 일

- Studio 에서 실제 제작 1회: 종이 콜라주(로컬 스티커), AI 일러스트 모션(Higgsfield, 최대 4장 권장), Fish 화자 복제·나레이션.
- 맥북: `video-skills/` 다시 가져오기, `image-env`·FLUX 설치, 이 PC 설정 입력(19장의 필요 환경 포함).
- ~~작업 브랜치 `claude/my-video-git-pull-49kwdy` → `main` 병합~~ — 2026-11-12~13 병합 완료(PR #3 + 병합 커밋).
- 자동 검사 배지가 붙은 6단계 화면 캡처 (새로 렌더한 뒤).

## 12. 모션 연출 규칙 (P0-1) (2026-11-12)

- 배경: 참고 영상 분석([CLAUDE.md](../CLAUDE.md), [조사](research/motion-graphics-prompts.md)) — 품질은 프롬프트 구체성(이징·카메라·타이밍)이 가르고, 기본 결과의 약점은 "카메라 정지 + 장면 연결 없음 = 슬라이드 넘기기".
- 기존 제작 지시(`prompt_visuals`)와 `style-guide.md` 에는 이징 몇 개만 있고 카메라·연결·읽기 시간 규칙이 없었음. 데모 템플릿은 장면마다 opacity 0 으로 완전히 사라져 전환에 빈 화면이 생김.
- `references/motion-rules.md` (모든 스타일 공통): 이징 곡선표(용도·길이), 카메라(장면당 1개·전체 4종 이상·`#<id>-cam`·overscan 10%), 장면 연결(관통 요소·매치 컷·빈 프레임 금지·리듬), 글자 유지(한국어 글자 수÷5+1.5초 시작값, 자막 1.8초·타이틀 4초), 이미지 에셋(불규칙 가장자리·overscan), 체크리스트.
- `app.py` `motion_hint()` 를 edu-video 엔진(`prompt_visuals`)과 스킬 엔진(`prompt_style`) 제작 지시에 추가. 스킬 엔진은 "SKILL.md 가 고정한 안무 우선" 단서, 작업 폴더에서 실행되므로 규칙 파일은 절대 경로 + `--add-dir` 로 읽기 허용.
- `style-guide.md` 모션 규칙·`SKILL.md` 4장에서 motion-rules 참조, 장면 끝 페이드는 다음 장면과 겹치게. `ai-motion` 은 overscan·관통 요소 전환으로 수정.
- 검증: 4개 스타일(edu-video·ai-motion·paper-cutout·plush-crew)의 제작 지시에 규칙이 1번씩 들어가는 것 확인. **실제 `claude -p` 제작·렌더는 미실행** — 렌더 결과 수치 확인은 P0-2(렌더 후 자동 검사)에서.

## 13. 렌더 후 자동 검사 (P0-2) (2026-11-12)

- `tools/qa_render.py <영상> [--lecture 폴더] [--normalize]` → `<영상>.qa.json`. 검사마다 통과/확인/문제와 수치.
  - **빈 화면**: 10fps·192×108 회색 프레임의 경계 에너지(평균 |dx|+|dy|) < 0.6 이고 픽셀 분산 < 12. 0.3초 이상 확인, 1초 이상 문제, 0초 프레임이 비면 확인(썸네일). 검은 화면은 평균 밝기 < 10 으로 구분.
  - **멈춤**: 연속 프레임 평균 차이 < 0.15 가 4초 이상.
  - **음량**: loudnorm 측정, 목표 −14±1 LUFS·피크 ≤ −1 dBTP. `--normalize` 는 2패스 loudnorm 으로 오디오만 다시 인코딩(영상 복사).
  - **읽기 시간**: scenes.json `on_screen` 글자 수 vs 나레이션 manifest 장면 길이, 글자 수÷5+1.5초 (장면 단위 근사).
  - **소요시간**: `build/logs/<시작시각>-<작업>.log` 의 시작~수정 시각으로 작업별 최근 소요시간.
  - 초당 움직임 양(`motion_per_second`)도 저장 — P1-1 레퍼런스 측정에서 재사용.
- `render_version.py` 의 `render`·`add`(스킬 스타일 렌더도 `render_style.py` → `add` 경유) 가 새 버전마다 −14 LUFS 정규화 → 검사 → `renders/<파일>.qa.json` + manifest `qa` 요약. `--no-loudnorm`·`--no-qa` 로 끔. numpy 가 없으면 렌더는 남기고 검사만 건너뜀.
- Studio 6단계: 최신 버전 아래 검사 결과 상자(문제·확인이면 펼쳐서 "승인 전에 확인"), 버전 표에 검사 배지(통과 초록 / 확인 주황 / 문제 빨강).
- 보정: 처음 분산 기준 6 은 어두운 방사형 그라데이션 배경(분산 6.15)을 놓침 → 12 로. 경계 에너지는 글자 있는 화면 5.4 vs 빈 배경 0.2 로 확실히 갈림.
- 검증:
  - 합성 영상(빈 그라데이션 0.5초·검은 화면 1.2초·멈춤 4.8초·큰 음량)에서 4가지 모두 검출, 정상 영상은 통과. −22.7 → −14.0 LUFS 정규화 후 영상 스트림 그대로.
  - **실제 렌더(sample-30s, HyperFrames 0.9.7, 무음 대신 사인파 자리표시 음성)**: 장면 경계 4곳에서 0.3~0.4초 빈 화면 (6.5·12.6·20.0·29.4초) — 템플릿의 "장면 끝 opacity 0" 때문. 24.4~29.2초 4.8초 멈춤. 프레임을 직접 보고 모두 실제 문제임을 확인 → P0-1 규칙(겹치는 전환·관통 요소)의 필요성 확인.

## 14. 레퍼런스 영상 측정 (P1-1) (2026-11-12)

4단계 워크플로의 "측정 먼저, 추정 금지"를 도구로. 같은 코드로 결과물도 재서 대조한다.

- `tools/ref_measure.py measure <영상> [--range 0:30-1:30]` → `<영상>.measure/` 에 `spec.json`(수치), `spec.md`(레퍼런스 스펙 시트), `contact.jpg`(약 24칸 컨택트 시트), `cuts.jpg`(앞쪽 전환 8개의 직전·직후 프레임).
- `tools/ref_measure.py compare <레퍼런스> <결과>` → `compare.md/json`: 항목별 레퍼런스·결과·차이·판정(±20%, 절대값), 시간 10등분 움직임 양, 팔레트 거리(RGB 40 이하 통과).
- 측정 (원본 fps, 96×54):
  - **전환**: 컷·플래시·페이드는 RGB 프레임 차이 급증(≥6 이고 주변 중앙값의 4배), 디졸브·와이프는 0.25초 간격 누적 차이(주변의 2.2배 이상 + 4). 방식은 컷 / 점진(추정) / 검은 페이드 / 플래시. 쪼개진 전환은 합침.
  - **실효 fps**: 움직이는 동안 그림이 몇 프레임씩 유지되는지(홀드 패턴). 노이즈 바닥(하위 20% 차이의 2배)보다 큰 변화만 새 그림으로 셈.
  - **움직임 양**: 초당 평균 프레임 차이(절대값), 샷별, 마지막 2초.
  - **그레인·보일링**: 480×270 에서 매 프레임 2단계 넘게 바뀌는 픽셀 비율(3구간 중앙값). 0.1 초과면 살아 있는 그레인.
  - **색**: 1fps·64×36 k-means 8색 팔레트(HEX·비율), 평균 채도·명도, 흰색·어두운 비율.
  - 재지 않음: 사운드(BPM — P2-1), 카메라 방향·이징·질감 → spec.md 에 "눈으로 채울 항목(추정)"으로 남김.
- qa_render.py 의 `grey_frames()` 를 크기·컬러·원본 fps 를 받도록 넓혀 공유.
- 보정 과정 (합성 정답 영상: 24fps 2프레임 유지 = 실효 12fps, 3.0초 컷 · 6.0초 0.5초 디졸브 · 9.0초 검은 페이드, 그레인, 리소그래프 팔레트):
  1. 회색 차이만 보면 밝기가 같은 두 장면 사이 컷을 놓침 → RGB 차이로.
  2. 디졸브는 프레임당 변화가 작아 놓침 → 0.25초 누적 차이 + 별도 기준(2.2배·+4).
  3. 그레인이 있으면 매 프레임이 "변화"로 잡혀 홀드 패턴 실패 → 노이즈 바닥 기반 임계값.
  4. 어두운 배경의 검은 페이드가 점진+페이드 둘로 쪼개짐 → 가까운 전환 합치기(페이드·플래시 우선).
  5. 96×54 에선 그레인이 평균에 묻혀 작은 도형 움직임과 구분 불가 → 480×270 픽셀 비율(그레인 0.345 vs 없음 ≤0.012).
- 검증: 정답 영상에서 전환 3개(시각·방식)·실효 12fps·그레인·팔레트(`#F1EEE5` `#E3EFEB` `#047E84` …) 모두 맞음. 일부러 다르게 만든 결과물(30fps 매 프레임·어두운 고채도·그레인 없음)과 대조 시 fps·움직임·그레인·색 차이를 모두 ❌, 같은 전환 구조는 ✅. 같은 영상끼리 대조는 0개 초과. 실제 렌더(sample-30s): 장면 경계 4곳 + 장면 안 전환 1곳, cuts.jpg 에서 빈 화면 확인(P0-2 결과와 일치).
- 한계: 점진 전환의 종류(디졸브/와이프/줌)는 구분하지 않음(추정 표시), YouTube 링크는 직접 못 읽음(파일을 받아서), 5분 원본 fps 분석은 수십 초~1분.

## 15. 효과 사양표·스토리보드 승인 (P1-2) (2026-11-12)

4단계 워크플로의 "분석 → 계획(멈추고 승인) → 생성 → 검수"를 Studio 5·6단계에 연결.

- **참고 영상 측정** (5단계 ② 참고 스타일): 영상 파일(mp4·mov·webm·mkv, 200MB) 업로드 → `style-ref/reference.<ext>` (프로젝트당 1개, 새로 올리면 교체), 구간 입력 → '측정하기' = `ref_measure.py measure` → `style-ref/measure/`. 컨택트·전환 시트와 spec.md 를 화면에 표시. 영상·캡처는 git 제외(`.gitignore`), 수치(spec.json/md)만 커밋.
- **효과 사양표**: 스타일 메모 지시(`prompt_brief`)가 측정값을 1순위 근거로 읽고 `## 효과 사양표`(효과 | 근거(측정값·프레임) | 구현 | 파라미터 초기값), `## 이 영상다움 — 우선순위`, `## 합격 조건(±20%)` 을 쓰게 함. 측정 없으면 스크린샷 근거 + 전부 "(추정)". 제작 지시(`ref_hint`)는 사양표가 있으면 파라미터를 코드 한곳 상수(`const FX = {...}`)로 모으라고 지시.
- **구성표 열**: edu-video 에 '카메라'(밀기·당기기·패닝·틸트·핵심 줌·시차·초점 이동)·'다음 장면으로 전환'(매치 컷·와이프·마스크 리빌·줌 스루·밀어내기) 추가, 장면마다 다르게 순환하는 기본값. ai-motion 에 전환 열.
- **스토리보드 승인** (5단계 ③): '스토리보드 만들기' = 제작 지시 전체를 주되 `storyboard.md` 하나만 쓰고 멈추는 `claude -p`(Read·Write·Edit·Glob·Grep 만 허용 — 명령·유료 도구 불가). 형식: 관통 요소·전환 문법, 장면표(시간·화면·카메라·등장 타이밍·전환·에셋), 효과 파라미터, 에셋 계획·예상 크레딧, 합격 조건, 확신 낮은 부분. '승인' 하면 제작 지시에 "승인된 스토리보드를 그대로 따른다" 추가. 대본·나레이션 등 앞 단계, 스타일·구성표 저장, 스타일 메모 재작성 때 승인 자동 해제(`unapprove_storyboard`). 유료 스타일은 화면에서 권장 표시.
- **렌더 시 레퍼런스 대조**: `render_version.py` finalize 가 `style-ref/measure/spec.json` 이 있으면 같은 측정 코드로 렌더를 재서 `renders/<파일>.compare.md/json` + manifest `ref_compare`(어긋난 항목 수·이름·시간대 구간·팔레트). 6단계 검사 상자 아래 한 줄로 표시.
- 검증 (임시 프로젝트, 합성 레퍼런스 영상):
  - API 로 업로드 → 구간 저장 → 측정 작업 → spec/시트 생성, git 제외 규칙 확인.
  - **실제 `claude -p` 스타일 메모 (60초)**: 측정값을 인용한 효과 사양표 10줄(`ANIM_FPS=12`, `DISSOLVE_F=12`, `GRAIN_OPACITY=0.04` …), 측정과 눈 판단이 다른 곳(8.8초 전환이 완전한 검정이 아님)을 따로 적고 합격 조건을 ±20% 범위로 씀.
  - **실제 `claude -p` 스토리보드 (약 5분)**: 관통 요소("앰버 점 + 진도선"), 전환 3가족, 빈 프레임 방지(루트 전환 레이어), 장면표·파라미터·합격 조건. 만든 파일은 storyboard.md 하나.
  - 승인 → 제작 지시에 포함 확인, 구성표 저장 → 승인 해제 확인, 렌더 등록 → 대조 17항목 ❌(일부러 다른 영상) 기록·표시.
  - Studio 화면 4곳 스크린샷 확인.
- 남은 것: 승인된 스토리보드로 실제 장면 제작(`build_visuals`)까지 돌려 대조 결과가 좋아지는지는 미검증.

## 16. 음악 비트 동기화 (P2-1) (2026-11-12)

- `tools/beats.py` (numpy + ffmpeg 만 — librosa·scipy 불필요):
  - `analyze <음원>` → beats.json: BPM, 모든 박, 마디 첫 박(4/4 가정, 저음 타격이 가장 센 위상), 악센트(보통 박의 1.3배 이상 센 타격).
    방법: 로그 스펙트럼 플럭스 + 200Hz 이하 저음 플럭스 → 자기상관으로 템포 → **T·2T·T÷2 후보를 각각 추적해 '박 위 세기 − 반박 세기'가 가장 큰 것** → 동적 계획법 박 추적(Ellis 2007) → 박 시각 직선 맞춤으로 BPM 정밀화. `--bpm-hint` 로 옥타브 고정.
  - `check <beats.json> <영상>` → 전환(ref_measure 와 같은 검출기)마다 가장 가까운 박과의 차이(ms), 박 위 비율(±max(1프레임, 50ms)), 80% 이상이면 통과.
  - `snap <beats.json> 시각…` → 가장 가까운 박·마디 (±0.3초 안이면 옮길 값).
- Studio 5단계 ② '음악·비트': 프로젝트당 음원 1개(`assets/music/`, git 제외 — 분석 결과 beats.json·music.json 만 커밋), 올리면 자동 분석, BPM 힌트로 재분석.
- 제작 지시 `beat_hint()`: BPM·박 공식·강박·악센트 목록 +
  - 나레이션 있는 스타일: **장면 경계는 그대로**, 장면 안 등장·강조·카메라 히트·전환 시작만 ±0.3초 안의 박으로 (원칙 1 유지).
  - 나레이션 없는 스타일(promo): 영상 길이 = 음원, 모든 컷·글자 등장을 박에, 큰 전환은 강박·악센트에.
  - edu 엔진은 루트 index.html 에 `<audio id="music" … data-volume="0.12">`, 스킬 엔진은 6단계 렌더가 붙임(스타일 음원 옵션이 비면 프로젝트 음원 사용).
- 렌더 시: beats.json 이 있으면 `render_version.py` 가 `beats.check` → `renders/<파일>.beats.json` + manifest `beat_sync`. 6단계에 한 줄(나레이션 영상은 참고값, 나레이션 없는 스타일은 미달 시 경고색).
- 검증 (합성 음악 90·100·128·150 BPM, 첫 박 0.37초, 강박 킥·2·4박 클랩·8분 하이햇·베이스):
  1. 처음: 90·100 → 두 배, 150 → 절반(옥타브 오류), 모든 박 33ms 이르게 → 후보별 박/반박 대비 선택 + 분석 창 중심 보정.
  2. 결과: 네 템포 모두 정답(90.02·100.03·128.02·150.02), 박 재현율 1.00·정밀도 0.98~0.99, 중앙 오차 9~12ms(30fps 한 프레임 33ms 안), 강박 재현율 1.00. 단 90·100 은 정답과 두 배 후보 점수 차가 작음 → 실제 음악에선 BPM 힌트가 필요할 수 있음.
  3. 악센트가 모든 박으로 잡히던 문제 → 보통 박 대비 1.3배 기준으로 좁힘(실제 강박 위만 남음).
  4. `check`: 박에 맞춘 컷 영상 8/8 통과(중앙 8ms), 150ms 어긋난 영상 0/8. (테스트 영상 생성기의 프레임 반올림 누적 오차를 먼저 고침.)
  5. Studio API 로 업로드 → 분석 → 두 엔진 제작 지시 → 렌더 등록 → beat_sync 표시, 화면 스크린샷 확인.
- **P0-2 음량 정규화 버그 수정**: 타격이 센 음악(−23.7 LUFS, 피크 −1.5)은 loudnorm 선형 모드로 올릴 수 없고 동적 모드는 −16.5 에서 멈춤(피크 +0.1). → 목표까지 증폭 + 4배 샘플레이트에서 −2.5 dBFS 리미터 + 재측정 후 남은 차이 보정(최대 3회). 네 영상 모두 −14±1 LUFS·피크 ≤ −1 dBTP.
- 한계: 실제 음원(변박·스윙·앰비언트)으로는 미검증, 박자는 4/4 가정, 곡의 구간(인트로·후렴) 구분 없음.

## 17. 나레이션 다시 듣기 검사 (P2-2) (2026-11-12)

- `tools/stt_check.py <강의> [--engine auto|faster-whisper|hyperframes|file] [--model small]` → `build/audio/stt.json`.
  - 장면 음성을 음성 인식으로 되읽어 대본과 대조: **일치율 = 1 − 글자 오류율**(공백·문장부호 제거, 아라비아 숫자는 한자어로 읽어 비교: 2026 → 이천이십육), 단어 단위 차이("대본 → 들림", 띄어쓰기만 다른 것은 무시).
  - 판정: 일치 ≥ 92% / 확인 ≥ 80% / 다름 < 80%. **핵심어**(화면 글자 단어, 숫자·영문이 든 단어, 두 장면 이상에 나오는 어간 = 이름·주제어)가 틀리면 일치율이 높아도 '확인' — 이름 한 글자 오독은 30자 중 1자라 일치율만으로는 통과해 버림.
  - 엔진: faster-whisper(설치돼 있으면) → `npx hyperframes transcribe`(whisper.cpp, 첫 실행에 런타임·모델 설치) 순. `file`은 다른 곳에서 만든 전사 가져오기·테스트용.
  - 캐시: 장면 음성 해시 + 엔진 + 모델 → 다시 생성한 장면만 다시 인식.
  - 실패 시 한 줄 안내 (예: `getaddrinfo ENOTFOUND huggingface.co — 모델을 내려받지 못했습니다(네트워크)…`).
- Studio 4단계: '다시 듣기 검사' 버튼, 장면 표에 '다시 듣기' 열(일치율 배지·차이·놓친 핵심어), 확인·다름 장면은 자동으로 '다시' 표시 → 기존 "'다시' 표시한 장면만 재생성"으로 그 장면만 다시 만들기. 인식기가 틀린 경우 '맞게 들림' = **그 음성(해시)에만** 유효, 다시 생성하면 다시 확인. 나레이션이 바뀌면 "다시 검사 필요".
- 이 PC 설정: 다시 듣기 Python(faster-whisper 가 설치된 것, 예: qwen-tts venv)·엔진·모델(small 기본).
- 검증:
  - 정규화·숫자 읽기·글자 오류율·단어 차이·핵심어 단위 테스트.
  - espeak-ng 한국어로 만든 장면 음성 5개 + 실제 오류 유형을 흉내 낸 전사(띄어쓰기 차이, 이름 '지우→지후', 문장 뒤 절반 누락): s01·s05 일치, **s02 일치율 97%인데 핵심어 '지우'로 확인**, s04 38% 다름, 캐시·허용 동작.
  - Studio API·화면: 검사 작업, 결과 표, '맞게 들림', 음성 변경 시 재검사 표시와 허용 해제.
  - **이 환경에서는 huggingface.co·OpenAI·Vosk 모델 서버가 막혀 실제 whisper 인식은 돌리지 못함** — 실패 안내 문구만 확인. 맥에서 `<qwen-tts venv>/bin/pip install faster-whisper` 후 첫 실행 때 모델(small 약 460MB)을 받는다.

## 18. 영상 제작 전역 스킬 motion-video (2026-11-12)

참고 영상 분석(CLAUDE.md)과 P0~P2 결과를 다른 프로젝트에서도 쓰도록 전역 스킬로.

- `skills/motion-video/` (원본) → `sh tools/install_global_skill.sh` 가 `~/.claude/skills/motion-video` 로 설치. `--link` 는 저장소 파일에 연결(수정 즉시 반영), `--package` 는 `dist/motion-video.skill`(claude.ai 업로드용).
  - `scripts/` 는 설치 때 `tools/` 에서 복사(`qa_render.py`·`ref_measure.py`·`beats.py`·`stt_check.py`) — 저장소엔 tools/ 하나만 둔다(gitignore).
- SKILL.md: 경로 고르기(코드 / 이미지+코드 / 영상 생성 모델), 한 번에 묻기, ① 측정 먼저(ref_measure, beats) ② 효과 사양표·장면표·관통 요소·에셋·합격 조건을 storyboard.md 에 쓰고 **승인 전 멈춤** ③ 제작(motion-rules, `const FX` 상수, 박 맞춤 규칙, 이미지+코드 규칙) ④ 같은 측정 코드로 검수(qa_render·compare·beats check·stt_check, 수정 1라운드) ⑤ 납품·스타일을 스킬로 저장 제안, 저작권·유료 안전. my-video 저장소 안이면 Studio·tools 를 쓰라고 안내.
- references: `motion-rules.md`(edu-video 와 같은 규칙), `prompts.md`(영상 속 프롬프트 패턴 10종을 구조로 요약 — 원문 저작권 때문에 그대로 옮기지 않음, 규칙형 스타일 6종 한 줄은 출처 표시 인용, 실제 소요시간·크레딧), `tools-and-sites.md`(엔진·에셋·사이트, 측정 지표 계산법과 임계값).
- 시험(헤드리스 `claude -p`, 저장소 밖 빈 폴더, 레퍼런스 영상 + "이 느낌으로 번아웃 회복 3단계 15초, 계획 먼저"): 스킬이 자동으로 불려 측정 → storyboard.md 작성 → 멈춤. 8개 항목 채점 스킬 있음 8/8, 없음 2/8 (`skills/motion-video/evals/`). 스킬 없음도 계획은 좋았고 차이는 측정 근거·FX 상수·카메라·합격 조건·글자 유지 점검.


## 19. 맥 환경 반영 · ffmpeg 9 호환 (2026-11-12)

클라우드 세션에서 만든 P0~P2(PR #2)를 맥미니로 가져와 실제 환경에서 돌려 본 기록.

- **가져오기**: 로컬 전용 커밋 2개(화자 설정 일원화, sample-30s 삭제)를 `origin/main` 위로 rebase. `studio/app.py`·`index.html` 충돌은 양쪽 기능(다시 듣기 검사 + 장면별 화자)을 모두 살려 병합 — 4단계 표에 '화자'와 '다시 듣기' 열이 함께 나온다. 백업 브랜치 `backup/before-pull-20261112`.
- **설치**:
  - Studio 를 띄우는 Python(pyenv 3.12)에 numpy — Studio 는 측정·검사 도구를 자기 Python 으로 실행한다.
  - qwen-tts venv 에 faster-whisper 1.2.1 + **PyAV 15.1**(19 는 faster-whisper 와 비호환). 모델 `large-v3`(약 3GB) 미리 받음.
  - 전역 스킬 `~/.claude/skills/motion-video` 설치.
  - 이 PC 설정(`studio/config.local.json`, git 제외): `stt_python`=qwen-tts venv, `stt_engine`=faster-whisper, `stt_model`(large-v3 → 이후 사용자가 base 로 바꿈), `claude_cmd`=절대 경로(21장 참고).
- **ffmpeg 9 호환 (중요)**: 맥의 ffmpeg 9.0 에서 `-vsync` 가 삭제돼 `qa_render.py`·`ref_measure.py` 가 프레임을 하나도 못 읽었다. 렌더 검사는 프레임 0개로 "빈 화면 없음·멈춤 없음"을 내는 **가짜 통과** 상태였다.
  - `-fps_mode` 로 교체(ffmpeg 5.1+), `grey_frames()` 는 ffmpeg 실패 시 `RuntimeError`.
  - 고친 뒤 같은 렌더에서 빈 화면 4구간·멈춤 1구간 — 클라우드 세션 측정값과 일치.
  - `ref_measure.py`: 글꼴을 Linux/macOS/Windows 순으로 찾고, `drawtext` 가 없는 ffmpeg(Homebrew 기본)에선 시간 표시만 빼고 시트를 만든다.
- **검증** (`weibull-test`, 이후 삭제): 렌더 검사·레퍼런스 측정/대조(자기 자신과 차이 0)·비트 분석(109.9 BPM)·다시 듣기 검사(large-v3, 5장면 32초, 전부 일치).

## 20. 화면 캡처 · 단계별 사용법 (2026-11-12)

- [USAGE.md](USAGE.md): 왼쪽 패널(이 PC 설정)과 7단계 화면 캡처 + 단계·구역별 버튼 사용법. README 상단에서 링크.
- 캡처: playwright-core(scratchpad 설치) + 시스템 Chrome 헤드리스, 1440×900. 5단계는 한 장이면 세로 2만 px 가 넘어 ①·②(참고 스타일·음악 펼침)·③으로 나눔.
- 공개 저장소라 캡처에서 진행률 팝업·Fish Audio 화자 ID 가 보이는 카드는 빼고 찍는다.

## 21. 나레이션 생성 계획 · 판단 칸 제거 · 길이 경고 (2026-11-13)

화자를 바꿔도 "생성 (바뀐 장면만)" 버튼으론 무엇이 다시 만들어질지 알 수 없다는 의견에서 시작.

- **생성 계획** `narrate.py plan()` / `--plan`: 모델을 불러오지 않고 다음 생성에서 다시 만들 장면과 이유를 계산. 실제 생성과 **같은 해시 규칙**(문장 + 말투 지시 + `backend|화자|언어`)을 써서 표시와 결과가 어긋나지 않는다.
  - 이유: `new`(음성 없음) / `voice`(화자·방식·목소리 프로필 변경 — 이전 테이크의 키를 manifest 로 복원해 비교) / `text`(문장·말투 지시 변경). 둘 다 바뀌면 둘 다.
  - Studio `narration_plan()` 이 화면 데이터에 포함(`narrate` 를 직접 import — 맨 위 import 가 표준 라이브러리뿐).
- **4단계 화면**:
  - 생성 버튼: `생성 — n개 장면 (화자 변경 a · 문장 변경 b)` / `전체 생성 (n개 장면)` / `모두 최신 — 다시 만들 장면 없음`(비활성).
  - 행 배지 `화자 변경 → 생성 시 다시 만듦`, 화자를 바꾸면 "'생성'을 누르면 이 장면만 다시 만듭니다" 알림. 화자 선택만으로 자동 생성하지 않는다(장면당 수십 초, Fish 는 유료).
  - Fish 크레딧 추정은 다시 만들 장면만으로.
  - **장면별 좋음/다시 판단 제거** → 행마다 '다시 생성'(같은 문장·화자라도 새로 녹음), 다시 듣기 검사·길이 경고에 걸린 장면은 위쪽 '걸린 장면 다시 생성 (n)'.
  - 승인 조건: 장면별 '좋음' → **다시 만들 장면이 없을 것**(나레이션이 현재 대본·화자와 일치). 서버는 그대로(기록만).
- **길이 경고** `pace_warning()`: 한국어 초당 음절이 2.5 미만(늘어지거나 군소리)·10 초과(잘림)면 manifest `warn` + 행에 ⚠ 배지.
- **검증**: 프로젝트 복사본으로 8가지 경우(변경 없음·기본 화자·장면 화자·문장·문장+화자·음성 파일 없음·방식 변경·첫 생성) 의도대로. 계획과 실제 `silent` 생성이 같은 장면(s03)만 다시 만듦. 브라우저에서 페이지 상태만 바꿔 버튼·배지·'걸린 장면' 버튼·승인 차단 확인.
- **같은 날 문제 해결**: '대본 Claude로 초안 생성' 실패 원인은 `claude` 가 PATH 에 없던 것(`~/.local/bin`) → `claude_cmd` 절대 경로. Claude 로그인 만료 예고가 떠 있으니 Studio 무인 작업이 인증 오류로 실패하면 `claude auth login`.

## 22. 유튜브 썸네일 생성 (7 게시) (2026-11-15)

5단계 영상 스타일을 이어받아, 사용자가 적은 썸네일 스타일과 비슷하면서 단순하고 요즘 추세에 맞는 유튜브 썸네일을 만들어 달라는 요청에서 시작.

- **위치 결정**: 5단계 카드가 아니라 **7 게시 탭**에 썸네일 카드를 둔다. 완성 렌더의 프레임·제목을 재료로 쓸 수 있고, 썸네일을 다시 만들어도 5·6단계 승인이 풀리지 않는다. 5단계 ① 카드에는 안내 한 줄만 추가.
- **방식**: Claude 가 1280×720 HTML 시안 3개(a = 영상 장면 소재, b = 타이포, c = 도형·아이콘 1개)를 쓰고, 로컬 Chrome 헤드리스로 PNG 캡처. 이미지 생성 AI 대신 HTML 을 쓴 이유: 한글이 깨지지 않고, 영상과 색·글꼴이 정확히 같고, 이 맥에는 로컬 이미지 생성 환경이 없음.
- **입력**: 썸네일 스타일(글), 큰 글자 문구(비우면 핵심 아이디어에서 3~5어절), 배경 프레임으로 쓸 렌더 버전(ffmpeg 로 6장 추출, 앞뒤 8% 제외), 참고 썸네일 이미지(레이아웃·대비만 참고, 문구·인물은 베끼지 않음). 5단계 스타일 옵션·참고 스타일 메모·캐릭터 이미지는 자동으로 들어간다.
- **트렌드 규칙(지시문)**: 초점 하나 · 큰 글자 1~2줄 · 요소 3개 이하 · 168×94 에서도 읽히는 크기·대비 · 낚시형 장식(빨간 화살표·동그라미) 금지 · 오른쪽 아래 재생시간 자리 비움 · 가장자리 48px 여백.
- **고치기·선택**: 시안별 '고칠 점' → 그 시안만 다시 만든다. '이 시안으로 선택' → `thumbnail/thumbnail.jpg`(1280×720, 2MB 이하가 될 때까지 화질을 낮춤). 게시 체크리스트 문구를 "0초 프레임" → 고른 thumbnail.jpg 로 바꿈.
- **파일**: `lectures/<이름>/thumbnail/` — `a|b|c.html·png`, `notes.json`(시안 설명), `frames/`, `ref/`, `thumbnail.jpg`. 상태는 `lecture.json` 의 `thumbnail`.
- **검증**:
  - `tools/thumbnail.py capture` 결과가 정확히 1280×720 이고 한글이 선명하며 오른쪽 아래 끝까지 찍히는지 시험 페이지로 확인. `frames` 6장, `final` JPG 변환도 확인.
  - 잘못된 렌더 버전·시안 없이 선택은 오류 메시지로 거절.
  - 실제 강의 `클로드로_만드는_강의자료`(v001)로 `make_thumb` 를 끝까지 실행: 약 2분, 시안 3개 생성. 영상과 같은 종이색·앰버 강조·Pretendard 를 썼고, 셋 다 구도가 달랐다. B 선택 → thumbnail.jpg 61KB.
  - 헤드리스 브라우저로 7 게시 탭: 시안 3장·휴대폰 크기 미리보기·선택 표시·다운로드 링크 정상, 깨진 이미지 0. 콘솔 404 는 기존 favicon.
- **남은 일**: '고치기'(시안 하나만 피드백 반영)는 실제 Claude 호출로 아직 돌려 보지 않았다(같은 작업 경로에 피드백 문단만 추가). 스킬 스타일(종이 콜라주 등)에서의 시안 품질은 미확인.

## 23. 장면 검수·부분 제작·승인 기록 (2026-11-19)

- **렌더 검수**는 선택한 버전의 상세 검사 시각에서 영상·대본·장면 구성표로 연결한다. 기본 강의 스타일의 다음 렌더부터는 컴포지션에 적힌 장면 시각을 검사 기록에 포함한다. 이전 검사 기록은 수정 시각이 렌더보다 앞선 컴포지션이 있을 때 장면 시각을 표시한다.
- **장면 미리보기**는 선택한 장면의 15%, 50%, 85% 지점을 찍는다. **부분 제작**은 마지막 작업에 제출한 구성과 타이밍을 기록해 나레이션 문구와 길이 변경, 시작 시각 이동을 구분한다.
- **승인**에는 산출물 식별값을 기록한다. 선택한 영상 버전이 게시할 버전과 일치해야 한다. 이전 승인 기록은 다시 승인할 때부터 산출물에 연결된다.
- **원문 근거**는 PDF 페이지와 추출한 문서의 제목을 대본 화면에서 열 수 있다. 장면을 삭제하고 새로 만들 때 남은 장면과 아이디가 중복되지 않게 한다.
- **검증**은 기존 v001의 6.56초 이동과 장면 편집, 원문 검토, s02 스냅샷 세 장을 Chrome에서 확인했다. 프로젝트 복사본에서 길이가 바뀐 장면과 이후 장면의 시작 시각 구분, 대본 외부 수정으로 인한 승인 만료를 확인했다.


## 24. 제작 도구 선택

PC 기본값과 작업별 선택을 추가했다. 작업 로그에는 선택한 CLI를 기록한다. 대본은 임시 파일로 생성하고 장면 ID와 문구를 검사한 후 적용한다.

기본 포트의 Chrome에서 선택 유지와 CLI 로그인 표시를 확인했다. 임시 강의에서 Codex는 실제 대본 생성·검증을 통과했다. Claude는 로그인 상태 조회에 성공했고 실제 생성 요청에서 구독 사용 불가 응답을 받았다.

## 25. Lecture Studio 화면별 사용법 영상 (2026-11-19)

- [HyperFrames 프로젝트](../lectures/Lecture_Studio_화면별사용법/index.html)의 49개 장면을 나레이션 매니페스트에 맞춰 415.44초로 구성했다.
- 스튜디오 조작은 기존 도움말 캡처에 입력란과 버튼을 강조해 설명했다. 나레이션의 로컬 단어 타임코드로 도형과 강조 시점을 맞췄다.
- 전체 장면과 전환은 스냅샷으로 검수했다. HyperFrames 0.9.70의 `check --json` 결과는 오류 0개다. 남은 경고는 배경과 앰버 연결점을 구성하는 루트 레이어 2개다. [영상 검수 기록](../lectures/Lecture_Studio_화면별사용법/REVIEW.md)

## 25. 렌더 장면 타임라인

렌더별 프레임·장면 구간과 재생 헤드를 플레이어 아래에 표시한다. 장면의 편집 버튼은 현재 구성표의 같은 ID로 연결된다. 실제 49장면 및 7장면 렌더에서 Chrome으로 프레임 로딩, 장면 선택, 편집 행 이동, 복귀 시각을 확인했다.

## 26. 설정 창과 영상 배경 분위기

프로젝트 목록·생성·PC 설정을 상단 버튼에서 여는 별도 창으로 옮겼다. 작업 화면은 회색 테마와 전체 폭을 쓰며, 렌더 플레이어 높이를 제한해 타임라인을 함께 볼 수 있다. 영상 배경 분위기는 생성 시 저장해 Claude와 Codex의 시각 제작 지침에 전달한다.

## 27. 렌더 화면에서 장면 구성표 수정

6단계 타임라인과 검사 경고에서 선택한 장면의 구성표를 타임라인 아래에 표시한다. 5단계와 같은 필드와 저장 경로를 사용한다. 강의 복사본에서 장면 이동 중 초안 유지와 저장 후 5단계 값 일치를 검증했다.

장면별 검사 경고를 하단 구성표에 통합했다. 버전 표의 검사 배지와 영상 전체에 해당하는 경고는 유지한다.

## Lecture Studio 사용법 영상 시리즈 적용 (2026-11-20)

49개 장면에 Studio 종이 배경, 짙은 남색 제목, 앰버 포인터를 적용했다. 새 프로젝트와 파일 놓기는 실제 조작 영역을 확대하고 승인과 점검은 단계별 상태 변화로 설명한다. 나레이션 매니페스트의 415.44초를 유지하고, 로컬 음성 인식의 시각으로 자막을 나눴다.

나레이션 구간의 15%, 50%, 85% 스냅샷 147장과 전환 전후를 확인했다. HyperFrames 검사 결과는 오류 0개다. [스토리보드](../lectures/Lecture_Studio_화면별사용법/storyboard.md) · [검수 기록](../lectures/Lecture_Studio_화면별사용법/REVIEW.md)

## 전동차 부품 유지관리 효율화 강의 장면 (2026-11-20)

48개 장면을 402.2초 나레이션 매니페스트에 배치했다. Studio 차콜 배경 위에 아이보리 보드와 앰버 포인터를 두고, 원본 HTML의 비용·경보·위험 순위 도표를 발췌했다. 로컬 음성 인식 시각에 승인 대본을 맞춰 하단 자막 96개를 배치했다.

나레이션 구간의 15%, 50%, 85% 스냅샷 144장과 전환 전후를 대조했다. 플러그인 번들 CLI 0.9.3의 검사 결과는 오류 0개다. 이 작업 환경의 0.9.72에서는 내장 검사 서버의 WAV 요청에 CORS 오류가 발생했다. [스토리보드](<../lectures/전동차 부품 유지관리 효율화/storyboard.md>) · [검수 기록](<../lectures/전동차 부품 유지관리 효율화/REVIEW.md>)

## 전동차 강의 원본 HTML 화면 연출 (2026-11-20)

48개 장면을 원본 HTML의 본문·발표자 노트·컨트롤에 맞춰 큐로 작성했다. 장면 HTML은 Studio 캡처 경로를 연결하고, 원본 화면 아래에 나레이션 자막 96개를 배치한다. Chrome에서 원본 문구 99개의 강조 대상과 가용도·와이블 모양 값·고장 비용·수리 기간의 실제 입력 반응을 검증했다. 캡처 전 HyperFrames 검사 결과와 본문·계산 표기의 차이는 강의 검수 기록에 남겼다. [스토리보드](<../lectures/전동차 부품 유지관리 효율화/storyboard.md>) · [검수 기록](<../lectures/전동차 부품 유지관리 효율화/REVIEW.md>)

## 검사업무시스템 고도화 실사례 장면 (2026-11-26)

- 나레이션 매니페스트의 56.24초에 7장면을 배치했다. 로컬 음성의 단어 타임코드로 문구별 자막 14개와 화면 변화 시각을 정했다. 비용과 손실은 고정 축에서 비교하고, 연도별 목표 평가는 같은 정책 보드 안의 순환도로 설명한다. [스토리보드](<../lectures/검사업무시스템 고도화 실사례/storyboard.md>)
- 101편성 장면에는 원본 장표의 두 수식과 가용도 표시를 그대로 사용한다. 원본에 범위 입력이 없으므로 실제 DOM 강조로 결과를 고정한다. 캡처는 다음 장표 버튼을 사용하고, 명시한 외부 폰트 스타일시트를 격리 상태에서 처리해 로컬 Pretendard와 시스템 모노스페이스를 사용한다.
- Chrome에서 강조·확대 선택자, 장면별 초반·중간·후반 및 경계 프레임, 자막 레이어를 확인했다. HyperFrames 전체 검사는 이 환경의 Chrome 실행 제한과 Studio에서 생성될 캡처 파일 7개 때문에 완료되지 않았다.

## 28. 유튜브 업로드 메타데이터 자동 생성 (7 게시) (2026-11-28)

YouTube에 자료를 올릴 때 영상마다 제목·설명·태그를 다시 작성하는 작업을 줄이기 위해 7단계 게시에 자동 생성 카드를 추가했다.

- **참고 근거**: [YouTube Creators의 제목·설명 마스터 클래스](https://www.youtube.com/watch?v=9DEeMG_Gidw)는 제목을 검색 가능하면서 매력적으로 만들고, 설명은 시청자 경험과 검색 결과에 도움이 되도록 작성하라고 설명한다. [YouTube 공식 설명 작성 도움말](https://support.google.com/youtube/answer/12948449)은 첫 몇 줄에 핵심 내용을 두고, 제목·설명에 주요 단어 1~2개를 자연스럽게 넣으며, 설명 길이는 5,000자 이내로 안내한다.
- **입력 자료**: 프로젝트 제목·기획·원문·`scenes.json`·오디오 manifest·선택 렌더 정보를 생성 프롬프트에 연결한다. 원문에 없는 사실·숫자·URL·채널 멘션은 만들지 않도록 지시한다.
- **출력**: 제목(100자 이내), 설명(5,000자 이내), 태그, 해시태그를 `lecture.json`의 `publish_meta`에 저장한다. 게시 승인 artifact에도 메타데이터를 포함해, 승인 뒤 제목·설명을 바꾸면 게시 승인이 다시 확인되도록 했다.
- **화면**: Studio 7 게시에 `동영상에 맞게 자동 생성`, `입력 저장`, `설명 복사`를 추가했다. YouTube Studio에서 채널을 멘션하려면 `@`를 입력한 뒤 채널을 고르라는 안내를 표시하되, 모델이 임의의 채널명·URL을 생성하지 않게 했다.
- **기본 링크**: 설명을 표시·저장·자동 생성할 때 `[![시엘아인 로고](https://sielain.com/static/logo.svg)시엘아인sielain.com](https://sielain.com/)`를 한 번 자동으로 덧붙인다. 모델이 링크를 빠뜨리거나 사용자가 설명을 비워도 기본 링크는 유지된다.
- **영상 챕터**: 자동 생성 결과를 저장하기 직전에 `build/audio/manifest.json`의 실제 장면 `start`·`duration`을 읽어 `## 영상 챕터`를 설명에 삽입한다. 같은 원문 구간은 묶고 10초 미만 구간은 인접 장면과 합쳐 첫 시각 `00:00`·3개 이상이 되는 경우만 넣어 YouTube가 인식할 수 있게 했다. 모델이 임의의 시각을 쓰지 않도록 챕터 블록은 모델 출력이 아니라 Studio가 결정한다.
- **챕터 제목에서 문서 제목 제거 (2026-12-05)**: 원문 근거(`source_ref`)가 `문서 제목 · 소제목` 형태인 강의(AI 영상학습 1강)에서 챕터마다 `LangChain으로 시작하는 LLM Agent 개발 완전 정복 · …`처럼 문서 제목이 붙었다. `_chapter_doc_titles()`가 강의 제목·원문 첫 `#` 제목과, 여러 장면의 `source_ref` 앞 구간으로 반복되는 문서 제목(여러 구간 ref의 20% 이상)을 찾아 `_chapter_label()`에서 빼고 장면 주제만 남긴다. 제목만 있던 장면은 화면 문구(`on_screen`)로 대체되고, 앞의 장식 기호(🔷)와 `(15:00~16:00)` 같은 일정 시각도 지운다. 검증: AI 영상학습 1강 챕터 11줄에서 문서 제목이 모두 빠짐(`00:00 처음 만나는 LangGraph`, `01:03 2. 프롬프트를 조립하고 답변 읽기` …), 신뢰성 공학 기초자료·머신러닝 프리뷰·전동차 강의의 챕터는 수정 전과 같음. 이미 저장된 설명은 **동영상에 맞게 자동 생성**을 다시 눌러야 바뀐다.
- **Markdown 복사**: `설명 복사` 옆의 `마크다운복사`는 현재 설명을 `## 강의 소개`·`## 영상 챕터`·`## 참고` 구조로 정리하고, RAMS·MTBF·MKBF·MTTR 같은 핵심어를 굵게 표시하며 URL을 Markdown 링크로 바꿔 클립보드에 넣는다. YouTube용 기본 로고 링크는 Markdown 복사본에서 제외하고, YouTube용 원본 설명은 변경하지 않는다.
- **검증**: Python 구문·정적 JS 구문·메타데이터 길이/태그 정규화·게시 artifact 입력을 확인한다. 이번 보강은 실제 오디오 manifest가 있는 프로젝트 5개에서 챕터 계산을 돌려 4개가 3개 이상의 유효 챕터를 만들고, 모든 시작 간격이 10초 이상임을 확인했다. 잘못된 챕터를 모델이 써도 manifest 블록으로 교체되는 것도 확인했다. 실제 생성 버튼은 선택한 Claude/Codex 로그인 상태와 프로젝트 파일이 있는 환경에서 실행한다.

## 29. 유튜브 채널 프로필 이미지 (2026-11-28)

- 사이트의 현재 로고 색상과 의미를 유지해 유튜브용 정사각형 브랜드 아바타를 만들었다. 파란 그라디언트, 흰색 신뢰도 곡선·축, 주황색 교체 시점 점을 사용하고 문자는 넣지 않았다.
- 결과는 [studio/assets/youtube-profile-sielain.jpg](../studio/assets/youtube-profile-sielain.jpg)에 저장했다. 1254×1254px, 147KB JPEG라 98×98px 이상·4MB 이하 조건을 충족하며 유튜브 원형 크롭에서도 핵심 표시가 남는다.

## 30. Lecture Studio 링크 로고 (2026-11-29)

- Lecture Studio 링크 미리보기에서 제품명과 사이트 정체성이 함께 보이도록 가로형 로고를 만들었다. 기존 시엘아인 신뢰도 곡선 아이콘과 파란·주황색 브랜드 포인트를 유지하고 `Lecture Studio`, `sielain.com`만 표시한다.
- 결과는 [studio/assets/lecture-studio-link-logo.jpg](../studio/assets/lecture-studio-link-logo.jpg)에 저장했다. 1734×907px, 309KB JPEG다.
- Studio `index.html`의 `og:image`·Twitter 카드·favicon에 연결하고, `app.py`에 `/assets/<파일>` 정적 제공 경로를 추가했다. 경로는 `studio/assets` 아래로 제한해 다른 파일을 노출하지 않는다.

## 기본 시리즈 가이드 측정 Markdown (2026-11-30)

**무엇·왜**: 5 장면 → 시리즈 스타일 가이드에서 측정으로 등록한 카드에는 측정 Markdown이 있지만, 기본 제공 카드 'Lecture Studio 사용법'에는 수치 근거가 없었다. 기준 영상도 같은 방법으로 측정해 카드에서 내려받을 수 있게 했다.

- 기준 영상 `lectures/클로드로_만드는_강의자료/renders/v001_2026-11-13_8f35cdf-dirty.mp4`(48.73초, 1920×1080 30fps)를 `tools/ref_measure.py measure`로 측정 → `studio/series/library/studio-lecture/spec.md`·`spec.json`. `library.json`·`studio-lecture/guide.json`에 `spec_file: "spec.md"` 추가.
  - 결과 요약: 전환 9회(컷 3·점진 6), 평균 샷 4.87초, 매 프레임 부드러운 움직임(30fps), 그레인 없음, 팔레트 `#F3F1ED` 84% · `#1C2130` 5% · `#FAB249` 4% — 가이드 설명(종이색 바탕·남색 글자·앰버 강조)과 맞는다.
- 카드 링크: `download` 속성에 `<카드 이름>-측정.md` 파일명을 지정한다(전에는 모든 카드가 `spec.md`로 받아져 구분되지 않았음).
- `send_file()`: `.md` 등 텍스트 응답에 `charset=utf-8`을 붙여, 링크를 브라우저에서 열어도 한글이 깨지지 않게 했다.

**검증**: 같은 영상을 다시 측정해 기존 spec.md와 헤더(측정 시각)를 뺀 본문이 같은지 diff로 확인했다. 시험 서버(`--port 8799`)에서 `/series-library/studio-lecture/spec.md` 200, `Content-Type: text/markdown; charset=utf-8`, 카드 목록 API에 `spec_file` 노출을 확인했다. 브라우저 클릭은 확인하지 않았다.

**남은 일**: 측정 카드(`measured: true`)는 spec.md를 스토리보드 프롬프트와 강조색 선택에 넣지만, 기본 카드는 아직 다운로드 전용이다. 프롬프트에도 넣을지 정해야 한다.

## 장면 제작 토큰 절감 (2026-11-30)

**무엇·왜**: 6분 내외 영상(48장면)을 만들거나 고치면 Claude 5시간·주간 한도에 걸렸다. 원인은 전체 장면을 `claude -p` 한 세션으로 만드는 구조와 모델 미지정이다. 원리·측정·사용법은 별도 문서 [TOKEN_SAVING.md](TOKEN_SAVING.md)에 둔다.

- **사용량 기록**: Claude를 `--output-format json` 으로 실행하고 `run_job` 이 결과 문구를 로그에 되돌려 쓴 뒤 `[사용량]` 줄을 붙인다. 묶음·작업마다 `build/logs/usage.jsonl` 에 남긴다(Codex는 `tokens used`). 5 장면에 **제작 사용량** 표를 추가했다.
- **묶음 제작**: `run_job(steps=[...])` 이 한 작업 안에서 여러 실행을 차례로 돌린다. `build_visuals` 는 대상 장면을 `build_batch`(기본 8)씩 나누고, 1 묶음은 공통 키트·루트 타임라인·`BUILD_KIT.md`, 나머지는 키트 재사용과 묶음 행만 담은 구성표(`plan_text(only=)`)로 만든다. check는 마지막 묶음에서만 돌린다. 묶음마다 성공하면 그 장면만 기록(`remember_plan(ids=, reset=)`)하므로 중간에 멈춰도 **바뀐 행만 반영**으로 이어 만든다. 아직 안 만든 장면의 피드백은 "새로 만든다"로 보낸다(`plan_diff`). 멈춘 묶음의 수정 요청은 지우지 않는다.
- **모델**: 이 PC 설정 `claude_plan_model`(기본 opus, 1 묶음) · `claude_build_model`(기본 sonnet, 나머지·수정) · `build_batch`.
- **MCP 제외**: 커넥터가 필요 없는 장면 제작에 `--strict-mcp-config`. 실측 세션 기본 부담 59,898 → 48,390 토큰.

**검증**
- 가짜 명령 3단계(2단계 실패)로 `run_job`을 돌렸다. 1단계 후처리만 실행되고 작업은 failed, 로그에 결과 문구와 `[사용량]`, '이어서 만드세요' 안내가 남았다. `usage.jsonl` 에는 2건이 기록됐다.
- 실제 `claude -p --output-format json --model haiku` 를 한 번 호출해 파싱을 확인했다(입력 2 · 캐시 생성 30,064 · 캐시 읽기 19,032 · 출력 69).
- 철도 RAMS 강의(48장면)의 필요한 파일만 임시 프로젝트로 복사해 `do_action('build_visuals')` 를 실행 없이 가로챘다. 결과는 6묶음(opus 1 + sonnet 5)이었다. 프롬프트는 15,477자 / 약 7,300자였고 전부 `--strict-mcp-config` 가 붙었다. 1·2 묶음 성공 처리 후 기록은 16장면, 바뀐 행은 32개였다. 이어 만들기는 4묶음으로 나뉘었고 피드백 문구도 맞았다.
- 화면 JS는 `node --check` 를 통과했다. 시험 서버(8799)의 강의 응답에 `usage` 가 들어 있다.
- **확인하지 않은 것**: 실제 48장면 제작으로 토큰을 비교하지 않았다. sonnet 묶음의 품질도 보지 않았고, 브라우저에서 새 표·설정 칸이 보이는지도 확인하지 않았다.

**남은 일**: 실제 제작 1회로 [TOKEN_SAVING.md 4절](TOKEN_SAVING.md#4-효과-측정) 표 채우기. 다음 후보(장면 데이터화·규칙 요약본·검사 요약 전달)는 같은 문서 5절에 있다. USAGE 캡처(설정 창)는 아직 옛 화면이다.

### 추가: 첫 묶음이 모든 장면 형태의 키트를 · 그림 첨부 스위치 (2026-12-01)

- **왜**: 견본 그림을 첫 묶음만 보게 하자, 첫 묶음에 없던 장면 형태를 뒤 묶음이 그림 없이 그려 모양이 흔들릴 수 있다는 우려(사용자 질문).
- **무엇**: `plan_forms()` 가 구성표의 shape·layout 조합과 첫 묶음에 없는 조합(처음 나오는 장면)을 뽑고, 첫 묶음 안내에 "모든 조합의 키트 함수와 사용 예를 지금 만든다"를 넣는다. 이 PC 설정 `ref_images_every_batch`(기본 끔) — 켜면 모든 묶음에 그림을 첨부하고 안내도 "이번에도 첨부"로 바뀐다. 설정 저장이 체크박스(불리언)를 다루도록 `cfgVal()`·서버 `bool()` 변환.
- **검증**: 75장면 사본 가로채기 — 기본: Codex 3묶음 그림 3/0/0, 첫 묶음 안내에 8개 조합(이 강의는 모두 첫 25장면 안). 스위치 켬: 3/3/3. Claude 10묶음은 뒤 묶음에 '열지 않음'. Chrome 설정 창에서 체크 → 저장 → 새로고침 후 유지, 페이지 오류 0. 실제 제작 품질 비교는 아직.

### 추가: Codex 묶음 크기 분리 · 견본 그림은 첫 묶음만 (2026-12-01)

- **왜**: 전동차 강의(75장면, 심플 그린)를 Codex 로 묶음 제작하니 698,979토큰·46분이었다. `usage_report.py` 묶음별 표로 보니 묶음 하나에 고정 약 29k(세션 시작·규칙·키트 읽기·견본 그림 5장 `--image`) + 장면당 약 3k 였고, 10묶음의 고정 비용만 약 29만이었다. 마지막 묶음 검수는 38,859로 원인이 아니었다.
- **무엇**: 이 PC 설정 `codex_build_batch`(기본 25, 0 = 안 나눔)를 두고 `build_visuals` 가 이번 도구에 맞는 묶음 크기를 쓴다. 견본·시리즈 그림은 키트를 만드는 실행에서만 첨부하고(`see`), `KIT_SPEC` 에 '화면 요점'을, 이후 묶음 안내에 '그림을 다시 열지 않는다'를 넣었다. '토큰 절감 권장값으로'에 Codex 25 포함. `usage_report.py` 는 Codex 묶음별 합계와 모든 묶음 작업의 표를 낸다. 저장소의 `studio/styles/simple-green.json` 도 v.2 로 맞췄다(SKILL.md·견본은 `install.sh`).
- **검증**: 75장면 강의 사본으로 `build_visuals` 를 실행 없이 가로챘다. Codex = 3묶음(25장면씩), 그림 첨부는 첫 묶음 3장·나머지 0, 지시문 23,218 / 12,408 / 11,989자. Claude = 10묶음(8장면씩, opus/sonnet), 나머지 묶음에 그림 생략 안내. 화면 JS `node --check` 통과. 실제 제작 비교는 아직.

### 추가: 사용량·시간 비교표 (2026-11-30)

- **왜**: '한 번에 훑어보는 머신러닝' 제작 뒤 "토큰은 큰 차이 없고 시간은 두 배쯤"이라는 체감을 숫자로 확인해야 했다. 제작 로그는 git에서 빠져 맥에만 있다.
- **무엇**: `tools/usage_report.py` — `build/logs/*-visuals.log`(묶음 전 한 세션 로그 포함)를 읽어 작업별 걸린 시간·장면당 시간·턴·출력·캐시 생성·합계·가중 토큰·환산 $, 마지막 작업의 묶음별 표, 묶음 실행 시간 합계와 작업 전체 시간 차이를 낸다. Codex 로그는 합계·모델만.
- **검증**: 한 세션 Codex 로그 + 2묶음 Claude 로그를 만들어 표·장면 수 가정(`*`)·묶음별 합계를 확인. 실제 맥 로그로는 아직 돌리지 않았다.

### 추가: 권장값을 기본으로 (2026-11-30)

- **왜**: 맥의 `config.local.json`에 묶음 0·모델 빈 값이 저장돼 있어 절감이 꺼져 있었다. 칸이 비어 있을 때 저장하면 `parseInt('') || 0` 으로 0이 됐다.
- **무엇**: `load_config()` 가 `config_version` 이 2보다 낮은 설정의 토큰 절감 칸(빈 값·0)을 한 번 지워 코드 기본값(8·opus·sonnet·gpt-6.2-sol)을 쓰게 한다. 이 PC 설정에 **토큰 절감 권장값으로** 버튼, 묶음 0일 때 경고, 빈 칸 저장은 8.
- **검증**: 0·빈 값 설정 파일로 서버를 띄워 API 값이 권장값으로 나오고 파일에서 해당 키가 빠짐을 확인. 그 뒤 직접 0을 저장하면 0으로 유지. Chrome에서 버튼 → 8/opus/sonnet/gpt-6.2-sol, 빈 칸 저장 → 8, 페이지 오류 0.

### 추가: Codex 모델 분리 (2026-11-30)

- **왜**: 기본 제작 도구가 Codex라서, Claude 전용이던 모델 분리가 적용되지 않았다.
- **무엇**: 이 PC 설정에 `codex_plan_model`(기본 `gpt-6.2-sol`)과 `codex_build_model`(기본 비움 = `~/.codex/config.toml`의 `gpt-6.2-astra`)을 추가했다. `build_visuals`는 이번 작업 도구를 보고 `<도구>_plan_model`(첫 묶음) 또는 `<도구>_build_model`(나머지·수정)을 고른다. `generation_cmd`는 Codex에 `-m <모델>`을 붙인다.
- **화면**: 선택지는 `codex_models()`가 `~/.codex/models_cache.json`의 공개 목록으로 채운다. 저장값이 목록에 없으면 "(목록에 없음)"으로 유지한다. 사용량 기록에는 Codex 로그 머리말의 `model:`도 남긴다.
- **검증**:
  - 48장면 시뮬레이션(도구 Codex)에서 1 묶음은 `-m gpt-6.2-sol`, 2~6 묶음은 `-m` 없이(기본값) 나왔다. 지시문은 15,562자 / 7,396자였다.
  - 기존 Codex 로그에서 `{'model': 'gpt-6.2-sol', 'total_tokens': 201906}`을 읽었다.
  - `codex exec -m gpt-6.2-sol`의 실행 머리말이 `model: gpt-6.2-sol`로 나와 옵션 인식을 확인했다. 다만 작업 공간 크레딧 소진("out of credits")으로 실제 제작은 돌리지 못했다.
  - `node --check`를 통과했다.

## Lecture Studio 아이콘·상단 주황 계열로 분리 (2026-11-30)

**왜**: Lecture Studio 링크 로고와 탭 아이콘(유튜브 프로필 이미지 재사용)이 sielain.com의 파란 신뢰도 곡선 로고와 거의 같아 구별하기 어려웠다.

- **새 아이콘** `studio/assets/lecture-studio-icon.svg`: 앰버 `#FDBA2D` → 오렌지 `#EA6A0C` 둥근 사각형에 흰 축·신뢰도 곡선을 그리고, 포인트는 짙은 남색 `#1C2130`(흰 테두리)으로 했다. 시엘아인과 같은 곡선 모티프는 유지하되 색으로 구별한다.
- **링크 로고** `lecture-studio-link-logo.svg` → `.jpg`(1734×907, 136KB): 짙은 갈색 배경에 주황 아이콘, 흰 `Lecture Studio`, 앰버 `sielain.com`. 기존 파일명을 유지해서 `og:image` 경로는 그대로다.
- **앱 상단**: 제목 왼쪽에 아이콘(30px), 하단에 주황 강조선 3px을 넣었다. 탭 아이콘은 SVG, 대체용으로 PNG 512와 apple-touch-icon을 둔다.
- **렌더**: 이 PC에는 ImageMagick·rsvg·PIL이 없다. 그래서 `tools/render_brand.mjs`(Chrome + puppeteer-core)로 SVG를 PNG로 찍고 `sips`로 JPEG로 바꾼다. 샌드박스 안에서는 Chrome이 뜨지 않아 밖에서 실행했다.
- 유튜브 채널 프로필 `youtube-profile-sielain.jpg`는 처음엔 그대로 뒀다가, 같은 날 아래 "유튜브 프로필도 주황 계열로"에서 바꿨다.

**검증**: 렌더 결과 두 장을 눈으로 확인했다. 시험 서버(8799)에서 `/assets/lecture-studio-icon.svg`가 200 `image/svg+xml`로 응답했다. 상단을 Chrome 헤드리스로 밝은·어두운 모드에서 캡처해 아이콘·강조선을 확인했다.

## 유튜브 프로필도 주황 계열로 (2026-11-30)

**왜**: 채널 프로필(파란 배경·주황 포인트)도 sielain.com 로고와 같아 보여, Lecture Studio 아이콘과 같은 색 체계로 맞췄다.

- **원본** `studio/assets/youtube-profile-sielain.svg`를 새로 두었다. 앰버 `#FDBA2D` → 오렌지 `#EA6A0C` 배경, 흰 축·신뢰도 곡선, 짙은 남색 `#1C2130` 포인트(흰 테두리). 이전 이미지의 곡선 배치는 유지했다.
- 유튜브는 원형으로 자르므로 그림을 중앙 92%로 줄였다. 가장 먼 축 모서리가 중심에서 566px로, 원 반지름 627px 안에 든다.
- `tools/render_brand.mjs`에 1254×1254 렌더를 추가했다. JPEG는 `sips -s format jpeg -s formatOptions 90`으로 만들었다(88KB). 파일명은 그대로다.
- 작업 트리에서 이 JPEG가 지워진 상태였는데(원인 미상), 같은 이름으로 다시 만들었다.

**검증**: 렌더 결과를 눈으로 확인했다. 1254×1254px, 88KB라 유튜브 조건(98×98px 이상·4MB 이하)을 만족한다.

**남은 일**: 유튜브 스튜디오 → 맞춤설정 → 브랜딩에서 사진을 직접 바꿔야 한다(업로드는 하지 않았다).

## 유튜브 프로필 PNG · 파란 배경 (2026-12-01)

**왜**: 유튜브 프로필 사진은 PNG 또는 정적 GIF만 받는다(98×98px 이상, 4MB 이하). 기존 파일은 JPEG였다. 사용자가 Lecture Studio 링크 이미지(파란 배경·흰 그래프·주황 점)로 바꾸기를 원했다.

- `studio/assets/youtube-profile-sielain.svg`를 800×800으로 새로 그렸다. 배경 `#0C2456`→`#2A6DB2` 대각 그라데이션과 오른쪽 위의 옅은 빛, 흰 축·감소 곡선(선 굵기 22px), 곡선 위 주황 점 `#E8771F`(흰 테두리)이다. 원형으로 잘리고 40~98px로 작게 보이므로 글자는 뺐다.
- `tools/render_brand.mjs`가 800×800 PNG(`youtube-profile-sielain.png`)를 만든다. JPEG 파일은 지웠다.

**검증**: Chrome으로 렌더한 결과 PNG 800×800, 635KB이다. 원형으로 잘라 400·98·40px로 줄인 미리보기에서 곡선·점이 보이고 화살표 끝이 원 안에 든다.

**남은 일**: 유튜브 스튜디오 → 맞춤설정 → 브랜딩에서 직접 올린다.

## 나레이션 화자 다양화: 말투 묶음 · 목소리 만들기 (2026-11-30)

**왜**: Qwen CustomVoice 내장 화자는 9명으로 고정이고, 아나운서 톤이나 굵고 신뢰감 있는 목소리가 없었다. 남성 화자는 모두 비한국어 원어민이라 억양도 섞인다.

**무엇** (무료·로컬, 기존 qwen-tts 0.1.1 그대로):
- **말투 묶음** `<화자>.<말투>`: 내장 화자에 기본 instruct를 붙인다(`narrate.py` `STYLES`: anchor·docu·lecture·calm, 영어 지시문). 장면의 말투 지시는 그 뒤에 더해진다. 화면 목록에는 고른 8개(`index.html` `PRESETS`)만 보여 준다.
- **목소리 만들기** `tools/voice_design.py`:
  - `preview`: VoiceDesign 모델(`Qwen3-TTS-12Hz-1.7B-VoiceDesign`, 4.2GB)이 설명대로 견본 문장을 후보 N개로 읽는다. 결과는 `~/.edu-video/voices/design/<시각>/`에 저장한다.
  - `save`: 고른 후보를 Base 모델 복제 프로필(`<이름>.pt`)로 저장한다. 견본 문장을 전사문으로 쓰는 ICL 방식이고, 시험 문장 `<이름>.test.wav`도 만든다.
  - VoiceDesign은 호출마다 다른 목소리를 뽑는다. 그래서 장면마다 직접 쓰지 않고 한 후보를 프로필로 굳혀 모든 장면을 같은 목소리로 읽는다.
- **화자 값 `voice:<이름>`**: customvoice 방식에서 장면별로 내장 화자와 섞어 쓴다. `narrate.py`는 CustomVoice·Base 모델을 필요할 때만 각각 한 번 불러온다. 내 목소리(`me`)도 같은 목록에 나온다.
- **Studio**:
  - 4단계 화자 목록을 기본 화자 / 말투 묶음 / 🎙 만든 목소리 세 묶음으로 나눴다.
  - '목소리 만들기' 카드: 예시 설명 4개, 후보 듣기, 저장(화면 이름 + 영문 이름), 기본 화자로 지정, 삭제를 넣었다. 삭제는 만든 목소리만 되고 내 목소리는 지워지지 않는다.
  - API: `/api/voice/design_preview`·`design_save`·`profile_delete`, 재생 경로 `/voices/...`(후보·시험 wav만 허용).
  - 화자 검증은 `SPEAKER_RE`로 통일했다.
- `setup_qwen_tts.sh`가 VoiceDesign 모델도 받는다.
- 견본 문장 칸에는 기본 문장(`voice_design.py` `TEST_LINE`과 같은 문장)을 값으로 미리 채운다. 처음엔 흐린 안내 글자라 비어 보였다.

**검증**:
- 같은 실행에서 `uncle_fu`·`uncle_fu.anchor`·`voice:me` 세 장면을 생성했다. Base 모델은 해당 장면에서만 불러왔다.
- 시험 서버(8799)에서 다음을 확인했다.
  - 설명 "40대 남성 뉴스 앵커. 낮고 굵으며…"로 후보 3개를 만드는 데 8초가 걸렸다.
  - 후보 3을 `anchor_m`으로 저장했다.
  - 재생 경로가 200을 돌려줬다.
  - 잘못된 화자 값, `me` 삭제, 다운로드 중 후보 만들기 요청은 거부됐다.
- 음높이(F0 중앙값, pyin)와 되읽기(faster-whisper small)를 측정했다.

  | 화자 | F0 | 되읽기 |
  |---|---|---|
  | uncle_fu | 223Hz | 정확 |
  | uncle_fu.anchor | 185Hz | 정확 |
  | 디자인 후보 1/2/3 | 157/143/116Hz | 정확 |
  | `voice:anchor_m` 다른 문장 3개 | 104/107/106Hz | 정확("신뢰성"→"실내성"은 `voice:me`도 같아 인식 모델 한계) |

- 화면을 Chrome 헤드리스로 캡처했다. 목록 세 묶음(9·8·2개)과 카드가 정상이었고 콘솔 오류는 없었다.
- 시험 때 바꾼 `config.local.json`과 강의 `lecture.json`은 원래대로 되돌렸다.

**남은 일**:
- 귀로 듣는 판단(억양 자연스러움)은 사용자가 해야 한다.
- `anchor_m`(남성 아나운서)은 시험으로 만든 목소리라 마음에 들지 않으면 지운다.
- 만든 목소리는 말이 조금 빠를 수 있다(초당 약 7음절). 필요하면 설명에 "천천히"를 넣는다.
- 같은 이름으로 다시 저장해도 캐시는 그대로라 그 장면은 '다시 생성'해야 바뀐다.

## Obsidian 볼트 연결: 원문 묶음 · 게시 기록 (2026-11-30)

**무엇·왜**: 주 2~3편을 볼트(khselect/obsidian)의 지식으로 만들고, 게시한 영상을 다시 볼트 Wiki에서 관리하려고 했다. Wiki는 원문을 줄인 정리본이라(부품수명분석 Wiki 6.6KB vs 원문 27.7KB) 대본 근거로는 부족하다. 그래서 Wiki를 목차·출처 지도로 쓰고, `sources`의 원문을 LLM 없이 그대로 묶는다. 원리·사용법은 [OBSIDIAN.md](OBSIDIAN.md).

- `tools/vault_source.py`: `candidates`(Wiki·기획 메모 후보, 원문 크기, 추천), `bundle`(source.md + vault.json), `publish`(Wiki/videos 페이지·원래 페이지 `## 영상`·Raw `wiki-updated`·index·log), `status`, `hub`(영상 허브 자동 영역). PyYAML 없이 frontmatter를 읽는다.
- Studio: 이 PC 설정 `vault_dir`. 1 원문 'Obsidian에서 가져오기' 카드(`vault_candidates`·`vault_bundle`, 빈 기획 칸 채움). 7 게시 승인 때 자동 기록, 'Obsidian Wiki 기록' 카드(`vault_publish`·`vault_hub`). 실패해도 게시 승인은 유지하고 알린다.
- 볼트(브랜치 `claude/determined-babbage-t036vl`): `CLAUDE.md`에 `Wiki/videos/`·`Raw/work/LectureStudio/`·`video` 형식·"5. 영상 순환", `영상-허브`, `_기획-템플릿.md`, index·log, 허브 역링크 2곳.
- 추천은 work·ai-tech·learning·culture만. personal·investment는 직접 고를 때 경고.

**검증**
- 실제 볼트에서 후보 Wiki 89쪽(짧은 링크 `[[노트 이름]]` 출처를 해석하기 전에는 82쪽). 부품수명분석 묶음 33.5KB(원문 5개), Simulator 노트의 쪼개진 제목 줄이 한 문단으로 합쳐짐.
- 볼트 사본 + 시험 서버(8799)로: 기획 메모 선택 → 묶음 작업 완료 → 2단계 칸 채움(템플릿 '예)' 값은 비움) → 가짜 렌더로 6·7단계 승인 → 영상 페이지·`## 영상` 절·Raw 5개 `wiki-updated`·index·log·허브 생성 → 원문 본문 수정 시 1·7단계 경고, 허브 '다시 만들 후보', 다시 기록 시 `status: 원문 변경`·`## 확인 필요` → 두 번 기록해도 index·역링크·log 중복 없음.
- 생성 파일 YAML 파싱(PyYAML), 볼트 `winname-check.py`·`pii-scan.py` 통과. 화면 JS `node --check`, Chrome 캡처에서 페이지 오류 0.
- **확인하지 않은 것**: 실제 영상 한 편을 이 경로로 제작·게시하지 않았다. 맥에서 볼트 그림 첨부(이 clone엔 없음)가 '그림 파일' 목록에 잡히는지, Obsidian 앱에서 영상 페이지·허브가 어떻게 보이는지 확인하지 않았다.

**남은 일**: 첫 실제 영상으로 순환 1회. 시청 반응(유튜브 통계)은 연결할 커넥터가 없어 Raw 메모 → ingest로만 받는다. 같은 시리즈의 `BUILD_KIT.md` 재사용은 별도 작업.

## 나레이션 생성 중 화자 표시 · 재시작 안내 (2026-11-30)

**왜**:
- 장면 화자를 바꾸고 '다시 생성'을 누르면, 끝날 때까지 행에 "만든 화자: 이전 화자"와 "화자 변경 → 생성 시 다시 만듦"이 그대로 남아 헷갈렸다.
- 사용자가 화자를 바꿔 다시 생성했는데 목소리가 그대로였다. 로그에 `--scene-speaker`가 없었고 `lecture.json`의 `scene_speakers`가 `{}`였다.
- 원인은 Studio 서버(11:08 시작)가 화자 기능을 넣기(14:34) 전 코드였던 것이다. 화면은 새 목록을 보여 줬지만, 옛 서버의 `set_voice`가 `sohee.anchor`·`voice:…` 같은 값을 규칙에 맞지 않는다며 말없이 버렸다.

**무엇**:
- **작업 중 표시**:
  - 서버가 나레이션 작업 정보에 이번에 만드는 장면과 각 장면의 화자(`scenes`), 로그에서 읽은 완료 장면(`made`)을 넣는다.
  - 화면은 대상 행을 `⏳ 만드는 중 · 새 화자`(이전 화자는 회색 보조 줄)로, 끝난 행은 `✓ 새로 만듦 · 새 화자`로 바꾼다. 장면이 하나 끝날 때마다 다시 그린다.
  - 생성 중에는 화자 선택·다시 생성·생성 버튼을 끈다. 생성 버튼에는 `생성 중 — n/m개 장면`을 표시한다.
- **대상 장면**: `narrate.py`는 `--force s01`이어도 바뀐 다른 장면을 함께 다시 만든다(트랙을 현재 설정에 맞춤). 그래서 대상은 누른 장면과 생성 계획의 바뀐 장면을 합친 것이다. '다시 생성'을 누를 때 함께 만들 장면 수를 알린다.
- **재시작 안내**: 서버가 시작할 때 `app.py`·`narrate.py` 수정 시각을 기억해 둔다(`code_stamp()`). 파일이 바뀌면 `/api/lectures`가 `restart_needed`를 돌려주고, 화면 맨 위에 "Studio 서버를 다시 시작하세요"를 고정해 띄운다.
- **말없이 버리지 않기**:
  - `set_voice`가 알 수 없는 장면 화자를 받으면 오류를 낸다.
  - 화면도 저장 뒤 값이 반영되지 않았으면 "저장되지 않았습니다 — 서버를 다시 시작"이라고 알린다.

**검증** (시험 서버 8799, 강의를 복사한 임시 프로젝트, Chrome 헤드리스):
- 수정 전: 다시 생성 중에도 행이 `만든 화자: clone` + 빨간 배지 그대로인 것을 재현했다.
- 수정 후: 생성 중에는 `⏳ 만드는 중 · 🎙 남성 아나운서` / `이전 화자: clone`, 버튼은 `생성 중 — 0/1개 장면`으로 나왔다. 끝난 뒤에는 `만든 화자: 🎙 남성 아나운서`로 정상 표시됐다.
- 명령에 `--scene-speaker s01=voice:anchor_m --force s01`이 들어갔고 `1 made, 48 cached`였다. s01 음높이는 144Hz(aiden)에서 101Hz로 바뀌었다.
- `restart_needed`는 방금 시작한 서버에서 False, `narrate.py` 수정 후 True였다. `bad.speaker.x`는 "알 수 없는 화자" 오류로 거부됐다.

**남은 일**:
- 실행 중인 Studio를 재시작해야 이번 기능과 화자 기능이 모두 적용된다.
- 실제 강의 `Lecture_Studio_화면별사용법`의 s01은 aiden으로 만들어진 상태라, 재시작 뒤 화자를 다시 골라 생성해야 한다.

## 설정 창 닫기 버튼 (2026-11-30)

**왜**: '프로젝트 · 설정' 창(`?settings=1` 팝업)의 이 PC 설정에는 저장 버튼만 있어서, 설정을 마친 뒤 창을 닫으려면 브라우저 창을 직접 닫아야 했다.

**무엇** (`studio/index.html`):
- 설정 창 상단 오른쪽에 **닫기 ✕**, 이 PC 설정 아래에 **저장하고 닫기**·**닫기**를 추가했다. 작업 화면에서는 보이지 않는다(`.settings-window`일 때만 표시).
- `closeSettings(save)`: 작업 화면 창에 초점을 돌려주고 `window.close()`. 주소를 직접 입력해 연 창은 스크립트로 닫을 수 없으므로 작업 화면(`/`)으로 이동한다.
- 저장 안 한 변경 확인: 불러오거나 저장한 시점의 칸 값(`cfgSaved`)과 비교(`cfgDirty()`). 고르는 즉시 저장되는 방식·기본 화자(`setDefault`)는 그 칸만 저장된 값으로 갱신해 잘못 묻지 않게 했다. 저장 필드 목록은 `CFG_KEYS` 하나로 합쳤다.

**검증** (실행 중인 Studio 8765, 헤드리스 Chrome으로 작업 화면에서 팝업을 열어):
- 작업 화면에는 닫기 버튼이 숨겨지고, 팝업에는 상단 닫기와 `저장 / 저장하고 닫기 / 닫기`가 보였다. 변경이 없으면 바로 닫혔다.
- 칸을 고친 뒤 닫기에서 확인 창이 떴고, 취소하면 그대로 남았으며, 확인하면 닫혔다.
- 저장하고 닫기는 확인 창 없이 닫혔다(시험에선 저장 함수를 가짜로 바꿔 `config.local.json`이 바뀌지 않은 것을 확인).
- 직접 연 `?settings=1` 창은 작업 화면 주소로 이동했다. 페이지 오류 0.

**남은 일**: 없음.

## Obsidian Raw 노트 직접 고르기 · 볼트 경로 보정 (2026-11-30)

**왜**:
- 머신러닝 시리즈(`Raw/learning/머신러닝`의 노트 11개)를 편마다 노트 하나씩 영상으로 만들려 한다. 그런데 기존 가져오기는 Wiki 페이지·기획 메모만 고를 수 있었고, Wiki 후보 94개는 너무 넓었다.
- 그래서 사용자가 이 PC 설정의 볼트 폴더 칸에 노트 파일 경로를 넣었다. 그러자 1단계 '후보 불러오기'가 "볼트 폴더(Wiki/ 가 있는 폴더)를 먼저 지정하세요" 오류를 냈다.

**무엇**:
- `tools/vault_source.py`
  - `find_root()`: 볼트 안의 노트·하위 폴더 경로에서 위로 올라가며 `Wiki/`가 있는 폴더를 찾는다. `Vault()`와 `--vault`가 이를 쓴다.
  - `browse --folder`: Raw·AppleNotes 폴더 한 단계를 보여 준다. 하위 폴더(노트 수)와 노트(크기, 적정 여부, 제목, 첫 문단, 이 노트로 게시한 영상)를 돌려준다. 노트는 앞 번호 기호(⓪ ① ❶ …)를 숫자로 보고 정렬한다.
  - `bundle --notes`: 고른 노트를 Wiki 없이 순서대로 '원문 n' 절로 묶는다. `vault.json`에는 `kind: raw`와 `notes`를 남긴다.
  - 게시 기록: 영상 페이지에 `raw-note:`, '만든 곳: Raw 노트', log 문구를 남긴다. `video_index`가 `raw-note`로 노트와 영상을 연결한다.
  - `note_title()`: 제목은 본문 첫 줄이 `#` 제목일 때만 쓴다. 이 노트들은 중간에 출력 결과가 `#`로 들어 있어 '268 rows × 2 columns'가 제목이 되던 문제가 있었다. 아니면 파일 이름에서 번호를 뺀 것을 쓴다. `first_paragraph()`는 글자가 8개 미만인 문단(구분선 등)과 `#` 줄을 건너뛴다.
- `studio/app.py`
  - `vault_dir()`가 노트·하위 폴더 경로도 받는다.
  - 설정을 저장할 때 `normalize_vault()`가 볼트 칸을 볼트 폴더로 고치고, 그 폴더를 새 설정 `vault_folder`(Raw 노트 기본 폴더)로 옮긴 뒤 안내 문구를 돌려준다.
  - 새 작업 `vault_browse`를 추가했다(볼트 밖 경로는 거부). 노트마다 그 노트를 원문으로 쓰는 다른 프로젝트도 표시한다(`vault_used()`).
  - `vault_bundle`이 `notes`를 받는다. Raw·AppleNotes의 `.md`만, 1~20개까지 받는다.
- `studio/index.html`
  - 이 PC 설정에 'Raw 노트 기본 폴더' 칸을 추가했다. 저장 안내를 표시하고, 서버가 고친 값을 칸에 다시 채운다.
  - 1단계 카드에 **Raw 노트 고르기**를 추가했다. 경로 이동, 폴더 버튼, 체크 목록, '영상 있음'·'다른 프로젝트' 배지, **선택한 노트로 원문 만들기 (n개 · KB)** 버튼으로 이뤄진다. 이미 Raw 노트로 만든 프로젝트는 그 폴더와 선택을 다시 보여 준다. 프로젝트를 바꾸면 선택을 초기화한다.

**검증**:
- CLI(실제 볼트, 읽기만):
  - `--vault`에 노트 파일 경로를 줘도 볼트를 찾았다.
  - 머신러닝 폴더 노트 11개가 번호 순으로 나왔고, 제목·첫 문단도 정상이었다.
  - `Wiki`나 `Raw/../..` 폴더는 거부했다.
  - 기존 `candidates`는 Wiki 페이지 94개로 그대로였다.
- 시험 서버(8799)와 임시 프로젝트(설정 파일은 백업했다가 원래대로 되돌림):
  - 잘못 저장된 지금 설정으로도 후보 불러오기가 동작했고, Raw 고르기는 `Raw/learning/머신러닝`부터 열렸다.
  - 설정을 저장하면 볼트 칸은 `/Users/sielain/Obsidian`, 기본 폴더는 `Raw/learning/머신러닝`이 되고 안내 문구가 돌아왔다.
  - 잘못된 노트 경로는 거부했다.
- 헤드리스 Chrome:
  - 프리뷰 노트를 체크하자 버튼이 `(1개 · 21KB)`로 바뀌었다. 위 폴더로 갔다 돌아와도 선택이 유지됐다.
  - 원문 만들기 결과는 `kind raw`, 원문 21,176B에서 묶음 20,795B, 그림 5개였다. 핵심 아이디어는 노트 첫 문단으로 채워졌다. 페이지 오류는 0이었다.
- 가짜 볼트에서 게시 기록:
  - 영상 페이지에 `raw-note:`가 남았고, 노트 `wiki-updated`, index, log도 갱신됐다.
  - 다시 고르기에서 그 노트에 `videos: [video-demo]`가 붙었다.

**남은 일**:
- 실제 설정(`studio/config.local.json`)은 아직 노트 경로 그대로다. 이 PC 설정에서 한 번 **저장**하면 볼트 폴더와 기본 폴더로 나뉜다. 저장하지 않아도 동작은 한다.
- 실제 시리즈 한 편을 이 경로로 끝까지 제작·게시하지는 않았다.

## 썸네일 정보형 기본 디자인 · 참고 이미지 실제 첨부 (2026-12-01)

**왜**:
- 7 게시의 썸네일 시안이 단조로웠다. 영상 스타일(검은 배경)을 그대로 따랐고, 프롬프트가 '초점 하나 · 요소 3개 이하 · 큰 글자'를 요구했기 때문이다.
- 사용자가 이전 영상의 썸네일(`썸네일_B_가용도94형.png`)을 참고 이미지로 넣고 다시 만들었다. 그래도 같은 느낌의 시안만 나와서, 새 이미지가 생성되지 않은 것처럼 보였다.

**원인** (`머신러닝 프리뷰` 작업 로그):
- 두 번째 실행도 PNG 를 새로 만들기는 했다(문구가 1차와 다름).
- 그러나 Codex 는 참고 이미지를 `base64`로 뽑아 보려 했을 뿐 그림을 보지 못했다. `make_thumb`가 `generation_cmd(images=)`를 쓰지 않아 이미지를 첨부하지 않은 것이 원인이다.
- 그래서 결과가 1차와 같은 검은 배경·큰 글자 시안이었다.

**참고 썸네일 분석** (1920×1080, PIL 로 색 측정):
- 배경 `#F3F6F8`, 왼쪽 띠·핵심 수치·곡선은 주색 `#0E7C7B`. 제목 1줄·태그는 남색 `#14213D`. 제목 2줄·핵심 점은 강조색 `#D9622B`(이 두 곳에만).
- 위계:
  1. 핵심 수치(94%)와 그 뜻 한 줄
  2. 두 줄 제목(상황 → 결론)
  3. 실제 데이터 곡선 + 강조 점 · 점선 · 설명
  4. 평면 2색 전동차 아이콘 + 기준선
  5. 분야 태그 3개 · 시리즈 한 줄

**무엇**:
- `studio/thumb/template-info.html`·`.png`: 위 분석을 1280×720 뼈대로 옮겼다.
  - 예시 내용은 중립적인 머신러닝 검증 정확도이고, 칸마다 역할 주석을 달았다.
  - 시리즈 줄은 재생시간 자리를 피해 왼쪽 아래에 둔다.
  - Pretendard(OFL)는 `studio/thumb/fonts/`에 두고, 생성 때 `thumbnail/fonts/`로 복사한다. CDN 없이 캡처된다.
- `prompt_thumb()`:
  - 기본 디자인을 이 템플릿으로 바꿨다(어두운 영상이어도 밝게).
  - 먼저 원문·장면에서 실제 수치·결론·데이터 모양·주제 사물을 뽑게 하고, 없는 숫자는 금지한다.
  - A 수치+그림 / B 두 줄 제목 중심 / C 소재 그림 중심으로 나눈다.
  - 사용자 스타일 입력과 참고 썸네일은 기본 디자인보다 우선한다. 렌더 프레임은 배경이 아니라 자료 확인용으로 쓴다.
- `make_thumb`:
  - 템플릿 PNG, 참고 썸네일(최대 4장), 프레임(6장)을 `--image`로 첨부한다. Claude 는 지금처럼 Read 로 본다.
  - 시안 HTML 이 이번 실행에서 새로 쓰이지 않았으면 캡처하지 않고 작업 실패로 알린다.
- 화면:
  - 설명과 칸 이름을 바꿨다: 정보형 링크(`/studio-thumb/template-info.png`), '제목 문구', '참고할 렌더 프레임'.
  - 게시 화면에서 ⌘V 로 참고 썸네일을 붙여넣을 수 있다(글 입력 칸 안은 제외). 파일 이름은 `붙여넣기-YYYYMMDD-HHMMSS.png`.

**검증**:
- 실제 생성: `머신러닝 프리뷰`를 복사한 임시 프로젝트, 시험 서버 8799, Codex 1회(약 2분, 55k 토큰).
  - 명령에 이미지 8장이 첨부됐다.
  - 세 시안 모두 밝은 정보형으로 나왔다. A '5만 km' + 회귀 그래프와 예측점, B 두 줄 제목 + 1,500만 원 배지, C 자동차 그림 + 설명선.
  - 시안의 수치(5만 km · 1,500 · 1,550 · 50만 · 1,800/1,400)는 모두 `scenes.json`·`source.md`에 있는 값이었다.
- 실패 처리: 생성 명령을 아무것도 쓰지 않는 `/usr/bin/true`로 바꿔 돌렸다. 작업은 `failed`("HTML이 새로 만들어지지 않았습니다")로 끝났고, 기존 PNG 는 바뀌지 않았다.
- 헤드리스 Chrome:
  - 글 입력 칸 안에서 붙여넣으면 업로드하지 않았다.
  - 페이지에서 붙여넣으면 참고 이미지가 추가되고 안내 문구가 떴다.
  - 정보형 링크는 200, 페이지 오류는 0.

**남은 일**:
- 실제 `머신러닝 프리뷰` 프로젝트는 아직 옛 시안이다. 7 게시에서 '시안 3개 다시 만들기'를 누르면 새 기본 디자인으로 만든다.
- Claude 로 만드는 경우는 이번에 실행해 보지 않았다(같은 프롬프트, 이미지는 Read 로 봄).

## 심플 그린 v.3 · 품질 우선 기본값 (2026-12-02)

**왜** (사용자 렌더 검수, 전동차 강의):
- v.2 카드 + Codex 25장면 묶음 + 견본 그림 첫 묶음만으로 만든 렌더가 v007(12-01, v.1 카드 · 8장면 묶음 · 그림 매 묶음) 대비 그림·모션그래픽·수치 표현의 정밀도가 떨어졌다. 토큰은 줄었지만 자료 품질이 최우선이다.
- 화면은 v.1 의 왼쪽 큰 글자(수치·두 줄 제목·태그)가 시각·심미적으로 낫고, 하단 자막이 불필요하다.

**무엇**:
- `studio/styles/updates/simple-green-v3/`: v.1 SKILL·카드에서 시작해 ① 하단 자막 기본 끔(옵션 기본 off, 5절 자막 구역 '기본 끔') ② v.2 의 글자 잘림 방지만 남김(카메라 끝 상태에서 라벨이 자기 구역 40px 안, 13절 DOM 검사, 11절 금지) ③ 바탕 선은 시리즈 표기 앞에서 끝. 견본 scene-A·B 는 v.1 견본에서 자막을 지우고 시리즈 표기 뒤 바탕 선을 정리. `install.sh` 는 지금 규칙·견본을 `before-v3/` 에 백업하고 v.2 견본 HTML 을 지운다. 합본 `simple-green-rules-v3.md`. v.2 폴더는 삭제(기록은 git).
- 저장소의 `studio/styles/simple-green.json` 을 v.3 으로. USAGE 견본 그림 교체.
- 기본값 품질 우선: `codex_build_batch` 25 → 8, `ref_images_every_batch` 끔 → 켬. `config_version` 3 이전 때 옛 기본값(25·끔)으로 저장된 칸만 지워 새 기본값을 쓴다(직접 고른 값은 유지). 버튼 '권장값으로 (품질 우선)', 체크박스도 채움. 첫 묶음이 모든 장면 형태의 키트를 만드는 규칙은 유지.
- 기존 강의에 저장된 스타일 옵션은 사용자가 직접 고른 값이므로 카드 기본값만으로 덮어쓰지 않는다. 이번 전동차 강의는 v.3 적용에 맞춰 `lecture.json`의 `visual_style.options.captions`를 명시적으로 `off`로 바꿨다. 생성기가 이전 묶음의 자막 노드를 남겨도 다음 묶음 완료 후 `green.css`에 자막 끔 보호 규칙을 덧붙여 화면 결과를 옵션과 일치시킨다.
- 토큰 한도에서 s56 뒤 멈춘 전동차 작업은 마지막 제작 기록만 `captions: on`으로 남아 `아직 안 만든 장면 제작(19)`도 전체 재제작 안내를 냈다. s01–s56을 버리지 않고 기존 화면의 자막을 CSS로 끈 뒤 `visual_inputs_built.simple-green.options`를 현재 v.3 옵션(`captions: off`)과 맞췄다. Studio 재시작 후 `full_reason`이 사라지고 s57–s75 19장면 이어 제작 상태가 확인됐다.

**검증**: 설정 이전 세 경우(옛 기본값 → 8·켬, 직접 12 → 유지, 빈 설정 → 기본값). 설치 스크립트를 v.2 가 깔린 사본에서 실행(백업·교체·HTML 삭제·카드 이름 v.3). 파이썬 컴파일·화면 JS 문법 통과. **실제 렌더로 v007 수준인지는 아직 확인하지 않았다.**

## 심플 그린 v.3 관통 주황 점 대상 추적 (2026-12-04)

**문제** — 심플 블랙 v.2는 나레이션 CUES의 `target`을 따라 관통 점이 화면 대상 사이를 이동하는데, 그린 v.3은 바탕 꺾은선의 꼭짓점을 따라 장면을 잇는 설명이 강해 장면 안에서는 점이 한 위치에 멈춰 있을 수 있었다. 바탕 경로와 실제 대상 포인터의 역할을 분리했다.

**개선**

- 그린 v.3의 `CUES.target`을 실제 장면 DOM ID 또는 `data-dot-target`으로 규정했다. 큰 수치·그래프 핵심점·사물 부품·설명선·태그·결론 줄 등 나레이션이 가리키는 대상의 안전 앵커를 1920×1080 루트 좌표로 변환해 주황 점이 이동한다. 텍스트는 좌측 상단 바깥, 도형은 명시한 중심을 사용한다.
- 단어 시작 −0.3~+0.1초 안에 도착하고 발화가 끝날 때까지 유지한다. 다음 큐가 있으면 이전 위치로 돌아가지 않고 다음 대상까지 `DOT_MOVE`로 이어서 움직이며, 글자·수치 위를 가로지르면 빈 공간 경유점을 둔다.
- 카드 주의 문구와 합격 조건에 대상 ID 존재, 도착 오차 24px 이하, 대상이 2개 이상인 장면에서 실제 이동 여부를 추가했다. 바탕 데이터 선은 장면 사이 연결에만 사용한다.

**검증** — 추적 가능한 규칙·카드 JSON과 런타임 `video-skills/simple-green/`을 동기화하고 JSON 파싱·`cmp`·`git diff --check`를 확인했다. 실제 장면 재생성·렌더는 아직 실행하지 않았다.

## 이미지 에셋·모션그래픽 충돌 방지 (2026-12-04)

**원인** — `AI 영상학습 1강`의 s01은 생성 자산 `support-console.svg` 안에 이미 상담 말풍선이 있었는데, 장면 코드도 `customer-bubble`·`journey`·화살표를 별도로 그렸다. s01만 이미지와 코드 도식을 같은 장면에서 함께 사용해 한 번의 중복·겹침이 발생했다. z-index가 낮아서 생긴 문제가 아니라 두 표현의 역할과 영역을 분리하지 않은 문제다.

**방지 규칙**

- 생성 이미지·SVG는 주제 사물·질감만 담당하고, 말풍선·UI·버튼·화살표·축·그래프·라벨·문자는 코드가 담당한다. 이미지 프롬프트에 `no text, no labels, no UI, no arrows, no diagram, no speech bubble`을 넣는다.
- 내부 그래픽이 있는 원문 그림은 `source-figure` 하나로 취급해 같은 영역에 새 모션그래픽을 추가하지 않는다.
- `.asset-layer`와 `.motion-layer`를 분리하고 카메라·등장·이동 후 `getBoundingClientRect()`/SVG bbox로 화면 사각형을 검사한다. 시작·중간·끝·카메라 끝 상태에서 32px 안전 간격을 지키며, 겹침을 z-index나 opacity로 숨기지 않는다.

**반영 파일** — 공통 [motion-rules.md](../.claude/skills/edu-video/references/motion-rules.md), 심플 그린 v.3·심플 블랙 v.2 스킬/카드/합본 규칙과 사용법 문서에 규칙·QA 기준을 추가했다. 실제 s01 재생성은 아직 실행하지 않았다.

## 심플 블랙 v.2 신규 카드 · 자막 공간 확장 (2026-12-02)

**왜** — 기존 심플 블랙 화면은 선·점·글자 중심이라 수치와 사물의 크기, 화면 밀도가 낮았다. 심플 그린 v.3에서 확인한 왼쪽 정보 열·오른쪽 시각화·카메라 끝 상태 검사 품질을 짙은 톤에서도 유지하고, S56처럼 자막이 빠진 경우 남는 하단 공간을 읽기 영역으로 회수할 필요가 있었다.

**무엇**

- `studio/styles/simple-black-v2.json`을 기존 `studio/styles/style.json`과 별도의 신규 카드로 추가했다. 기존 카드와 그 작업 폴더는 삭제·변경하지 않는다.
- `video-skills/simple-black-v2/SKILL.md`에 거의 검정 바탕(`#050607`), 흰 제목, 네온 초록 단일 강조, 흐린 데이터 선, 평면 2색 사물과 v.3 수준의 CUES·카메라·검수 규칙을 적었다.
- 자막 기본값은 `off`다. off일 때는 하단 자막 구역을 예약하지 않고 기준선 `y=985`, 콘텐츠 안전선 약 `y=930`까지 그래프·사물·태그를 확장한다. 자막을 켠 경우에만 `930–1026px`을 사용한다.
- `studio/styles/updates/simple-black-v2/`에 카드·스킬·1920×1080 견본·지하철 전동차 SVG·합본 `simple-black-rules-v2.md`·설치 스크립트를 함께 보관했다. `sh studio/styles/updates/simple-black-v2/install.sh`로 다른 환경에도 설치할 수 있다.

**검증** — 카드 JSON 파싱, 견본 PNG(1920×1080·약 328KB), 설치 파일과 기존 카드 보존을 확인했다. 실제 장면 제작·렌더 품질은 사용자가 신규 카드로 일부 장면을 확인한 뒤 판단할 예정이다.

## 자막 off 효율화 · 지하철 전동차 그림 규칙 (2026-12-02)

**왜** — 심플 그린 v.3과 신규 심플 블랙 v.2는 하단 자막을 기본으로 끄고 그 공간을 화면 요소에 돌려준다. 자막 출력은 줄지만, 묶음과 참고 그림을 동시에 줄이면 이전처럼 이미지·모션·수치 정밀도가 떨어질 수 있다. 또 차량이 자동차처럼 보이면 철도 자료의 의미와 장면 간 일관성이 약해진다.

**무엇**

- 토큰 절감은 자막을 끈 상태에서 자막 DOM·자막 타이밍·자막 검수 출력을 만들지 않는 것과, 첫 키트에서 만든 차량 자산을 모든 묶음이 재사용하는 방식으로 정리했다.
- `docs/TOKEN_SAVING.md`에 기준 설정(묶음 8·그림 매 묶음)에서 시작해 `ref_images_every_batch`만 끄고, 그 다음에만 묶음 10~12를 시험하는 비교 순서를 기록했다. 품질과 토큰을 한 번에 바꾸지 않는다.
- 그린 v.3·블랙 v.2 SKILL.md에 자료의 차량은 자동차가 아닌 **현대식 지하철 전동차**로 만들도록 추가했다. 대표 1량의 전면 운전실 창·큰 창문·출입문·낮은 지붕 설비를 평면 면으로 표현하고, `subway-train.svg` 또는 PNG를 첫 키트에서 한 번만 생성해 재사용한다.
- 얇은 선·점만 있는 차량을 금지하고 차체·창·문·지붕 설비의 채운 면과 실루엣 대비를 요구해 블랙 카드의 차량 가독성을 높였다.
- 장면 묶음 완료 후에도 자막 옵션을 강제하도록 `app.py`에 블랙 v.2 CSS 보호 규칙을 추가하고, 그린 v.3 호출은 옵션 문자열을 정확히 전달하도록 보정했다. 자막 off일 때 생성기가 남긴 `.caption`이 화면 하단 확장 영역을 다시 차지하지 않는다.

**검증** — 런타임 스킬과 추적 가능한 v.3/v.2 업데이트 스킬의 규칙을 일치시켰다. 실제 차량 재생성·렌더 품질은 신규 규칙으로 일부 장면을 제작한 뒤 확인할 예정이다.

## 잔잔한 피아노 배경음악 검색 버튼 세분화 (2026-12-02)

**왜** — `piano`, `lofi`, `acoustic`, `electronic`처럼 넓은 검색어는 강의의 잔잔하고 밝은 분위기와 맞지 않는 결과가 섞이고, 짧은 음원이 반복될 때 배경음악의 루프가 쉽게 드러났다.

**무엇** — 기존 `gentle piano instrumental loop`, `bright piano instrumental`처럼 단어를 너무 많이 묶은 검색어를 `piano loop`, `piano melody`, `ambient piano`, `soft piano`로 넓혔다. 공개 검색 결과에서 현재 각각 12건이 반환되는 것을 확인했다. 강의에 사용할 수 있는 `ambient instrumental`, `calm instrumental`, `soft instrumental`, `background instrumental` 버튼도 추가했다. 모든 추천 버튼은 10초 이상 필터를 유지하고, 결과 목록에 실제 검색 건수와 10건 미만 경고를 표시한다.

**검증** — 공개 Openverse 검색에서 추천 검색어 12개 모두 10건 이상을 확인했다. `app.py` 컴파일·음악 카탈로그 Python 문법·JavaScript 구문·문서 diff 검사를 통과했다. Openverse 4개 피아노 검색어와 4개 인스트루멘털 검색어를 Studio 서비스에서 다시 확인했다.

## 지하철 전동차 SVG 단순화 (2026-12-02)

**왜** — 이전 기준 SVG는 연결 차량·문·창·지붕 설비·바퀴를 모두 세밀하게 넣어 심플 블랙 카드의 정보 밀도와 맞지 않았다.

**무엇** — 그린·블랙의 기준 차량을 대표 1량 평면 실루엣으로 교체했다. 전면 운전실 창, 큰 창문 3개, 출입문 2개, 낮은 지붕 설비 블록, 바퀴만 남겨 작은 화면에서도 지하철 차량임을 알아볼 수 있게 했다. 검정·그린 팔레트는 각각 유지했다.

**검증** — 두 SVG를 런타임 스킬 폴더와 업데이트 폴더에 동기화하고 XML 파싱을 확인했다. 실제 장면 재생성·렌더는 아직 실행하지 않았다.

## 심플 그린 v.2: 그림 한 판 + 자막 (2026-12-01)

> 2026-12-02 폐기: 렌더 검수에서 정밀도가 떨어지고, 사용자가 v.1 의 왼쪽 큰 글자를 선호해 v.3 으로 교체했다.


**왜** (사용자 검수, 전동차 부품 유지관리 효율화 장면):
- 이분할(배치 A·C)의 왼쪽 글자 열(큰 수치·두 줄 제목·태그)이 아래 자막과 내용이 겹쳤다. 그 열이 화면 절반을 차지해 오른쪽 그림이 작게 나왔다.
- 몇몇 장면에서 글자가 잘렸다(예: '교체 기록 검수'의 '고장 교체'·'예방 교체' 라벨 앞이 화면 밖). 카메라 pan −4%·key-zoom 1.12 의 끝 상태를 검사하지 않았다.
- 상하 분할(배치 B)에서 61% 가 위쪽 제목·그래프 라벨·자막에 세 번 나와 산만했다.

**무엇** — `studio/styles/updates/simple-green-v2/` (스킬 폴더와 카드는 git 에서 빠져 있어, 교체할 파일과 설치 스크립트를 저장소에 둠):
- `SKILL.md` v.2: 5절에 그림 구역(x 120–1800, y 150–870)·글자 안전 구역(x 200–1720, y 170–860)·화면 글자 표(라벨 12자 이내, 값 라벨, 그래프가 없을 때만 수치 배지)·중복 금지. 배치 A/B/C 를 그림 모양으로 다시 정의(키는 그대로). 카메라 여유 규칙(끝 상태에서 라벨이 안전 구역 안, 넘치면 줌 1.06). 8절 L1·L2·L3 반응을 그림 요소로(L2 = 값 라벨 카운트업, L3 = 결론 그림 요소만 남김). 9·10·11절, 효과 사양표(큰 수치·두 줄 제목·태그 행은 취소선과 이유), FX(`PIC_*`·`TXT_*`·라벨 크기), 13절에 글자 중복·그림 크기·글자 잘림(DOM 검사) 합격 조건. 바탕 선은 시리즈 표기 자리 앞에서 끝냄.
- `simple-green.json` v.2: 이름 '심플 그린 화면 연출 (v.2)', 요약·주의, 프롬프트(화면 글자 규칙·카메라 끝 상태 검사), 구성표 메모, 배치 선택지 이름, '제목 2줄 · 큰 수치' 칸 → '화면 핵심 (그림 라벨 · 강조 수치 하나 — 문장 아님)'. 치환자·옵션 키는 v.1 과 같다.
- `reference/scene-A`·`scene-B`(.html·.png): 사용자 화면 두 장면(s44 위험 순 61%, s31 닫힘 시간·모터 전류)을 v.2 규칙으로 다시 그린 견본. USAGE 그림도 이것으로 바꿈.
- `install.sh`: v.1 카드·스킬·견본을 `video-skills/simple-green/v1-backup/` 에 한 번 백업하고 v.2 로 교체.
- `simple-green-rules-v2.md`: Studio '규칙 내려받기'와 같은 형식의 합본(프롬프트·카드·SKILL·motion-rules).

**검증**:
- 합본 md 안의 카드 JSON·SKILL 이 개별 파일과 같음, JSON 파싱, v.1 대비 새 치환자 없음·옵션 키 동일.
- 견본 두 장을 Chrome 1920×1080 으로 렌더하고 모든 글자 상자가 화면 안인지 DOM 으로 검사(잘림 0). 첫 렌더에서 바탕 선이 시리즈 표기 뒤를 지나는 겹침을 찾아 규칙에 넣고 고침.
- 설치 스크립트를 임시 사본에서 두 번 실행: v.1 백업이 처음 것으로 남고 카드 이름이 v.2 로 바뀜.
- **확인하지 않은 것**: v.2 로 실제 장면을 만들지 않았다. 맥에 설치하고 5단계 제작 → 6단계 검수로 확인해야 한다.

## 영상 스타일 '심플 그린 화면 연출' 카드 (2026-12-01)

**왜**:
- '심플 블랙 대비 화면 연출' 카드로 만든 장면은 그림이 선 2~3px·점·글자뿐이었다(채운 면 금지 규칙). 그래서 단조롭고 심미감이 떨어졌다.
- 사용자가 썸네일 시안 2장(정보형)의 배경·색·구성을 장면에도 반영한 밝은 톤 카드를 요청했다. 기존 카드는 그대로 둔다.

**무엇**:
- `video-skills/simple-green/SKILL.md`(git 제외, 기존 스킬과 같은 자리)
  - 심플 블랙의 연출 문법은 그대로 잇는다: 강조 L1~L3·예산, 단어 시각, 카메라 5종, 전환 3종, 관통 점, CUES, 합격 조건.
  - 생김새는 썸네일 정보형으로 바꾼다.
    - 색(PIL 측정): `#F3F6F8` 바탕, 청록 `#0E7C7B`(4.6:1), 남색 `#14213D`(14.7:1), 주황 `#CA5524`(4.0:1 → 굵은 28px 이상과 점·선에만).
    - 고정 요소: 왼쪽 띠, 오른쪽 위 시리즈, 기준선 y 890, 자막 930–1026.
    - 배치 A/B/C, 평면 2색 사물, 원문 값만 쓰는 그래프, 주황 핵심 점·점선 설명, 분야 태그.
  - 관통 요소는 주황 점(흰 테두리)이다. 옅은 바탕 선을 따라가다 그 장면 그래프의 핵심 점이 된다.
  - FX 상수, 효과 사양표, 금지 패턴(어두운 면·그라데이션·그림자·주황 2곳·회색 글자·겹침), 13절 합격 조건(주황 면적 ≤ 3%, 숫자 출처 대조)을 갖춘다.
  - `fonts/`에 Pretendard(작업 폴더로 `cp -R`)를 두었다.
  - `reference/`에는 썸네일 2장과 장면 정지 견본 `scene-A`·`scene-B`(.html·.png, 1920×1080)를 두었다.
- `studio/styles/simple-green.json`(새 카드, 강의 동영상)
  - 옵션: 주색·강조색·시리즈 표기·자막·바탕 데이터 선(faint/off)·사물 그림(svg/local)·강조 타이밍·음악.
  - 구성표에 **배치** 칸을 추가했다. 장면 형태로 기본값이 정해진다(axis·cycle·source-figure→B, transform→C, 나머지 A). 마지막 장면 카메라는 pull-out.
  - `images`: 견본 2장, 썸네일 2장, 정보형 템플릿.
- `studio/app.py`
  - `style_images()`: 카드의 `images`(최대 6장)를 장면 제작 때 Codex에 `--image`로 첨부한다(Claude 는 prompt 대로 Read). `SCHEMA.md`에 `images` 행을 추가했다.
  - `_plan_default`: `last` 값을 `map`보다 먼저 본다. 전엔 map 이 있는 칸에서 '마지막 장면 pull-out'이 적용되지 않았다. `last`와 `map`을 함께 쓰는 기존 카드는 없어 다른 카드에는 영향이 없다.

**검증**:
- 카드 로드와 계산:
  - `/api/styles` 강의 동영상 목록에 '심플 그린 화면 연출'이 '심플 블랙 대비 화면 연출'과 함께 나왔다.
  - '머신러닝 프리뷰'에 이 카드를 가정해 계산했다(저장 안 함). 옵션 기본값 8개가 나오고 프롬프트 치환자는 모두 채워졌다. 첨부 이미지 5장, 구성표 32행(배치 B 13·A 13·C 5, 첫 push-in·마지막 pull-out)도 확인했다.
- 정지 견본을 Chrome 1920×1080 으로 캡처했다(글꼴 3종 로드).
  - 첫 캡처의 배치 A에서 겹침 세 가지가 나왔다: 큰 수치가 그래프 구역으로 넘침, 설명 라벨이 점선에 걸침, 바탕 선이 수치 뒤를 지남.
  - 이를 SKILL.md 규칙(수치 폭 계산, 라벨 아래 가로선, 바탕 선은 맨 위 띠)으로 넣고 견본을 고쳐 다시 확인했다.

**남은 일**:
- 이 카드로 실제 장면을 아직 만들지 않았다. 5단계에서 카드를 고르고 제작한 뒤 6단계 렌더 검수로 움직임 값(설계값)을 조정한다. 강의의 스타일을 바꾸면 5단계부터 다시 승인해야 한다.
- `video-skills/`는 git 에서 빠져 있다. 다른 기기(맥미니)에는 스킬 폴더를 따로 옮겨야 카드가 동작한다.

## 모든 스타일 카드 삭제 가능 (2026-12-01)

**왜**: 5단계 '영상 형태와 스타일'에서 가져온 스킬 카드만 지울 수 있었고, 기본 제공 7개(`BUILTIN_STYLE_IDS`)와 edu-video 엔진 카드는 지울 수 없었다. 사용자가 모든 카드를 지울 수 있게 해 달라고 했다.

**무엇** (`studio/app.py`, `studio/index.html`):
- 모든 카드를 `deletable: true`로 바꿨다. 기본 제공 카드인지는 `builtin`으로 따로 표시한다(확인 창에 git 복구 명령을 보여 줌).
- `delete_style()`:
  - **사용 중 검사**는 `lecture_style()` 결과로 한다. 그래서 스타일을 고르지 않아 기본 카드(edu-video)를 쓰는 강의도 사용 중으로 잡는다. 전에는 `visual_style.id`만 봤다.
  - **스킬 폴더 처리**: 지우는 조건은 셋이다. skill 엔진이고, `video-skills/` 아래에 있고, 다른 카드가 같은 폴더를 쓰지 않아야 한다. edu-video·edu-html·ai-motion 이 함께 쓰는 `.claude/skills/edu-video`는 남긴다. 결과의 `skill_removed`로 알린다.
- `lecture_style()`: 기본 카드까지 지워졌을 때의 대체 순서를 정했다. 고른 카드 → 기본 카드 → 남은 강의 카드 → 남은 아무 카드 → 최소 기본값.
- 화면: 확인 창 문구(지워지는 것과 남는 것, git 복구)와 결과 안내 문구를 바꿨다.

**검증**:
- 임시 폴더 사본(카드 9개, 강의 2개)으로 네 경우를 확인했다.
  - edu-html: 삭제됐고, 공용 스킬은 남았다.
  - simple-green: 카드와 스킬 폴더가 함께 지워졌다.
  - style: 강의 a 가 쓰고 있어 거부됐다.
  - edu-video: 스타일을 고르지 않은 강의 b 가 있어 거부됐다. b 의 스타일을 바꾼 뒤에는 삭제됐고, 대체 카드가 지정됐다.
- 실제 Studio(재시작 후) 화면에서 카드 9개 모두에 '카드 삭제' 버튼이 보였다. 페이지 오류는 0이었다.
- 실제 카드 파일은 지우지 않았다.

## Wiki 기록 안 되는 이유 표시 · 노트만 나중에 연결 (2026-12-01)

**왜**: Obsidian 반영 여부를 확인해 보니 볼트에 게시 기록이 하나도 없었다(`Wiki/videos/video-*` 0개).
- '머신러닝 프리뷰'는 노트를 **파일 업로드**로 넣어 볼트 연결(`st.vault`)이 없었고, 게시 URL 없이 7단계를 승인했다.
- 7단계 'Obsidian Wiki 기록' 카드는 연결이 없으면 숨겨졌고, 승인 안내도 아무 말이 없었다. 그래서 기록이 빠진 것을 알 수 없었다.

**무엇**:
- `vault_source.py`
  - `bundle(..., link_only=True)`·`link` 명령: 원문 파일을 쓰지 않고 출처 정보(sources sha1·kind·page·title)만 돌려준다(`linked: true`).
  - `find_notes()`·`find` 명령: 같은 이름의 Raw·AppleNotes 노트를 찾는다(NFC 비교).
  - 게시 영상 페이지에 연결형이면 "원문은 올린 파일, 출처 노트만 나중에 연결"이라고 쓴다.
- `app.py`
  - `vault_find`: `st.source` 파일 이름으로 노트를 추천한다.
  - `vault_link`: notes 또는 page 를 받아 `st.vault`만 저장한다. `mark_changed`를 부르지 않아 승인이 유지된다.
  - 게시 승인 때 연결이 없으면 '연결되지 않은 원문이라 건너뜀' 안내를 돌려준다. URL 없음 안내 문구도 고쳤다(URL 은 승인으로만 저장되므로 'URL 넣고 다시 승인').
- `index.html`
  - 볼트 폴더가 설정돼 있으면 7단계 카드를 늘 보여 준다.
  - 연결이 없으면 이유, **노트 연결**(같은 이름 추천 → '이 노트로 연결'), **Raw 노트에서 직접 고르기**(Raw 고르기 화면을 연결 모드로 재사용)를 보여 준다.
  - 연결이 있으면 출처 · '연결 바꾸기'를 보여 주고, URL 이 없으면 '기록 안 됨 — 게시 URL 이 없습니다'를 보여 준다.
  - 1단계에는 '출처 연결' 줄을 표시한다.

**검증**:
- 사본 프로젝트(`_linktest`, 시험 서버 8799, 헤드리스 Chrome)
  - 연결 전 이유 표시 → 노트 연결 → 같은 이름 노트 1개 추천 → 이 노트로 연결 → 출처 표시와 URL 없음 안내까지 확인했다. 페이지 오류는 0이었다.
  - 연결 전후로 단계 상태·지문·변경 시각, `source` 필드, `source.md`가 모두 같았다.
  - 사본에서 화면만 열어도 승인이 풀리는 현상이 있었다. 렌더·장면 파일을 복사하지 않아 단계 결과물 지문이 달라서다. 실제 프로젝트는 지문이 모두 일치했다.
- 게시 승인 안내(프로세스 안에서 렌더 확인만 대체, URL 없이 실행): 연결됨+URL 없음 / 연결 없음 두 문구를 확인했다. 실제 볼트 `Wiki/videos/`는 그대로였다.
- 가짜 볼트에서 연결형 게시 기록: 영상 페이지 `raw-note:`·'만든 곳: Raw 노트'·'원문은 올린 파일' 줄, 노트 `wiki-updated`, index·log 가 만들어졌다. 프로젝트 폴더에는 `lecture.json` 외 파일이 생기지 않았다.

**남은 일**:
- 실제 '머신러닝 프리뷰'는 아직 연결하지 않았다. 7 게시 카드에서 '노트 연결' → '이 노트로 연결' 한 번이면 된다.
- 실제 YouTube URL 을 넣고 다시 승인하면 첫 Wiki 기록이 생긴다.

## 장면 선택 제작 · 아직 안 만든 장면 제작 (2026-12-01)

**왜**: 5단계 '이 구성으로 장면 제작'은 늘 전체 장면을 만들었다. 새 스타일 카드(예: 심플 그린)를 시험하려면 32장면을 통째로 만들어야 해서 토큰 낭비가 컸다. 사용자가 일부 장면만 샘플로 만들고 카드를 바꿔 비교한 뒤 정할 수 있게 해 달라고 했다.

**무엇**:
- `studio/app.py` `build_visuals`
  - `mode: "selected"`(`scenes`): 고른 장면만 만든다. 옵션이 바뀐 뒤에도 허용한다(샘플용).
  - `mode: "unbuilt"`: 이 스타일의 `visual_plan_built`에 없는 장면만 만든다. 옵션·시리즈가 바뀌었으면(`full_reason`) 이미 만든 장면과 섞이지 않게 막는다.
  - 알 수 없는 mode 는 거부한다.
  - 대상 장면만 `only`로 구성표 지시문에 넣고, `partial_note()`를 붙인다: 대상 외 장면은 안 만듦, 루트 타임라인엔 있는 장면과 대상만, 임시 화면 금지, check error 0, 렌더 없음.
  - `batch_note(partial)`:
    - 한 번에 끝나면, 키트가 있을 때는 재사용 안내를, 없을 때는 "끝나면 키트를 쓴다"를 붙인다.
    - 여러 묶음이면, 키트가 이미 있을 때 첫 묶음도 '공통 키트 먼저 만들기'를 하지 않는다. 마지막 묶음은 렌더 없이 check 만 한다.
  - 모델: 키트가 이미 있는 선택 제작은 첫 실행도 구현 모델을 쓴다(설계할 것이 없음).
  - 완료 기록: 대상 장면만 '만든 장면'(`visual_plan_built`)으로 기록한다.
- `studio/index.html`
  - 구성표에 **선택** 체크 칸(5단계에서만)과 행마다 **만듦** 표시를 넣었다.
  - 빠른 선택 '형태별 1개씩'(장면 형태 → 없으면 배치 칸 값마다 첫 장면, 칸이 없으면 앞 3개)·'안 만든 장면'·'해제'를 넣었다.
  - 버튼 **선택한 장면만 제작 (n)**·**아직 안 만든 장면 제작 (n)**과 일부만 만든 상태 경고를 넣었다. 프로젝트를 바꾸면 선택을 비운다.

**검증**:
- '머신러닝 프리뷰' 사본(`_seltest`, 심플 그린 카드, Codex 설정, 묶음 8)에서 `run_job`만 가짜로 바꿔 실제 생성 없이 명령을 확인했다.
  - a 키트 없음, s05·s01·s30 선택: 실행 1회, 설계 모델 `gpt-6.2-sol`. 구성표 행은 s01·s05·s30(구성표 순서), '선택 제작' 안내와 키트 작성 안내가 붙었다. 완료 처리 뒤 '만든 장면' 기록은 이 3개였다.
  - b 키트 있음, s02: 구현 모델, 행 1개, 키트 재사용.
  - c 안 만든 장면: 29개를 8·8·8·5 네 묶음으로 나눴다. 모두 구현 모델·키트 재사용이고 '공통 키트 먼저'는 없었다.
  - 빈 선택, 알 수 없는 방식, 옵션 변경 뒤 나머지 채우기는 거부했다. 옵션 변경 뒤 선택 제작은 허용했다.
- 화면(시험 서버 8799, 헤드리스 Chrome)
  - 처음에는 '선택한 장면만 제작 (0)'이 꺼져 있고 '아직 안 만든 장면 제작 (29)', 만듦 표시 s01·s05·s30, '3/32개 장면만' 경고가 나왔다.
  - '형태별 1개씩'은 7개(s01·s02·s03·s04·s07·s14·s21)를 골랐다. 체크를 풀면 버튼 수가 줄고, '해제'하면 0 이 됐다. 페이지 오류는 0이었다.

**남은 일**:
- 실제 장면 생성으로는 돌려 보지 않았다. 부분 루트 타임라인에서 `check`가 error 0 이 되는지는 첫 실제 샘플 제작에서 확인해야 한다.
- 기본 엔진 카드 셋(edu-video·edu-html·ai-motion)은 강의 폴더를 함께 써서 카드끼리 샘플이 덮어써진다(카드별 폴더 분리는 하지 않음).

## 영상 스타일 '심플 블랙 (v.3)' 카드 (2026-12-03)

**왜**: 심플 블랙 v.2 로 '신뢰성 공학 기초자료'를 만들었더니 두 가지가 부족했다.
- 전동차가 단순한 평면 그림으로 나오지 않았다.
- 그림·모션그래픽 등 장면 전반의 품질이 그린 v.3 보다 낮았다.

사용자가 그린 v.3 을 기준으로 규칙을 다시 보고, 형광 초록 외에 주황을 움직임·강조에 나눠 쓰는 v.3 신규 카드를 요청했다. 기존 카드는 그대로 둔다.

**원인 분석** (v.2 결과물 `style-simple-black-v2/` 의 검수 접촉 시트·키트, 그린 v.3 렌더 v011 프레임과 비교):
1. **견본 그림이 규칙과 어긋났다** (`video-skills/simple-black-v2/reference/scene-A.png`). 모델은 견본을 따라간다.
   - 지하철이 아니라 **자동차 선화**였다.
   - 기본이 자막 끔인데 **하단 자막**이 있었다.
   - 초록 설명이 선과 **겹치고** 오른쪽 끝에서 **잘렸다**.
   - glow, 띠 끝 그라데이션이 있었다.
2. 키트(`kit.js`)가 차량을 `<image … style="filter:grayscale(1)" opacity=".94">`로 넣었다. 그래서 회색 작은 아이콘이 표 칸 안에 들어갔고, 장면 파일 37개 중 8개만 차량을 썼다.
3. 차체 `#1B2427`과 판 `#121A1E`가 검정 바탕과 1.1~1.2 : 1 이라, 사각 판과 차량이 거의 안 보였다.
4. v.2 SKILL.md(8KB)에는 그린 v.3(29KB)에 있는 것들이 없었다: 효과 사양표, 배치별 좌표, 글자 폭 계산, 그래프 그리기 순서, 설명선 규칙, 수치 배지. 그래서 결과가 흰 선 그래프·작은 제목·빈 공간이 됐다.
5. 카드 그림은 견본 1장뿐이었고, 합격 조건에 '75개 장면'이 고정돼 있었다(이 강의는 37장면).

**무엇** (`studio/styles/updates/simple-black-v3/` → `install.sh`로 설치):
- `SKILL.md`: 그린 v.3 의 절 구성과 상세도를 그대로 따르고, 짙은 톤에 맞게 바꿨다.
  - 색(측정): 바탕 `#07090B`, 초록 `#3EE07C` 11.6 : 1, 주황 `#FF8C42` 8.6 : 1, 보조 `#A7B1BB` 9.2 : 1, 판 `#161F24` + 테두리 `#2A363E`.
  - **이원화**: 초록 = 구조·진행(그리기·막대·판 테두리·L1·wipe 가장자리·관통 경로), 주황 = 지금 말하는 핵심 한 곳(L2 점·점선·설명, L3 결론 줄, 관통 점).
  - 두 색은 밝기가 비슷해(1.34 : 1), 색만으로 구분하지 않고 모양(고리 점·점선)으로도 구분한다.
  - **사각 판**(그린의 흰 판에 해당)과 수치 배지를 두었다. 자막 끔이면 기준선은 y 960 이다.
  - **차량**: 밝은 차체 전용 SVG 를 그대로 쓴다. filter·opacity·색 변경을 금지하고, 폭 360 이상(주인공일 때 900~1000)으로 쓴다. 표 칸에는 차량 대신 사각 블록과 번호를 쓴다.
  - 금지 패턴과 합격 조건(장면 수는 manifest 기준, 차량 필터 0건, 판 테두리, 겹침·잘림)을 넣었다.
- `reference/subway-train.svg`(검정 바탕용으로 다시 칠함). 견본 `scene-A/B/C.html·png`(1920×1080): A 큰 수치 + 판 위 면 채운 곡선 + 주황 최저점, B 사각 판 두 장 비교 막대, C 큰 전동차 + 초록·주황 설명선.
- `simple-black-v3.json`
  - 옵션: 초록·주황·시리즈·자막(기본 끔)·바탕 선·사물·타이밍·음악.
  - bash 에 글꼴·차량 복사를 넣었다. 그림 3장을 첨부한다(Codex `--image`).
  - 구성표 기본값은 그린과 같다(마지막 장면 pull-out).
- `install.sh`: 스킬·견본·글꼴(`studio/thumb/fonts`)·카드를 설치한다. `simple-black-rules-v3.md`는 Studio `style_rules()`로 만든 규칙 문서다.

**검증**:
- 견본 3장을 Chrome 1920×1080 으로 캡처했다(글꼴 3종 로드).
  - DOM 측정: 큰 수치 끝 x 843 < 판 시작 960, 설명 라벨은 점선 가로선 위, 화면 밖 글자 0.
  - 첫 캡처에서 나온 '시간' 단위의 판 침범, 라벨-점선 겹침, 차축 점 위치를 고쳤다.
- 설치 뒤 Studio 계산('신뢰성 공학 기초자료', 저장 안 함)
  - v.3 카드가 로드됐고 기존 v.1·v.2 카드도 그대로 있었다.
  - 옵션 기본값 8개가 나왔고 치환자는 모두 채워졌다. 첨부 그림 3장, 구성표 37행(A 16·B 14·C 7, 첫 push-in·마지막 pull-out)도 확인했다.
  - 설치 위치에서 견본을 다시 렌더한 결과가 바이트 단위로 같았다.
- 실제 강의는 여전히 v.2 카드를 쓴다(바꾸지 않음).

**남은 일**:
- v.3 으로 실제 장면은 아직 만들지 않았다. 5단계에서 카드를 v.3 으로 바꾸고 '형태별 1개씩' 선택 제작으로 샘플을 먼저 확인하길 권한다.
- 맥미니에는 `install.sh`를 실행해야 한다.
- v.2 카드의 견본·키트 문제는 고치지 않았다(카드 보존 요청).

## 심플 그린·블랙 카드 v.3.1 구분 표시 (2026-12-05)

v.3 카드에 CUES 텍스트 안전 앵커와 이미지·모션 충돌 검수가 추가되었으므로, Studio에서 이전 카드와 구분할 수 있게 표시명을 `v.3.1`로 갱신했다.

- 심플 그린: `심플 그린 화면 연출 (v.3.1)`
- 심플 블랙: `심플 블랙 대비 화면 연출 (v.3.1)`
- 카드 ID와 `simple-green-v3`·`simple-black-v3` 폴더명은 기존 저장 설정과의 호환을 위해 유지했다.
- 설치용 JSON·규칙 문서·설치 스크립트의 표시명도 같은 버전으로 맞췄다.

## 심플 블랙 v.3.1 주황 점 대상 추적 (2026-12-07)

**증상**: '머신러닝 기초 1강'을 심플 블랙 v.3.1로 만들었더니 주황 관통 점이 말하는 대상에 가지 않고 왼쪽 위 바탕 선 근처만 돌았다(예: s29 '매번 새로 훈련'). 같은 시기 심플 그린 v.3.1은 정상.

**원인**
1. 2026-12-04 커밋 `8994c75`에서 그린에만 "점이 CUES 대상(실제 DOM)의 화면 위치로 이동" 규칙이 들어갔다. 블랙은 2026-12-05에 **이름만 v.3.1**로 바뀌고, 규칙은 v.3의 "초록 선 꼭짓점을 따라 다음 장면의 핵심 점 자리로"가 그대로였다.
2. 그래서 생성 모델이 장면 호스트에 `data-focus="x,y"` **고정 좌표**를 짐작해 넣었다. 그런데 s25–s32 묶음은 좌표를 `"(1005, 233)"`처럼 괄호를 붙여 적었다. `split(',').map(Number)` 결과가 NaN이라 점이 목표로 가지 못하고 바탕 선 꼭짓점(y 46–108)만 돌았다. 좌표가 정상인 장면도 대상이 아니라 짐작한 자리를 가리켰다.

**수정**
- **기존 장면**: `lectures/머신러닝 기초 1강/style-simple-black-v3/film/assets/kit.js`만 고쳤다(장면 재제작 없음, 토큰 0). 원본은 scratchpad에 백업했다.
  - `mount()`가 장면마다 CUES 대상 요소를 기록한다.
  - 루트 점은 `data-focus` 대신 대상의 `getBoundingClientRect()`로 위치를 정한다.
  - 글자 대상이면 왼쪽 위 바깥에 서고, 그 자리가 다른 글자와 겹치면 왼쪽 가운데 → 오른쪽 위 → 오른쪽 가운데 → 아래 순으로 비어 있는 첫 자리를 고른다(s42에서 '0.972' 왼쪽 위가 윗줄 '0.964'에 닿던 문제).
  - 장면 전환 직전 `WIPE/2` 동안만 바탕 선으로 돌아간다(처음엔 `DOT_MOVE`라 전환 중 점이 글자 위를 가로질렀다).
- **카드**: 위 로직을 독립 파일 `reference/dot-track.js`(`BlackDot.register`/`BlackDot.mount`)로 만들어 스킬에 넣었다.
  - SKILL 8절(target = 실제 DOM, 도형은 `anchor:"center"`), 10절 전면 교체, 효과 사양표, FX `DOT_TARGET_GAP: 12`, 13절 합격 조건(대상 추적·고정 좌표 0건)을 반영했다.
  - json 프롬프트에 `dot-track.js` 복사·호출을 명시하고, bash 허용 목록에 `cp {skill}/reference/dot-track.js *`를 더했다.
  - `install.sh`가 이 파일도 복사하게 했고, 규칙 문서는 다시 생성했다. 재설치 후 Studio를 재시작했다.

**검증** (`npx hyperframes snapshot`)
- s29 큐 시점(219.6s): 점이 '매번 새로 훈련' 왼쪽 위 바깥에 있다.
- s42(323.9s): '0.972' 오른쪽 위에 있고 글자와 겹치지 않는다.
- s17(121.5s): 배지 왼쪽 가운데에 있다.
- 큐 전·이동 중 프레임은 정상 이동이었다.
- 영상 사본에서 kit.js가 `dot-track.js`만 호출하도록 바꿔도 같은 위치가 나왔다.
- 프롬프트 빈칸 0개, 카드 설치 상태와 이름이 v.3.1인 것도 확인했다.

**남은 일**: 6단계에서 '머신러닝 기초 1강'을 다시 렌더해야 수정이 영상에 반영된다. 다음 블랙 제작부터는 카드 규칙으로 처음부터 대상 추적이 적용된다.

## 클로드 스타일 rev.3 — 카드 키트 · Studio 준비·점검 (2026-12-10)

**요청**: 장면 생성 로직을 다시 보고 제작 시간·토큰을 줄일 방법을 제안받았다. 그중 ①·③·④·⑤를 진행했다.
- ① 카드에 완성 키트 동봉
- ③ 단어 시각을 Studio가 미리 계산
- ④ FX 상수를 키트에 한 번만
- ⑤ 기계적 점검을 스크립트로

**근거(실측)**: 'RAMS 용어 지도' 45장면을 rev.2로 만드는 데 약 $14.6·47분이 들었다. 그중 첫 묶음(opus가 키트를 설계)이 $6.98·17분·95턴으로 비용의 48%였다. 장면 파일 149KB 중 30KB(20%)가 장면마다 복사한 같은 FX 상수였다. 단어 시각은 제작 도구가 장면마다 `transcribe`를 돌리고 배열을 옮겨 적었다.

**무엇을**
- **① 카드 공용 키트** (`studio/styles/updates/claude-style/reference/kit.js`·`kit.css`·`KIT.md` → `install.sh` → `video-skills/claude-style/reference/`)
  - 이번 RAMS 제작에서 rev.2 규칙대로 만들어진 키트를 다듬었다(`@claude-style-kit` 표시).
  - `CK.scene(id, cfg)` 새 형식: 대본·단어 시각·길이·전환·카메라는 `window.STUDIO` 에서 읽는다. 예전 `CK.scene(id, FX, cfg)`도 그대로 돈다.
  - CUES `{word, n, until}`은 시각을 키트가 대본에서 찾는다.
  - 단어 시각이 없으면 목소리 구간에 글자 수 비례로 펼친다.
  - `KIT.md` 에 함수표, 장면 파일 형식, 방식별로 그리는 법, 점검 항목을 정리했다.
- **④ FX 한곳**: `CK.FX` 에 메모 11절 값을 두고, 강조색은 `studio.js` 가 덮어쓴다. 장면별 값은 `cfg.fx` 로 바꾼다.
- **③ Studio 준비 단계** (`tools/scene_prep.py`, 모델 없음)
  - film 뼈대를 만들고 공용 파일을 복사한다.
  - 장면별로 `npx hyperframes transcribe` 를 돌린다(동시에 3개, wav가 바뀐 장면만). 결과를 `film/assets/studio.js` 로 쓴다.
  - 루트 `index.html` 을 생성한다(장 표지는 `<!--CHAPTERS-->` 칸만 제작 도구가 쓰고, 다시 만들 때 이어 씀). `kit-local.js/css` 빈 파일도 둔다.
  - 예전에 강의마다 만든 키트·루트는 부분 제작에서 그대로 두고, 전체 제작(`--force-kit`) 때만 바꾼다. 예전 파일은 `lecture-old/`(film 밖)에 남긴다.
- **⑤ Studio 장면 점검** (`tools/scene_check.mjs`, puppeteer-core + Chrome)
  - 장면마다 15·50·85% 시점에서 잰다.
  - 오류: 글자 겹침, 화면 밖 글자, `DESIGN` 없음, 직접 그린 polygon, 스크립트 오류.
  - 주의: 22px 미만(카드 배지 `.quote .meta b`·`.kick` 제외), 이름표 40px, 이름표 없는 블록, FX·대본 복사.
  - `qa/scene_check.json`·`.md` 로 쓴다.
- **Studio 연결** (`studio/app.py`)
  - 카드에 `studio_kit` 이 있고 `card_kit_mode()`(전체 제작이거나 카드 키트를 쓰는 강의)일 때 장면 제작 작업을 `준비 → 묶음들 → 점검 → 걸린 장면 고치기 → 다시 점검` 으로 만든다(`card_prep_step`, `card_check_steps`).
  - 묶음 지시는 `card_kit_note` 다. 준비된 것은 다시 만들지 않게 하고, 마지막 실행은 `hyperframes check` error 0만 맞추게 한다.
  - 고치기는 오류 장면만, 구현 모델로, 오류 목록을 '수정 요청'으로 넘긴다. 장면 기록은 장면을 만든 단계에서 하므로 점검 단계가 실패해도 남는다.
  - `scene_check` 단독 작업, `scene_check_view`, 진행 창 '단계/묶음' 구분, 장면 제작 기록에 '장면 점검'을 추가했다.
- **화면** (`studio/index.html`): 5단계 **Studio 장면 점검** 상자(오류·주의·방식 배분, 장면 점검 다시, 결과 문서). 예전 형식 장면의 FX·대본 복사 주의는 한 줄 요약으로 묶었다.
- **카드 rev.3**
  - SKILL.md 판 이력, 공용 코드, 8절 CUES·단어 시각, 11절 FX, 12절 ★(Studio 점검 항목)를 고쳤다. 화면 규칙은 rev.2와 같다.
  - `claude-style.json`: 이름 rev.3, `studio_kit`, 제작 지시에서 복사·인식·FX·스냅샷 검사 지시를 빼고 준비된 것을 알리는 문장으로 바꿨다.

**검증** (모델 호출 없이)
- RAMS 작업 폴더 사본에 준비 단계 + 카드 키트를 적용했다.
  - 예전 45장면이 원본과 같은 시점 4곳에서 **픽셀이 같았다**(ffmpeg PSNR ∞).
  - `hyperframes check` 오류 0이었다.
- 새 형식으로 옮긴 3장면(FX·NARR·WORDS 제거, CUES `{word}`)도 6개 시점에서 픽셀이 같았고, 파일은 33~43% 작아졌다.
- 준비 단계: 45장면 인식에 18.8초가 걸렸다. 결과는 제작 도구가 얻었던 `transcript.json` 과 45/45 같았다.
- 점검: 45장면에 2.2초가 걸렸다. 일부러 망가뜨린 장면(DESIGN 삭제·상자 겹침·화면 밖)에서 오류 6건을 잡았다. RAMS 실제 장면에서는 s14 이름표 93px, s23 이름표 없는 블록 3개를 주의로 찾았다.
- 임시 강의 사본으로 `build_visuals` 를 실행 함수만 가로채 돌렸다.
  - 단계 10개(준비, 묶음 6, 점검, 고치기, 다시 점검)가 만들어졌다.
  - 2묶음 지시문이 9.7KB였다.
  - 오류 장면 하나를 넣자 고치기 단계가 그 장면만 sonnet에 '수정 요청'으로 맡기는 지시문을 만들었다.
  - 시험 뒤 사본은 지웠다.
- Studio 화면: 점검 상자와 '장면 점검 다시' 작업(2초)을 확인했다. 콘솔 오류는 없었다.

**남은 일**
- rev.3로 실제 전체 제작을 한 번 해서 시간·토큰을 TOKEN_SAVING 표에 채우고, 렌더 품질을 rev.2와 비교한다(첫 묶음은 여전히 opus — ②는 진행하지 않음).
- 이름표 거리 판정은 `data-target` 을 강조 큐와 이름표가 함께 쓰는 경우(예: 터미널 행) 멀리 떨어졌다고 잡을 수 있다. 실제 제작 결과를 보고 기준을 다듬는다.

## 배경음악 사용 이력 표시 (2026-12-17)

**왜**: 검색하면 늘 비슷한 곡이 나와 같은 곡을 되풀이해 고르게 됐다(Etude.mp3 가 5개 프로젝트에 쓰임). 고를 때 이전 사용 여부와 횟수가 보여야 했다.

**무엇을**
- 검색 결과와 '적용 중' 줄에 사용 N회 / 골랐다가 바꿈 N회 / 처음 쓰는 곡과 프로젝트 이름을 표시.
- 새 기록 파일은 만들지 않는다. `lecture.json`(현재 곡)·`renders/manifest.json`·`assets/catalog-music/` 파일에서 매번 센다(20개 프로젝트 0.01초). 그래서 과거 선택도 바로 나온다.
- 같은 곡 비교는 freesound 페이지 번호로 한다(Openverse·Freesound 번호가 서로 달라도 같은 곡).

- 검색 결과 아래에 **← 이전 / 다음 12건 →**. 전에는 늘 첫 12건만 가져와 같은 검색어면 같은 곡이 나왔다(`tools/music_catalog.py` `search`, 최대 20쪽).
- 함께 고친 버그: Openverse 의 `duration` 은 밀리초인데 초로 읽어 길이가 1000배로 나오고(Etude 1:46 → 1766:27) '10초 이상' 필터가 듣지 않았다. 이제 짧은 곡을 걸러 한 쪽이 12건보다 적을 수 있다.

**검증**: 임시 포트에서 Openverse 로 실제 검색 — 횟수를 `lecture.json` 과 대조, 다음·이전 이동, Etude 길이를 ffprobe(105.99초)와 대조, 스크립트 오류 0. Freesound 는 이 PC에 키가 없어 시험하지 않았다.

## 단계별 기본 제작 도구 (2026-12-17)

**왜**: 기획·대본은 Claude 품질이 낫고 장면은 Codex로 만드는데, 기본 도구가 하나뿐이라 매번 바꿔 골라야 했다(사용자 요청).

**무엇을**
- 설정 `provider` 하나를 셋으로 나눴다: `provider_write`(기획·대본, 처음 값 claude), `provider_scene`(장면·자동 제작, codex), `provider`(게시 등 나머지, 기존 값 유지). 이 PC 설정에 칸 2개 추가.
- 고른 도구가 없으면 서버는 `default_provider`, 화면은 `stageProvider`로 정한다 — 두 규칙을 함께 고칠 것.
- 자동 제작은 대본이 있어야 시작하므로 기획·대본을 만들지 않는다. 나레이션(로컬 음성)·엔딩(`endcard.py`)은 Claude·Codex를 부르지 않아 도구 설정이 적용되지 않는다.

**검증**: 임시 포트(8799)와 헤드리스 Chrome에서 생성 요청을 가로채 확인(실제 생성 없음) — 기획·대본 `claude`, 장면·자동 제작·게시 `codex`, 스크립트 오류 0. 설정 저장은 시험하지 않았다.

## 제작 도구 선택 유지 (단계 탭별) (2026-12-16)

**왜**: 기본값이 Codex인 PC에서 Claude를 골라 실행하면, 실행은 Claude로 되는데 시작하는 순간 선택 상자가 'PC 기본값 (Codex)'로 돌아가 Codex로 도는 것처럼 보였다. 이어서 만드는 썸네일도 다시 고르지 않으면 Codex로 실행됐다.

**무엇을**
- 작업 시작 때 선택을 지우던 '한 번만' 방식(`nextProvider`)을 없애고, 프로젝트·단계별로 `sessionStorage.studio_tool_picks`에 기억한다. 자동 제작 상자의 도구 선택도 같은 방식.
- 이름표를 '이번 생성에 사용할 도구' → '이 단계에서 사용할 도구'로 바꿨다.
- 함께 고친 버그: 참고 영상 분석(`analyze_ref`)은 고른 도구를 서버에 보내지 않아 항상 PC 기본 도구로 실행됐다.

**검증**: 헤드리스 Chrome에서 생성 요청을 가로채 확인(실제 생성 없음) — 제목·설명 → 썸네일 → 참고 영상 분석 모두 `claude`로 전송, 작업 뒤·탭 이동·새로고침 뒤 선택 유지, 기본값으로 되돌리기, 스크립트 오류 0. 자동 제작 상자는 따로 시험하지 않았다.

**남은 일**: `docs/images/studio/`의 도구 선택 화면 그림은 옛 이름표 그대로.

## 장면 설명(visual) — 비유 말고 주장이 보이게 (2026-12-15)

**왜**: 연재7 s39(내레이션 "합격 기준은 틀렸을 때의 결과를 보고 정합니다. 오 편의 결과 분류가 여기서도 쓰입니다.")가 회색 상자 위에 빈 판 하나가 얹히는 장면으로 나옴. 원인은 대본의 visual 칸 "결과 분류 카드가 기준 상자 위에 얹힌다" — 비유를 사물 동작으로만 적어, 장면 제작이 글자 그대로 빈 도형을 쌓았다. 비슷한 대본이면 같은 장면이 또 나온다.

**무엇을**
- `prompt_script`: visual 은 내레이션의 주장을 비교·대응·분기·순서·크기 차이로 보이게 쓴다. 'A 가 B 위에 얹힌다' 같은 비유만 쓰지 않는다. 앞 편 개념을 다시 쓰면 그 실제 항목(분류 갈래 이름 등)을 펼친다.
- `motion_hint`(모든 스타일 장면 제작 지시에 붙음): visual 이 비유뿐이면 빈 도형을 쌓지 말고 내레이션의 주장이 보이게 구성.
- 연재7 (강의 폴더, git 비추적): s39 를 평면 도식으로 다시 만듦 — 5편 결과 분류 네 갈래 + 받아들일 오류 막대(피해 클수록 짧게, 값 없음, "이 강의의 제안 · 실제 기준은 기관이 정함"). `scenes.json` s39 visual·`visual_plan_built` 도 새 구성으로 바꾸고, 대본 승인 지문만 새로 계산해 나레이션 승인이 풀리지 않게 함 (바뀐 것은 visual 칸뿐, 내레이션 글자는 그대로).

**검증**: `tools/scene_check.mjs --scenes s39` 오류·주의 0, 15%·85% 스냅샷 확인(겹침·잘림 없음). 수정 뒤 `load_state` 상태 source~narration approved 유지. `app.py` 구문 검사 통과, Studio 재시작.

**남은 일**: 새 규칙으로 대본을 새로 만들어 visual 문장이 달라지는지 실제 확인. 연재7은 장면 승인 → 렌더 필요(v001 에는 옛 s39).

## 자동 제작 — 나레이션부터 렌더까지 자동 승인 (2026-12-15)

**왜** 다른 작업 환경(Mac 음성 모델 접근 불가)에서 대본까지 만든 연재7이 나레이션에서 멈췄고, 단계마다 사람이 승인해야 다음으로 넘어가는 구조라 이후 단계를 하나씩 눌러야 했다. 기본 화자·앞 편 배경음악·앞 편 엔딩 디자인이라는 정해진 선택으로 렌더까지 한 번에 만들고 싶다는 요청.

**무엇을** (`studio/app.py`)
- `auto_start`가 배경 스레드로 `_auto_run`을 돌린다. 각 단계는 **기존 `do_action`을 그대로 호출**(narrate · build_visuals · scene_fix · make_endcard · render · approve)하고 `JOBS` 작업이 끝날 때까지 기다린 뒤 승인 — 버튼과 같은 경로라 검사·기록·로그가 그대로 남는다.
- 순서: 앞 단계 확인·승인(결과물 있을 때만) → 배경음악(골라 둔 곡 / 올린 음원 / `series_prev`로 같은 그룹에서 가장 최근에 바뀐 앞 편의 `catalog_music` 파일 복사) → 나레이션(이 PC 기본 화자, Fish면 중단) → 장면 전체 제작(로그에 '장면은 모두 만들어졌습니다'로 점검 단계에서 멈춘 경우만 `scene_fix` 한 번 더) → 엔딩(없을 때만, 앞 편 chosen 디자인) → 렌더 → 마지막 버전 승인. 게시는 하지 않음.
- 이미 승인된 단계는 건너뛰고(렌더 포함 — 처음엔 렌더만 승인 확인이 없어 다시 시작하면 같은 영상을 또 렌더했음, 같은 날 수정), `auto_stop`은 지금 작업이 끝난 뒤 멈춘다. 상태는 메모리 `AUTO[slug]`(status·step·done·log·error) → `lecture_view`의 `auto`.
- `index.html` `autoBox()`: 제목 아래 단계 칩·기록·제작 도구 선택·시작/멈추기. 작업 사이 빈틈에도 3초마다 새로 읽어 따라간다.

**검증**
- 연재7에서 시작 직후 멈춤 요청 → 배경음악 'Etude.mp3 (이미 골라 둠)', 나레이션 `voice:anchor_m` 3분 21초 생성 → 나레이션 승인 → 멈춤. 단계 상태 narration approved 확인.
- 엔딩 이어 쓰기: 연재7 → 연재6의 C, 목소리 `voice:anchor_m` 사용 가능 확인(오프라인 호출).
- 이어서 시작 확인: 작업 실행을 가짜로 바꾼 모의 실행(연재5 상태) — 전부 승인이면 실행하려는 작업 없음, 나레이션까지 승인이면 첫 실행이 `build_visuals`.
- 브라우저로 자동 제작 상자 스크린숏 확인(콘솔 오류 0). 칩이 멈춘 단계까지 완료로 보이지 않던 것을 `done` 목록으로 고침.

**남은 일** 장면 제작(토큰 사용)·엔딩·렌더 구간은 실제 자동 실행으로 아직 확인하지 않았다 — 연재7에서 '자동 제작 시작'으로 첫 실측. Studio 재시작 시 진행 상태(메모리)가 사라진다.

## 엔딩 — 디자인 먼저 고르고 하나만 만들기 (2026-12-15)

**왜** 엔딩 A·B·C는 디자인이 고정이고 강의마다 '이번 강의' 제목(과 문구)만 바뀐다. 매번 세 개를 렌더하고 그중 하나를 고르는 건 시간 낭비였다(모델 토큰은 원래 0이지만 렌더 3번 + 고르는 단계).

**무엇을**
- `tools/endcard.py`
  - `build()`로 프로젝트 쓰기를 분리하고, 새 명령 `samples`가 세 디자인의 마지막 자세를 견본 글자로 찍어 `studio/assets/endcard/{a,b,c}.png`(960px)에 둔다. 렌더 없이 스냅샷만이라 몇 초. 디자인을 바꾸면 다시 실행.
  - `make --ids` 기본값을 `a` 하나로. 만든 디자인 외의 예전 시안 파일·폴더는 지운다(강의당 엔딩 하나 — 옛 입력으로 만든 다른 시안이 남아 잘못 붙는 일 방지).
- `studio/app.py`: `ENDCARD_DESIGNS`(이름·설명·견본 주소), `endcard_view`에 `design`(저장값, 없으면 카드에 어울리는 추천). `save_endcard`/`make_endcard`가 `design`을 받아 저장하고, `make_endcard`는 그 하나만 만들며 바로 `chosen`으로 지정(다 만들어지면 다음 렌더에 붙음).
- `studio/index.html` `endcardBox`: ① 견본 3장 중 클릭해 고르기(`pickEndcard` → 저장) ② 문구·나레이션 ③ **엔딩 X 만들기**. 아래에 만든 엔딩 하나만 영상으로 보인다. 고른 디자인과 지금 엔딩이 다르면 안내.

**검증**
- `endcard.py samples` → a·b·c 견본 그림 확인.
- 연재5 `endcard/` 임시 사본에 `make --ids b --voice …` → 7초, 결과 폴더에 b만 남고 meta drafts `['b']`, 나레이션 4.16초 들어감.
- Studio 재시작 뒤 `/api/lectures/<연재5>` 의 endcard에 `design`·`designs` 확인, `/assets/endcard/b.png` 200, 브라우저로 6 렌더 엔딩 상자 스크린숏 확인(견본 3장 · C 선택 표시 · 만든 엔딩 C 하나).

**남은 일** 기존 강의에 남은 세 시안은 다음 '엔딩 만들기' 때 하나로 정리된다.

## 엔딩 나레이션 — 강의 나레이션 목소리로 (2026-12-14)

**요청**: 엔딩 시안을 만들 때 선택한 나레이션(목소리)으로 엔딩 부분 나레이션도 만든다. 그전까지 엔딩 10초는 무음이었다.

**무엇을**
- `studio/app.py`
  - `endcard_voice(slug, cfg)`: 목소리 = 이 강의 나레이션에 실제로 쓴 값(`build/audio/manifest.json`의 backend·speaker·voice).
    - 나레이션 전이면 이 PC 기본 화자를 쓴다.
    - Fish Audio(크레딧)·소리 없음은 지원하지 않고 이유를 보여 준다.
  - 엔딩 입력에 `narration`(문장, 120자)·`voice`(on/off)를 더했다. 기본 문장은 "시청해 주셔서 감사합니다. 도움이 되셨다면 구독과 좋아요 부탁드려요."
  - `make_endcard`는 나레이션이 켜져 있으면 두 단계 작업으로 돈다.
    1. `narrate.py`로 `endcard/voice/end.wav`를 만든다(`--lead 0 --pause 0 --min 0`). 같은 문장·목소리면 캐시를 쓴다.
    2. `endcard.py make --voice …`
  - `endcard_view`에 `voice`(지금 쓸 목소리)와 `made_voice`(시안에 든 나레이션)를 더했다.
- `tools/endcard.py`
  - `--voice <wav> --voice-text --voice-label`
  - 나레이션을 `VOICE_AT` 0.8초부터 넣고 10초까지 무음으로 채운다(48 kHz 스테레오).
  - `DURATION − 0.8 − 0.5 = 8.7초`를 넘으면 문장을 줄이라는 메시지를 내고 멈춘다.
  - `meta.json`에 `voice`(문장·목소리·길이·시작)를 남긴다.
- `studio/index.html`
  - 엔딩 상자에 '엔딩 나레이션 넣기' 체크(목소리 이름·출처 표시), 문장 입력, 지금 시안의 나레이션 정보를 넣었다.
  - 문장이나 켜기/끄기가 시안과 다르면 '다시 만들어야 함' 안내를 띄운다.
  - 시안 영상의 `muted`를 빼서 바로 들을 수 있게 했다.
- 렌더(`render_version.py --endcard`)는 그대로다. 엔딩 클립의 오디오가 그대로 이어 붙고, 전체 음량 정규화(−14 LUFS)가 뒤에서 함께 맞춘다.

**검증**
- 연재5(목소리 `voice:anchor_m`)에서 '엔딩 시안 3개 다시 만들기'를 돌렸다. 30초 걸렸다(나레이션 생성 12.3초).
- 세 시안 모두 10.0초, 오디오 2채널이었다. `silencedetect`로 잰 음성 구간은 0.84~4.83초, 최대 −7.7 dB였다.
- 헤드리스 브라우저로 6 렌더의 엔딩 상자를 캡처했다. 체크·목소리 표시·문장·"지금 시안: voice:anchor_m 4.16초"가 보였고 콘솔 오류는 0이었다.
- 기존 무음 시안은 scratchpad에 보관해 두었다.

**남은 일**
- Fish Audio 목소리 지원(크레딧 확인 흐름 필요).
- 엔딩 구간 배경음악 이어 깔기는 여전히 없다.

## 클로드 스타일 rev.3.1 — 사물 그림 부품 (2026-12-14)

**왜**: 신뢰성공학 연재5의 결과 분류 장면(s26·s28·s30)이 감시 회로·차륜·센서·조명, 숨은 고장·안전·운행·비운행을 **같은 흰 정육면체 네 개**로 그려 항목이 구분되지 않았다. 원인은 셋이다.
- 키트에 사물 그림이 없었다.
- 직접 그린 `<polygon>`은 점검 오류였다.
- 3D 30~50% 권장과 "같은 집합 → 번호 타일" 후보가 겹쳐 제작 도구가 빈 타일만 놓았다.

**무엇을** (카드 rev.3 → rev.3.1)
- `reference/kit.js`
  - `CK.prop(v, 이름, x, y, z0)`: 20가지 사물 그림. iso 블록과 path만 쓰고 iso 톤 색만 쓴다.
    - circuit·wheel·sensor·lamp·hidden·safety·train·repair·door·motor·brake·fan·battery·pantograph·track·signal·clock·checklist·server·gear
  - `CK.propTile`: 타일·강조 덧그림·그림을 한 `<g data-target>`으로 묶는다. 그래서 등장·강조·이름표 거리가 함께 걸린다.
  - `K.pinOver(sel, 도형)`: 그린 도형 윗끝(getBBox) 바로 위에 이름표를 붙인다.
  - `CK.PROP_INFO`: 이름 → 뜻. 없는 이름이면 오류 메시지에 있는 이름을 보여 준다.
  - 머리 표시는 `@claude-style-kit rev.3.1`이다. `scene_prep.py`가 카드 키트를 쓰는 강의에는 다음 준비 때 자동으로 덮어쓴다. 기존 장면은 새 함수를 부르지 않으므로 그대로 돈다.
- `KIT.md`
  - 함수 표에 두 줄을 더했다.
  - 3D-E 규칙: 사물·사례·분류면 타일마다 다른 그림을 얹고, 순서뿐이면 윗면에 번호를 쓴다.
  - '사물 그림' 절을 새로 만들었다(예시 코드와 20가지 표).
  - 점검 오류 목록에 '빈 타일 반복'을 더했다.
- `SKILL.md`: 판 표에 rev.3.1을 더하고 3절(사물)·10절(금지)·12절(합격 조건)을 고쳤다.
- `claude-style.json`
  - 이름을 rev.3.1로 바꾸고 주의 문구를 더했다.
  - 프롬프트에 사물 그림을 우선 쓰라는 규칙과 '빈 타일 반복' ★ 항목을 넣었다.
  - `install.sh`로 `studio/styles/claude-style.json`·`video-skills/claude-style`에 설치했다.
- `tools/scene_check.mjs`
  - **빈 타일 반복 (오류)**: 85% 시점에 같은 크기의 납작한 `data-target` 타일 3개 이상이 윗면 글자도 겹치는 `.prop`도 없으면 오류로 잡는다. 그러면 '점검하고 고치기'가 그 장면을 다시 맡긴다.
  - `.prop` 안의 블록·선은 '이름표 없는 블록'·'떠 있는 선' 검사에서 뺀다.
- `studio/app.py` `sync_card_kit`: '점검하고 고치기'는 준비 단계(`scene_prep`)를 거치지 않는다. 그래서 강의의 `kit.js` 가 옛 판(rev.3)으로 남아 `CK.propTile` 이 없었다. 고치기 시작 전에 카드 공용 파일을 맞춘다(kit.js·kit.css 는 카드 키트 표시가 있을 때만).
- `studio/app.py`: 방식 배분 안내와 '3D 비율 맞추기' 지시문의 "같은 집합 → 번호 타일"을 "타일마다 `CK.propTile` 그림, 순서뿐이면 윗면 번호"로 바꿨다.

**검증**
- 20가지 그림을 먹색·크림 무대 시험 화면에 그려 눈으로 확인했다. 배터리 셋째 칸이 바탕에 묻혀 색을 바꿨다.
- 새 점검을 연재5 3D 장면 14개에 돌렸다. s28·s30(빈 타일 4개)과 s34(사용·나이·복원)·s36(위험·법령·비용)이 오류로 잡혔다.
  - s26은 두 칸에 손으로 만든 기호가 있어 빈 타일이 2개뿐이라 통과했다.
  - 순서·높이 장면(s07·s14·s20 등)은 통과했다.
- 연재5 `film` 사본에서 s28·s30을 `propTile`·`pinOver`로 바꿔 점검했다. 오류·주의 모두 0이고, 85% 화면에서 그림·이름표·카드가 정상이었다.
- 한 줄 이름표 높이를 맞추는 `pinOverRow`를 시험했다가 뺐다. 낮은 그림(기판·센서)의 이름표가 49~83px 떨어져 40px 규칙 주의가 났다.
- `node --check`(kit.js·scene_check.mjs)와 `ast.parse`(app.py)를 통과했다. 설치 뒤 Studio를 재시작했다.

**연재5 실제 적용 (같은 날)**
- '점검하고 고치기'(Claude)를 66초 동안 돌렸다. 빈 타일 오류 4장면을 고쳤다.
  - s28·s30: 분류 그림 hidden·safety·train·repair를 얹었다.
  - s34: 순환 장면에 train·clock·repair를 얹었다.
- 새 문제 두 가지가 나왔다.
  - ① s34: 시계 위 이름표가 질문 카드와 겹쳤다. 카드를 top 165 → 70으로 손으로 옮겼다.
  - ② s36: 점검 오탐이었다. 우선순위 3층 더미(3D-B)를 '빈 타일 반복'으로 잡았고, Claude가 층마다 그림을 넣었는데 `CK.lift`가 첫 `<g>`만 들어 올려 그림이 바닥 층에 몰렸다.
- s36 처리: 점검을 고쳤다(겹친 타일은 세지 않고 나란히 놓인 타일만 센다). 장면은 고치기 전 사본으로 되돌렸다.
- 전체 46장면을 다시 점검했다. 오류 0 · 주의 0. s28·s30·s34의 85% 화면도 확인했다.

**보완 — '직접 조립한 사물' 오류 (같은 날)**
- 증상: 연재5 s02(조명·감시 회로)·s03·s26·s29(차륜·환기 팬·냉각)가 여전히 블록 조합으로 남았다. rev.3.1 이전 방식으로 사물을 블록으로 직접 조립한 장면이라 '빈 타일 반복'(빈 타일 3개 이상)에 걸리지 않았다.
- 수정:
  - `kit.js`에 `CK.PROP_WORDS`(항목 낱말 → 그림 짝)를 더했다.
  - `scene_check.mjs`에 **직접 조립한 사물** 오류를 더했다. 조건은 둘이다.
    - DESIGN items에 그림 낱말이 있다.
    - 이름표 붙은 도형이 그림 없이 블록 2개 이상(강조 덧그림·바닥 판 제외)이다.
  - 블록 하나짜리 층(s36 우선순위 더미)과 사물이 아닌 단계 타일(s43~45)은 잡지 않는다.
  - KIT.md·SKILL.md·카드 프롬프트에 같은 규칙을 넣었다.
- 검증: 연재5 전체 점검에서 정확히 s02·s03·s07·s26·s29만 오류로 잡혔다.
- 점검하고 고치기(Claude, 93초) 뒤 46장면 오류 0이 됐다. s02 전구·기판, s29 바퀴·팬·기판, s26 분류 그림 넷, s07 출입문으로 바뀌었다.
- s03은 손으로 다듬었다. 처음엔 "객실 조명 한 등" 이름표가 전구를 가렸는데, 원인은 **키트 버그**였다.
  - `K.pinOver`가 `getBBox`만 써서 `CK.lift`로 들어 올린 이동을 빼먹었다. 이제 도형의 화면 행렬로 SVG 좌표 상자를 계산한다.
  - 차체를 큰 객차 그림(`propTile` train, u 280)으로 바꾸고, 지붕 위에 꺼진 전구(lamp)를 얹었다.
  - 넓은 제목 상자를 글자 폭으로 줄여 겹침 오류를 없앴다.
- 전체 재점검은 오류 0이다. 렌더 v003을 진행했다.

**남은 일**
- 실제 강의 하나를 새로 만들거나 '점검하고 고치기'로 돌려, 제작 도구가 그림을 고르는지 실측해야 한다.
- 연재5 s26·s28·s30·s34·s36은 아직 예전 그대로다. 고치기로 다시 맡겨야 바뀐다.
- 평면 도식(F)·인용 카드(A) 안의 작은 평면 기호는 아직 없다.

## 썸네일 A 시안 — 바탕·틀은 b·c와 통일 (2026-12-15)

**왜**: 2026-12-14 규칙(아래 절)으로 A 를 하늘·민트·연노랑 배경으로 만들었더니, 세 시안을 나란히 보면 A 만 다른 시리즈처럼 보였다. 사용자 요청: 그림은 지금처럼 밝게 두고 배경만 b·c 와 통일, 앞으로의 생성에도 유지.

**무엇을**
- `prompt_thumb` a 규칙: "배경은 크림색 대신 밝은 색 면" → "바탕·틀은 b·c 와 통일 — 같은 크림 배경 한 가지, 같은 왼쪽 주색 띠, 같은 높이의 기준선과 시리즈 한 줄, 같은 태그 모양과 색 값. 배경 색면·색 분할·그라디언트 배경 금지, 밝은 색은 그림 안에만. 기준선이 그림과 겹치면 글자 쪽에만". 그림 종류를 b·c 와 다르게 하는 규칙은 그대로.
- notes.json a 설명은 'b·c 와 다른 점(그림 종류)'만 적게 함. `THUMB_LAYOUT` a 라벨에 "같은 바탕", 피드백 우선 문구에서 "a 의 밝은 배경" 예시 삭제.
- 강의 폴더(git 비추적): 연재7 a(하늘·민트 + 연노랑 분할 → 크림·청록 띠·오른쪽 기준선·남색 태그), 연재5 a(민트 두 면 → b·c 와 같은 `main` 띠·기준선, 제목 2줄을 강조색으로)를 손으로 고치고 `tools/thumbnail.py capture` 로 다시 캡처. 그림 SVG 는 그대로.

**검증**: 두 편 a.png 를 b·c 와 나란히 열어 확인 — 바탕·띠·기준선·태그 일치, 겹침·잘림 없음. `app.py` 구문 검사, Studio 재시작.

2026-12-17에는 A 그림의 채움·선·강조점도 B·C 팔레트에서 고르고, 하늘색과 노란색 계열을 제외하도록 생성 지시문을 수정했다.

**남은 일**: 새 규칙으로 시안을 새로 만들었을 때 A 가 실제로 같은 바탕으로 나오는지 확인.

## 썸네일 A 시안 — 밝은 그림 중심으로 차별화 (2026-12-14)

**무엇·왜**
- 7단계 '시안 3개 만들기'에서 A(왼쪽) 채택이 드물다(기록상 9개 프로젝트 중 채택 7건: A 1 · B 2 · C 4). 3편·RAMS·전동차 시안을 나란히 보니 A·B 가 **같은 근거 그림을 크기·위치만 바꿔** 쓰고, 세 시안 모두 같은 크림 배경 + 템플릿 구도라 A 가 B 의 축소판으로 보였다.
- `prompt_thumb`: 세 시안의 주 그림은 모두 달라야 한다는 규칙, 만드는 순서 b → c → a. A 는 템플릿 구도를 따르지 않는 **밝은 그림 중심** — b·c 를 다 쓴 뒤 그 둘과 다른 종류의 그림(곡선·면적·도넛·흐름·사물 장면, 또는 같은 데이터의 다른 관점)을 화면 55~65% 크기로, 면을 채운 밝은 색으로. 배경은 크림 대신 밝은 색 면(이 시안만 배경 규칙보다 우선), 어두운 면 금지, 수치는 그림 안 이름표로. notes.json 에 b·c 와 다른 점을 적게 했다.
- `THUMB_LAYOUT['a']` = "밝은 그림 중심 (b·c와 다른 그림)" — 시안 카드의 구도 설명에 그대로 보인다.

**검증**
- 연재4 로 `prompt_thumb` 를 출력해 새 규칙이 들어간 것을 확인, Studio 재시작 200. 실제 시안 생성(모델 사용)은 아직 하지 않았다.

**후속 — 고치기 피드백 우선 (2026-12-14)**
- 3편 A 를 손으로 차콜·오렌지·검정·회색으로 바꾼 뒤 Studio '고치기'(피드백 "개정 반영")가 돌자, Codex 가 A 규칙의 '밝은 배경·어두운 면 금지'를 따라 민트색으로 되돌렸다.
- `prompt_thumb` 피드백 절: 피드백이 색·배경·구도를 정하면 시안별 규칙보다 우선, 피드백에 없는 부분(지금 시안의 색·배경·문구·그림)은 그대로 둔다. Studio 재시작 200.

**남은 일**
- 다음 '시안 3개 만들기'에서 A 가 B·C 와 다른 그림·밝은 배경으로 나오는지 확인하고, 채택 비율을 계속 본다.

## 제작 도구 실패 원인 안내 (크레딧·로그인) (2026-12-11)

**무엇·왜**
- 정비간격최적화 연재4 장면 제작(Codex, 13묶음)이 묶음 10 '3D 비율 맞추기'에서 `ERROR: Your workspace is out of credits` 로 끝났다. 장면 50개는 이미 다 있었는데 로그 끝 안내는 "'바뀐 행만 반영'으로 남은 장면을 이어서 만드세요" — 남은 장면이 없어 사용자가 할 일을 알 수 없었다.
- 같은 날 기획 초안 3회가 Claude 로그인 만료로 1초 만에 실패했는데, 로그 끝까지 읽어야 원인이 보였다.
- `stop_reason(out)`: 실패한 단계 출력에서 크레딧·사용 한도(`out of credits`·`usage limit`·`quota`)와 로그인 만료(`Failed to authenticate`·`reached its time limit`·`not logged in`)를 찾아 "멈춘 이유:" 줄을 남긴다(단일 작업도).
- 묶음 작업에서 멈춘 단계 이름에 점검·3D 비율·고치기가 들어 있으면 "장면은 모두 만들어졌습니다 — 5단계 장면 점검의 '점검하고 고치기'로 이어서 하세요(제작 도구를 바꿔도 됩니다)"로 안내한다. 장면 묶음에서 멈춘 경우는 기존 안내 그대로.

**검증**
- 실제 로그 2건(연재4 codex-visuals, claude-plan 11:44:45)에 `stop_reason` 을 돌려 각각 크레딧·로그인 문구가 나오고, 정상 문자열은 빈 값임을 확인. Studio 재시작 후 200.
- 연재4 현재 상태: 크레딧이 끊기기 직전 s18·s43 이 3D 로 바뀌어 저장됐고 점검 결과 새 오류 없음. 전체 오류 11(s07 떠 있는 선, s25 스크립트 오류, s37·s41 글자 겹침), 3D 14/50(28%).

**남은 일**
- 연재4: '점검하고 고치기'를 Claude 로 실행해 4장면 오류와 3D 비율(1장면 이상 더)을 마무리.

## 3D 비율 맞추기 · 떠 있는 선 점검 (2026-12-10)

**왜**: '고장 데이터 구조화 (연재 3편)'(Codex 제작, rev.3) 렌더에서 3D 장면이 하나도 없었다(36장면: F 31 · C 3 · T 2). 또 3:50 무렵(s33)에 아무것도 잇지 않는 가로·세로 막대가 나왔다 사라졌다.
- 3D 0: 내용이 입력 칸·코드·등급 중심이라 '3D 는 높이·부피·위치가 뜻일 때만'을 Codex 가 글자 그대로 따랐고, 구성표의 도해 칸도 표·격자 말투였다. 무엇보다 '3D 30~50%'는 권장 문구뿐이고 Studio 점검은 배분을 집계만 해서 아무것도 다시 맡기지 않았다(rev.3 의 빈틈). Claude 로 만든 1편 16%·2편 7% 도 권장 미만.
- s33 막대: Codex 가 `<path id="s33-v" d="M1130 546v48">`·`s33-h` 를 좌표로 직접 그리고 '형식은'·'등급은'에 맞춰 그렸다 바꿨다. 잇는 대상이 없어 뜻 없는 막대. 점검에 이런 항목이 없었다.

**무엇을**
- `scene_check.mjs`
  - 오류 '떠 있는 선': 곧은 막대 모양 선(짧은 변 < 12px)의 양 끝 60px 구간이 글자·채운 도형·상자 테두리·다른 선 어디에도 40px 안으로 닿지 않고, 그 선이 보이는 모든 시점에서 그렇다.
  - `--want-3d 30,60` 이면 summary.ratio_warn. `--shots <폴더>` 시점별 화면 저장(확인용).
- `app.py`
  - `mode_tally_note()`: 블록 강의의 2번째 묶음부터 지시문에 지금까지의 방식 배분과 더 필요한 3D 수를 넣는다(실행 직전 계산 — cmd 를 callable 로).
  - `card_check_steps`: 점검 → **3D 비율 맞추기**(전체 제작 · 사물 그림 blocks · 3D < 30% 일 때, F 장면 DESIGN 줄 목록을 주고 최대 부족분만큼 설계 모델이 골라 3D 로 다시 그림, 억지 3D 금지) → 점검 → 오류 고치기 → 다시 점검. 고치기 지시에 떠 있는 선 처리법.
  - 동작 `scene_fix` + 5단계 점검 상자 '점검하고 고치기' 버튼(다시 전체 제작하지 않고 지금 장면 보완). 점검 상자에 비율 경고 줄.
- `KIT.md`: '3D 후보 찾기'(계층 → 쌓는 블록 · 순서·등급 → 기둥 · 같은 집합 → 번호 타일 · 실제 사물·배치 → 블록 줄 · 3D 로 옮기지 않는 것), '선은 무언가를 잇는다'.

**검증**
- 첫 규칙(한쪽 끝만 떠도 오류, 모든 선)은 3편에서 44건 — 화면을 보니 화살촉을 같은 path 에 그린 화살표(s06), 이름이 나중에 붙는 가지선(s23), 열린 시간축(s13), 차량 윤곽선(s08)이 오탐. 양 끝 · 보이는 동안 내내 · 곧은 막대만으로 좁혀 **3편 s33 두 선만** 잡히고 1편 45·2편 41장면은 0건.
- 3편 지시문 미리 만들기: 단계 5개, 3D 비율 맞추기 = 후보 F 31장면 중 최대 11개 · opus.
- **3편에 적용**('점검하고 고치기', Claude): 3D 비율 맞추기(opus, 763초, $4.60)가 11장면을 3D 로 — s06 편성 차량 줄(E) · s08·s09·s12 계층 쌓기(B) · s10·s24·s29·s30 타일(E) · s25–s27 등급 기둥(D, 높이는 순서만 · 수치 지어내지 않음). 3D 0% → 31%. 이어 고치기(sonnet, 36초, $0.30)가 s33 두 막대 제거 → 다시 점검 오류 0 · 주의 4(s25·s26 이름표 관련). 장면 화면 확인 뒤 새 버전 렌더. 원래 장면은 scratchpad 백업.

## 프로젝트 그룹 (연재물 묶기) (2026-12-10)

**왜**: 프로젝트가 늘면서 연재물(예: 신뢰성공학 연재 1·2편)이 다른 프로젝트 사이에 흩어져 보였다. 설정 창의 프로젝트 카드를 그룹으로 묶어 관리하고 싶다는 요청.

**무엇을**
- 그룹은 프로젝트마다 `lecture.json` 의 `group` 값 하나다(최대 40자, 빈 값이면 키를 지움). 그룹 목록을 따로 저장하지 않으므로 마지막 프로젝트를 빼면 그룹도 사라진다.
- API: `POST /api/lectures/<slug>/group {group}`, `POST /api/groups/rename {old, new}`(그 그룹의 모든 프로젝트를 바꿈. new 가 비면 그룹 해제). `/api/lectures` 목록에 `group` 이 붙는다. 새 프로젝트 생성(`new_lecture`)도 `group` 을 받는다.
- 설정 창 목록(`renderProjectList()`): 그룹 이름 순(숫자 자연 정렬)으로 칸을 나누고 맨 끝에 '그룹 없음'을 둔다. 칸 안은 폴더 이름 순(1편·2편…). 그룹이 하나도 없으면 머리줄 없이 예전처럼 보인다.
  - 머리줄: `▾ 그룹 이름 n` 을 누르면 접힘(브라우저 `studio_folded_groups` 에 기억). 지금 연 프로젝트가 있는 그룹은 접혀 있어도 펼쳐 보인다. '이름 바꾸기' 버튼.
  - 카드를 다른 그룹 칸에 끌어 놓으면 옮겨진다. 카드의 `⋯` 버튼은 이름을 직접 입력해 새 그룹을 만들거나 뺀다.
  - 새 프로젝트 칸에 '그룹' 입력(기존 그룹 자동 완성 `datalist`).

**검증**: 임시 프로젝트 3개(`lectures/zz-그룹시험 1~3`)로 API(지정·이름 바꾸기·41자 거부·잘못된 경로 404)와 설정 창(1480px: 그룹 칸 2개, 3편을 끌어 놓아 그룹 이동, 접기·펴기, 콘솔 오류 0)을 확인한 뒤 임시 프로젝트를 지웠다. 실제 프로젝트의 그룹은 지정하지 않았다.

**이어서 — 새 프로젝트 입력을 제목 하나로**: '프로젝트 이름'(= `lectures/` 폴더 이름, 겹치면 안 됨)과 '제목'(카드·기획에 쓰는 이름)을 따로 받았는데, 카드에는 제목만 보여 폴더 이름이 겹치는지 알 수 없었다. 사용자가 이름 `신뢰성공학 연재` 로 만들다 '이미 있는 프로젝트입니다'를 만난 것(그 폴더는 제목 "MTBF, MTTR…" 프로젝트). 이제 제목만 받고 `slug_from_title()` 이 폴더 이름을 만든다 — 쓸 수 없는 문자는 공백으로, 60자로 자르고, 겹치면 `-2`·`-3`. 폴더 이름을 직접 정하려면 '폴더 이름 직접 정하기' 칸(접힘). 연재 이름은 그룹 칸에 쓴다. 검증: 함수 5가지 입력(괄호·콜론·`../`·기호만·기존 이름), 빈 제목 거부, 실제 생성 1건(제목·그룹 저장 확인 후 삭제), 설정 창 콘솔 오류 0.

**남은 일**: 그룹 칸이 늘면 세로가 길어진다 — 접기로 관리. 작업 화면(설정 창 아님)에는 프로젝트 목록이 없어 그룹 표시도 없다.

## 프로젝트 목록 7칸 정방형 카드 (2026-12-10)

**요청**: '프로젝트 · 설정' 창의 프로젝트 목록을 정방형 카드 7칸으로 배치해, 길게 늘어지던 스크롤을 정리한다.

**무엇을** (`studio/index.html`)
- 설정 창(`.settings-window`)의 왼쪽 칸 최대 폭을 680 → 1400px로 넓혔다. '새 프로젝트'·'이 PC 설정' 카드는 680px 가운데 정렬로 그대로 두었다.
- `#lectures` 를 `grid` 7칸(1100px 이하 5칸, 760px 이하 3칸)으로 바꾸고, 카드는 `aspect-ratio:1` 정방형으로 했다.
  - 카드 안 위쪽에 제목(최대 4줄, 넘치면 생략), 아래쪽에 `n/7 승인` 과 단계 막대 7칸을 둔다.
  - 삭제 `×` 는 카드 오른쪽 위로 옮겼다. 제목 전체는 `title` 툴팁으로 본다.
- `loadList()` 의 카드 마크업에 `.t`·`.meta`·`.dots` 를 추가했다. 작업 화면(설정 창 아님)에서는 이 칸이 숨겨져 있어 영향이 없다.

**검증**: Chromium으로 `?settings=1` 을 열어 확인했다. 1600px 폭에서는 7칸·카드 185×185로 프로젝트 7개가 한 줄에 들어갔다(목록 끝 y 291). 1000px 폭에서는 5칸으로 바뀌었다. 콘솔 오류는 없었다. 캡처는 `docs/images/studio/0-projects.png`.

**이어서 — 새 프로젝트 · 이 PC 설정도 한 화면에**
- 아래 두 카드를 `.setgrid`(340px + 나머지)로 나란히 놓았다. '이 PC 설정'은 설정 창에서 펼친 채로 열리고(`#pcSettings.open`), 접는 표시를 숨겼다.
- 설정 항목은 라벨 + 입력을 `.f` 로 묶어 3열 grid로 놓았다(1100px 이하는 1단·2열). 체크박스·설명·버튼 줄은 `.wide` 로 전체 폭을 쓴다.
- 높이를 줄였다.
  - 입력칸 위아래 여백 6px, 라벨 12px.
  - '권장값' 버튼과 설명, '저장' 버튼과 저장 위치 안내를 각각 한 줄로 합쳤다.
  - 두 줄로 접히던 라벨 4개(묶음 크기 Claude·Codex, 볼트 폴더, Raw 노트 폴더)를 줄였다. 빠진 설명은 `title` 툴팁으로 남겼다.
- 설정 팝업 크기를 610×780 → 화면에 맞춘 최대 1480×1040으로 키웠다(`openSettings`). 610 폭에서는 7칸이 3칸으로 줄어들기 때문이다.
- 검증: 1480×940 뷰포트에서 문서 높이 943px로, 프로젝트 7칸 · 새 프로젝트 · 설정 3열 · 저장 버튼이 한 화면에 들어갔다(이전 1068px). 1000px 폭에서는 1단 배치다. 콘솔 오류는 없었다. 캡처는 `docs/images/studio/0-projects.png` 를 갱신했다.

## 엔딩 시안 C 채널 원 위로 (2026-12-10)

**요청**: YouTube Studio 최종 화면 편집기에서 구독 요소를 시안 C(웜 키네틱)의 채널 원에 맞추면, 요소가 아래쪽 재생 컨트롤·그라데이션에 가려진다. 더 위로 올려 달라.

**원인**: 시안 C의 채널 원은 y 640–936(1080 기준, 아래 끝이 화면 높이의 87%)으로 화면 아래 끝에 너무 가까웠다. 위쪽 세 줄(좋아요·구독·알림 설정, 120px 글자)이 y 148–566을 차지해 원을 올릴 자리가 없었다.

**무엇을** (`tools/endcard.py` 시안 c)
- 세 줄을 줄였다: 글자 120 → 96px, 체크 상자 110 → 92px, 줄 간격 146 → 110px, 시작 y 148 → 140.
- 채널 원을 top 640 → 500으로 올렸다. 원은 y 500–796(아래 끝 74%)이다. 원 크기 296px(YouTube 구독 요소와 같은 크기)는 그대로 두었다.
- 시안 A(원 y 640)·B(600)는 이번에 바꾸지 않았다.

**검증**: RAMS 강의의 시안 C를 `tools/endcard.py make … --ids c` 로 다시 렌더했다. 정지 화면에서 세 줄과 원 테두리 사이 여백이 약 30px이고 겹침이 없는 것을 확인했다.

**남은 일**: YouTube Studio에서 구독 요소를 새 원 위치(1080 기준 좌상단 약 132, 500)로 다시 옮긴다. 이미 이 엔딩을 붙여 렌더한 버전은 다시 렌더해야 반영된다. A·B도 같은 문제가 보이면 같은 방식으로 올린다.

## 카드 버전 표기 rev 로 통일 (2026-12-10)

**요청**: 카드 버전 표시를 rev 로 통일.

**무엇을**
- 카드 이름·요약·주의·옵션 설명과 스킬 메모의 `v.N` 표기를 `rev.N` 으로 바꿨다. 심플 블랙·심플 그린은 '(v.3.1)' → '(rev.3.1)'이고, 클로드 스타일은 이미 rev.2 였다.
- 대상 파일
  - 카드: `studio/styles/simple-*.json`
  - 설치 원본: `studio/styles/updates/simple-*` 의 json·SKILL.md·규칙 md·install.sh·견본 html·dot-track.js
  - 설치본: `video-skills/simple-*`
  - 바꾼 곳은 모두 202곳이다.
- 정규식은 `(?<![A-Za-z])v\.(\d)` 다. 이미 `rev.2` 인 곳과 카드 id·폴더 이름(`simple-black-v3`, `before-v3/`)은 바뀌지 않는다.
- 바꾸지 않은 것
  - 이전 규칙 보관본 `video-skills/simple-green/before-v3/`.
  - 이 DEVLOG 의 지난 항목(당시 표기 그대로).
- `README.md` 도 사용자 확인 뒤 함께 바꿨다(그 파일의 1~3단계 이름 변경도 같은 커밋에 들어감).

**검증**
- Studio 를 재시작한 뒤 `/api/styles` 에서 카드 이름이 '심플 블랙 대비 화면 연출 (rev.3.1)' · '심플 그린 화면 연출 (rev.3.1)' · '클로드 스타일 화면 연출 (rev.2)' 로 나왔다.
- 설치본과 설치 원본의 json 은 `cmp` 결과 같다.

## 클로드 스타일 rev.2 — 뜻이 먼저, 도형은 나중 (2026-12-10)

**요청**: '신뢰성공학 연재 1편 RAMS 용어 지도'를 rev.1 카드로 렌더해 보니 화면이 나레이션을 제대로 전달하지 못하는 장면이 있었다. 사용자가 짚은 네 장면을 기준으로 .md 를 고치고 rev 를 올린다.

**원인** — 장면 파일과 BUILD_KIT.md 를 직접 읽어 확인했다.
- SKILL.md 9절이 shape 마다 블록 배치를 정해 두었다. 구성표 '배치' 기본값도 shape → A~E 로만 이어졌다. 그래서 대상이 없는 안내 문장(s04)에도 E 번호 타일이 깔렸다. s04 는 `items: slot-first/second/third` 빈 큐브였다.
- 도형마다 이름표를 붙이라는 규칙이 없었다. 키트는 `board()` 로 블록을, `label()` 로 라벨 열을 따로 그렸다. s40 은 이름 없는 판 세 장 옆에 라벨 x=1430 열이 따로 섰다.
- 같은 집합의 개념을 다루는 규칙이 없었다. s09 의 '+ 상호작용'은 도해 밖 x=1460 에 놓였다.
- 글 중심·2D 배치가 없어서 범위 관계(s05)도 3D 판·원·흩어진 라벨로 그려졌다.

**무엇을** (`studio/styles/updates/claude-style/` → `install.sh` 로 `video-skills/claude-style/`·`studio/styles/claude-style.json` 에 반영)
- SKILL.md
  - 머리에 판 이력 표를 넣었다.
  - **0절 '장면 설계 순서'(최우선)** 를 신설했다. 장면마다 한 줄 메시지 → 이름 붙은 항목(도형 수 = 항목 수) → 방식 표(T·A·C·F·3D) → 연결 점검 순서로 정한다. 연결 점검은 40px 이내 이름표, 같은 data-target, 집합 개념은 도해 안에, 가림 시험, 흩어짐 금지다. 장면 파일에 `// DESIGN:` 줄을 남기고, 방식 비율 권장값을 둔다.
  - 2절에 평면 부품과 글 중심 제목을 넣었다. 4절에는 배치 T·F, 3D 이름표, 글자 크기, '같은 집합 라벨은 같은 크기'를 더했다.
  - 9절을 'shape 는 출발점, 방식은 내용으로'로 다시 썼다. 고친 예 네 장면(s04·s05·s09·s40)도 넣었다.
  - 10절에 금지 패턴 5줄, 12절에 합격 조건 4줄을 더했다. 보고 한 줄에는 방식 배분과 바꾼 장면을 추가했다.
- 공용 부품
  - `claude.css` 에 rev.2 절을 추가했다: `.headline`, `.flat`(`.xl`·`.hi`·`.ghost`), `.range`, `.flat-link`, `.group-tag`, `.pin`, `.leader`, 무대별 `--flat-*` 변수.
  - `iso.js` 에 `view().at()`(이름표 위치)와 `view().link()`(관계선)를 추가했다. 기존 함수는 바꾸지 않았다.
- 견본 3장을 추가했다. 이 강의 나레이션 그대로 썼다.
  - `scene-T`: s04 글 중심.
  - `scene-F`: s40 식 + 빠진 시간 점선 상자.
  - `scene-R`: s09 R·A·M·S 이름표 + 테라코타 관계선 + 같은 크기 '상호작용'.
- `claude-style.json`
  - 이름을 '클로드 스타일 화면 연출 (rev.2)'로 바꾸고 요약·주의를 고쳤다.
  - 견본을 7장(T·F·R + A·B·C·E)으로 늘렸다.
  - 제작 지시에 0절 네 단계, `at`·`link`·평면 부품, 합격 조건, 보고 항목을 넣었다.
  - 구성표 '배치'에 `auto`·T·F 선택지를 추가하고, 기본값을 `auto`로 바꿨다(터미널 C·인용 A 만 고정). shape 이름은 '이야기 모양'으로 바꿨다.

**검증**
- Chromium 1920×1080 으로 견본 3장을 렌더해 눈으로 봤다. 화면 밖으로 나간 글자 상자는 0개였다.
- 첫 렌더에서 세 가지를 고쳤다.
  - T: 테라코타 두 곳 → 한 곳.
  - F: 대본에 없는 설명 문장 두 개를 뺐다.
  - R: 이름표를 꼭짓점 옆으로 옮겼다.
- Studio 를 재시작한 뒤 이 강의에서 확인했다.
  - 카드 이름 '(rev.2)'로 나온다.
  - 제작 지시에 0절·DESIGN·견본 7장이 들어간다.
  - 구성표 배치 기본값이 auto 39 · C 5 · A 1 로 계산된다(사람이 고른 값은 없음).

**남은 일**
- 이 강의를 '이 구성으로 장면 제작'(전체)으로 다시 만들어 렌더 비교. 키트(kit.js)가 rev.1 문법으로 만들어져 있어 부분 반영으로는 안 바뀐다.
- 재제작 후 방식 배분(3D/F/T)이 권장 범위인지, 이름표 거리 검사가 실제로 돌았는지 보고 줄로 확인.
- 견본 A·B·C·E 는 rev.1 그림이라 이름표가 떨어져 있다. 필요하면 rev.2 이름표로 다시 그린다.

## 장면 제작 기록 내려받기 (2026-12-09)

**왜**: 장면 제작 로그는 `build/logs/<시각>-<kind>.log`로 남았지만 Studio에서는 진행 창의 마지막 12,000자만 볼 수 있었다. 작업이 끝나면 다시 찾을 방법이 없었고, 묶음 제작이 어디서 멈췄는지나 Codex·Claude 출력을 나중에 비교하려면 폴더를 직접 열어야 했다.

**무엇을**
- `run_job`: 로그 첫 줄에 `# Lecture Studio 작업 기록 · kind · 강의 · 시작 시각 · n개 묶음`, 마지막 줄에 `===== 작업 끝 · 성공/실패 (종료 코드) · n초 · 끝난 시각 =====`을 적는다. 모든 작업에 해당한다.
- `scene_logs(slug)`: 5단계 작업(`*-visuals`·`*-storyboard`·`snapshot`·`check`) 로그 목록을 만든다.
  - 결과는 끝 줄로 판정한다. 이전 로그는 실패 문구와 usage 행의 rc로 판정하고, 둘 다 없으면 '기록 없음'으로 둔다.
  - 사용량은 `usage.jsonl`에서 그 로그 시작부터 다음 작업 시작 전까지, 같은 kind인 행을 모은다. 강의당 작업이 한 번에 하나라 겹치지 않는다.
- `lecture_view`에 `scene_logs`를 추가했다.
- 라우트
  - `GET /api/lectures/<slug>/logs/<name>`: 로그 한 건을 첨부로 내려보낸다. 이름은 `LOG_NAME_RE`로 검사한다.
  - `GET /api/lectures/<slug>/scene-logs.zip`: 로그 전부와 `README.md` 요약표, 해당 `usage.jsonl` 행을 묶는다.
  - `GET /api/jobs/<id>/log`: 진행 창의 '로그 받기'.
  - 한글 파일 이름은 `send_download`에서 RFC 5987 `filename*`로 보낸다.
- 화면: 5단계 '제작 사용량' 아래에 **장면 제작 기록** 접이식 표를 두고, 진행 창에 **로그 받기 (.log)** 를 추가했다.

**검증**
- '머신러닝 기초 1강'에서 미리보기(QA) 작업을 실제로 실행했다. 로그 머리 줄과 끝 줄(`성공 … 38초`)이 기록됐고, 목록에 `완료 38초`로 나왔다.
- 이전 codex-visuals 로그(6묶음)는 usage 행으로 `완료 · 986초 · 304k 토큰 · gpt-6.2-sol, gpt-6.2-astra`로 판정됐다.
- zip은 `README.md`·`usage.jsonl`·`logs/…`로 구성됐다. 진행 창 다운로드의 `Content-Disposition`에 한글 이름이 들어가는 것도 확인했다.
- 경로 조작(`..%2Fx.log`)은 404로 막혔다.
- Chromium에서 5단계 표가 보였고, '전체 받기'를 누르면 `머신러닝 기초 1강-장면제작기록-….zip`이 내려받아졌다. 콘솔 오류는 없었다.

**핵심 파일**: `studio/app.py` (`scene_logs`, `scene_logs_zip`, `send_download`, `run_job` 머리·끝 줄), `studio/index.html` (`sceneLogBox`, `#jobLogDl`), `docs/USAGE.md`, `docs/images/studio/5b-scene-logs.png`

**남은 일**: 4·6·7단계 작업 로그는 진행 창의 '로그 받기'로만 받을 수 있다. 단계별 목록이 필요해지면 `SCENE_LOG_KINDS`처럼 kind 묶음을 추가한다.

## 참고 영상 분석 통합 — 측정 + 해석 + 가이드 카드 + 강의 카드 초안 (2026-12-09)

**왜**: '참고 영상 측정'(시리즈 가이드)과 '참고 스타일 → 스타일 메모'가 따로 있었고, 같은 영상('5분만에 이해하는 핵심 개념')을 두 기능으로 분석한 결과가 서로 반쪽이었습니다.
- 측정 결과에는 숫자만 있었습니다. 해석이 없어 '눈으로 채울 항목'이 비어 있었고, 가이드 카드 규칙도 상투문이었습니다. 같은 `contact.jpg`가 두 칸에 들어가 있었습니다.
- 스타일 메모에는 움직임과 전환이 "근거 부족"으로 남았고 효과 사양표는 모두 "(추정)"이었습니다. 원인은 세 가지입니다.
  - 메모는 14:35에, 측정은 14:37에 끝나 메모가 측정을 보지 못했습니다.
  - YouTube 페이지를 웹에서 읽지 못했습니다(Codex에는 네트워크가 없습니다).
  - **Codex 경로에는 스크린샷이 `--image`로 전달되지 않았습니다.**
- 가이드를 적용하면 측정 시트 전문(9.5KB, 전환 40행과 초당 수치 765개)이 장면 지시마다 들어갔습니다.

**1단계 — 바로 고친 것**
- `ref_view.brief_stale`: 측정이 분석보다 새로우면 경고합니다.
- 가이드를 적용할 때 측정 시트 대신 요약만 넣습니다. 새 측정은 `digest.md`를, 옛 카드는 `spec_digest()`를 씁니다. 이 강의의 가이드 지시는 9.5KB에서 1.3KB로 줄었고, 분석이 붙으면 분석과 요약을 합쳐 6.6KB입니다.
- `load_series_library`가 같은 그림을 두 번 쓰는 칸을 지웁니다. `series_images`는 없는 그림 파일을 빼서, 다른 기기에서 Codex `--image`가 멈추지 않게 했습니다.
- 같은 강의에서 같은 영상을 다시 재면 카드를 새로 만들지 않고 같은 카드를 고칩니다. 예전에는 잴 때마다 카드가 하나씩 늘었습니다.

**2단계 — 한 작업으로 통합 (`analyze_ref`)**
- **① 측정**: `ref_measure.py`가 `key_frame_times()`로 대표 장면을 고르고 `key_frames()`로 저장합니다.
  - 장면마다 60% 지점을 후보로 잡고, 96×54 색 프레임의 최원점 표본추출(장면이 길수록 가산)로 서로 다르게 보이는 8장(`frames/f01~f08.jpg`)을 뽑습니다.
  - `digest.md`도 씁니다. 세기 100 이상 전환은 '바탕·무대 교체 추정'으로 셉니다.
  - `youtube_reference.py`는 `--write-info-json`으로 제목·설명·챕터를 `meta.json`에 남깁니다.
- **② 해석**: `prompt_analysis()` 하나를 Claude와 Codex가 함께 씁니다.
  - 근거는 파일로만 줍니다. 웹 접속은 하지 않으며, 일반 링크는 Studio가 `link_info()`로 미리 읽어 둡니다.
  - 그림은 `analysis_images()`(대표 장면, 시트, 스크린샷)입니다. Codex에는 `--image`로, Claude에는 경로로 같은 목록이 갑니다.
  - 결과 `analysis.md`는 `check_analysis()`가 같은 기준으로 검사합니다. 제목 13개, `IMAGE_STYLE`, 실제 파일을 가리키는 '기준 화면' 줄이 있어야 합니다.
- **③ 가이드**: `register_measured_series_guide()`가 측정 직후 숫자 카드를 만들고, 해석 뒤에 분석과 AI가 고른 기준 화면 3~5장을 붙입니다.
  - '이 강의에 적용할 점'은 카드에서 빼고 그 강의의 `brief.md`에만 남깁니다.
  - 같은 강의에서 가이드를 적용하면 `ref_hint`는 이 강의 몫만 덧붙여 중복을 막습니다.
- `run_job`의 단계 명령은 함수로 넘길 수 있습니다. 해석 명령은 측정이 만든 그림이 생긴 뒤에 만들어야 하기 때문입니다.
- 작업 종류는 고른 도구에 따라 `claude-analyze-ref` 또는 `codex-analyze-ref`입니다. 예전 동작(`measure_ref`·`measure_youtube`·`make_brief`)도 이 흐름으로 들어옵니다. `make_brief`는 해석만 합니다.
- UI 입력은 시리즈 가이드의 '참고 영상 분석' 한 곳으로 모았습니다(링크, 구간, 영상, 스크린샷, **분석하기**, **해석만 다시**). ①의 참고 스타일 줄은 상태와 바로가기만 보여 줍니다.

**3단계 — 강의 카드 초안 (`POST /api/series/<id>/card`, `card_draft_job`)**
- ① AI가 분석, 측정 요약, 기준 화면을 보고 `video-skills/ref-<id>/SKILL.md`를 씁니다. 절 구성은 손으로 완성한 `claude-style` 카드와 같은 12절입니다.
- ② 기존 `prompt_analyze`(강의 카드 예시 지시 추가)가 옵션과 장면 구성표를 채웁니다.
- 카드는 `draft`로 등록되고, 기준 화면을 `images`로 갖습니다. 가이드에 `card_style`을 남겨 버튼이 '다시 만들기'로 바뀝니다.

**Claude·Codex 같은 알고리즘 확인**
- 지시문이 글자 그대로 같습니다. Codex에는 공통 머리말 한 줄만 더 붙습니다. 해석과 카드 초안 모두 비교했습니다.
- 그림 목록이 같습니다. Codex는 `--image` 13장(대표 장면 8 + 시트 2 + 스크린샷 3), Claude는 프롬프트에 같은 경로가 들어갑니다.
- 검사와 등록 함수가 같습니다.
- 실제 실행 결과('머신러닝 기초 1강', 참고 영상 AO9IMY-7d5k)
  - Codex 전체 흐름(YouTube 받기, 측정, 해석): 통과, 60.7k 토큰. 큰 전환 119초를 f03 → f04 장면과 맞춰 '먹색 등각 무대 → 크림 콘솔'로 해석했습니다.
  - Claude 해석만 다시: 통과, 96초. 큰 전환 4회를 모두 '먹색 ↔ 크림 무대 교체'로 해석했고, '개념은 먹색, 실습은 크림'이라는 규칙도 찾았습니다.
  - 두 결과 모두 13절이고, 측정 숫자를 인용하고, 효과 사양표가 9줄과 12줄입니다. 기준 화면은 각자 다른 5장을 골랐습니다.
- 카드 초안: Claude로 실행해 통과했습니다(101초, 두 단계). `ref-91d01e7f84` 카드가 생겼습니다.
  - SKILL.md 16KB, 12절, `IMAGE_STYLE` 포함. 옵션 7개(강조색·자막·무대·단원 배지·출처 줄·타이밍·음악).
  - 이 강의에 대입해 계산해 봤습니다. 지시문 16.2KB에 빈칸이 없고, 견본 5장이 붙고, 구성표 45행이 나옵니다. 배치는 A17·C10·E8·D6·B3, 무대는 먹색 30·크림 15입니다.
  - 실행 뒤 고친 것 두 가지입니다.
    - 초안이 글꼴을 `claude-style` 카드 폴더에서 빌려 오게 써서, 저장소의 `studio/thumb/fonts`를 카드 폴더 `fonts/`로 복사하고 지시문에도 그 폴더만 쓰라고 넣었습니다.
    - YouTube 제목의 `| 부제`가 카드 이름을 너무 길게 만들어 앞부분만 쓰게 했습니다.

**핵심 파일**: `tools/ref_measure.py`(`key_frame_times`·`key_frames`·`digest_md`), `tools/youtube_reference.py`(`write_meta`), `studio/app.py`(`check_analysis`·`register_measured_series_guide`·`prompt_analysis`·`analysis_images`·`link_info`·`spec_digest`·`guide_text`·`card_draft_job`·`prompt_card_draft`·`run_job` 지연 명령), `studio/index.html`(`referenceMeasurement`·`analyzeRef`·`cardDraft`·`refBox`), `.gitignore`(대표 장면 그림 제외)

**남은 일**
- 카드 초안은 SKILL.md와 옵션까지만 만듭니다. 견본 그림이나 공용 css·js는 직접 다듬어야 '클로드 스타일' 수준이 됩니다.
- 이미 git에 올라간 옛 가이드 그림(`measured-95ccb39c48`, `measured-ee292e9602`의 contact·cuts)은 손대지 않았습니다.

## 5단계 스타일 카드 목록 3칸 배치 (2026-12-09)

**무엇을·왜**: 카드 목록이 강의 동영상, 스토리, 짧은 클립 세 칸으로 균등하게 나뉘어 있었습니다. 그래서 카드 수가 가장 많은 강의 동영상 칸만 길게 늘어졌습니다. 사용자 요청에 따라 다음과 같이 바꿨습니다.
- 강의 동영상은 좌·중앙 2칸을 쓰고, 칸 안에 카드를 2열로 놓습니다.
- 스토리 애니메이션과 홍보·짧은 클립은 우측 1칸에 위아래로 놓습니다.
- 강의 카드는 소분류로 묶습니다.
  - 기본 엔진: `edu-video`, `edu-html`
  - 디자인 스타일 카드: `simple-green`, `simple-black-v3`, `claude-style`. 등록 순서가 아니라 고정 순서로 놓고, 새로 등록한 카드는 이 묶음 끝에 이름순으로 붙습니다.
  - 이전 버전: `style`
- 디자인 카드마다 반복되던 공통 설명(`강의 모션그래픽 · 1920×1080 · 길이 = 나레이션`)은 소제목으로 올렸습니다. 원문은 마우스를 올리면 보입니다.
- 우측 묶음은 이름순으로 놓습니다.
- `규칙 다운로드`와 `카드 삭제`는 카드 오른쪽에 세로로 쌓아 폭을 줄였습니다.

**검증**: Studio를 다시 시작하고 헤드리스 Chrome으로 '머신러닝 기초 1강'의 5단계를 1600px와 1000px 폭에서 찍었습니다.
- 1600px: 3칸이고, 강의 카드는 2열, 오른쪽에 스토리와 클립이 놓입니다.
- 1000px: 묶음이 위아래로 쌓이고, 묶음마다 카드가 2열입니다.
- 스크립트 오류는 0건입니다.

**핵심 파일**: `studio/index.html`(`LECTURE_GROUPS`, `styleGroups()`, `styleCard(s, active, kind)`, `.cats`·`.cat-main`·`.cat-side` CSS), `docs/images/studio/5a-style-groups.png`

**남은 일**: 디자인 스타일 카드에 새 카드를 고정 순서로 넣으려면 `LECTURE_GROUPS`에 id를 추가합니다.

## 영상 스타일 '클로드 스타일' 카드 (2026-12-09)

**요청**: 참고 영상(https://youtu.be/AO9IMY-7d5k)을 분석한 두 문서를 병합해 '클로드 스타일' 강의 동영상 카드를 만들고 등록한다.
- `5분만에-이해하는-핵심-개념-측정.md`: `ref_measure` 측정값.
- `5분만에-이해하는-핵심-개념-style.md`: 스크린샷 3장의 관찰 메모.
- 필요하면 기존 기획·대본·나레이션을 반영하고, 최근 카드를 분석해 완성도 있게 만든다.

**분석**
- 측정 문서
  - 팔레트: `#0C0C0E` 47%, `#E8E3DD` 31%, `#1D1D20` 8%, `#F4F0ED` 5%, 테라코타 2%.
  - 전환: 분당 10.5회, 82%가 점진 전환(9–18프레임).
  - 샷 길이 중앙값 4.4초.
  - 움직임 양: 평균 0.40, 중앙값 0.11. 부드럽게 보간되는 30fps.
- 관찰 메모: 크림·먹색 바탕, 3면 아이소메트릭 블록, 살구색 구절 강조, 떠 있는 카드, 터미널 패널의 현재 단계 주황.
- 스크린샷 3장과 접촉 시트(`style-ref/measure/contact.jpg`)도 직접 봤다.
  - 두 무대가 덩어리로 번갈아 나온다.
  - 바닥 판 위에 블록이 놓인다.
  - 왼쪽 위에 번호와 장 이름 표지, 아래 가운데에 자막이 있다.
  - 큰 테라코타 수치, 대각선 번호 타일 줄이 있다.
- 최근 카드 구조를 따랐다(심플 그린·블랙 v.3.1): SKILL 절 구성, json 옵션·구성표·images, 공용 코드 방식(`dot-track.js`).

**무엇** (`studio/styles/updates/claude-style/` → `install.sh`로 `video-skills/claude-style/`, `studio/styles/claude-style.json`)
- `SKILL.md`
  - 두 무대 색표와 대비. 테라코타 `#DD805C`는 크림 위 2.25:1이라 글자는 `#B85A38`(3.6:1)로 쓰고, 알약 안 글자는 먹색(5.7:1)이다.
  - 블록 tone 4종, 도형·질감, 인물 금지(참고 영상 캐릭터·로고·문장 사용 안 함).
  - 고정 요소(장 표지·출처·자막), 배치 A–E, 글자 크기.
  - 카메라 still/drift/focus(측정 근거), 전환은 디졸브 0.4초·빌드·컷, 등장 문법 표.
  - 이 강의에 적용할 점: 표본 = 큐브, 폴드 = 번호 타일, 봉인 = 뚜껑 블록, 절차 = 터미널, 원문 수치 = 큰 수치, 장 묶기.
  - 강조 L1–L3, shape별 적용, 금지 패턴, 효과 사양표(근거 열), FX 상수, 합격 조건, IMAGE_STYLE.
- 공용 코드
  - `reference/iso.js`: `Iso.view().block/tile/floor/shadow/faceText/pt`, tone별 면 색 고정.
  - `reference/claude.css`: 무대, `.chapter` `.source` `.pill(.hi)` `.quote` `.mark` `.term` `.bignum` `.caption`.
  - 둘 다 제작 도구가 복사해 고치지 않고 쓴다. bash 허용 목록에 `cp … claude.css/iso.js`, `cmp`를 더했다.
- 견본 4장(이 강의 대본·원문 값 사용)
  - A: 크림, 인용 카드(s09) + 훈련 큐브 격자 / 봉인 블록.
  - D(`scene-B`): 먹색, 기둥 106/36/36 + 큰 수치 106개(s18–s20).
  - C: 크림, 교차검증 절차 터미널(s26–s29).
  - E: 먹색, 5폴드 번호 타일 + 봉인된 시험 몫(s25–s28).
- `claude-style.json`
  - 옵션: 강조색, 자막(기본 켬), 무대 auto/dark/cream, 장 표지, 사물(블록/로컬), 강조 타이밍, 음악.
  - 프롬프트: `scenes.json`·`source.md`·`brief`를 읽고 장 표지를 묶도록 했다.
  - 구성표: shape·배치·무대·카메라·전환·장·문구·도해·큐. images는 견본 4장.
- `source/`: 두 분석 문서 원본. 참고 영상 프레임 접촉 시트는 공개 저장소라 넣지 않았다.
- `studio/app.py` `_smooth_runs()`: 구성표 열 기본값에 `min_run`/`max_run`을 받는다. shape에서 정한 무대가 장면마다 뒤집히지 않게, 2~5장면 덩어리로 묶는다.
  - 처음에는 반복해서 합치는 방식이었는데, 연쇄로 합쳐져 39장면이 먹색이 됐다. 앞에서 한 번만 훑는 방식(현재 구간 ≥ min_run이고 다음 장면도 원할 때만 전환, max_run에서 강제 전환, 짧은 끝 구간은 앞에 붙임)으로 바꿨다.
  - 다른 카드는 이 키가 없어 영향이 없다(그린·블랙 구성표 그대로).

**검증**
- 견본 4장을 헤드리스 Chrome으로 렌더하고, 글자 상자(알약·자막·큰 수치·카드·패널·표지)끼리의 겹침과 화면 이탈을 검사해 0건으로 맞췄다.
  - A: 블록 확대, 봉인 뚜껑을 paper로.
  - B: 라벨을 기둥 윗면 위로 계산 배치, 기둥 비율 0.045 → 0.036.
  - E: 봉인 블록을 stone + paper 뚜껑으로.
- `install.sh` 설치 후 '머신러닝 기초 1강'에 카드만 바꿔 계산했다(저장 안 함).
  - 프롬프트 빈칸 0개, 15,588자. 첨부 그림 4장.
  - 구성표 45행: 배치 A14·E12·B8·C6·D5, 카메라 still 27·drift 14·focus 4, 첫 장면 cut·나머지 dissolve, 마지막 drift.
  - 무대: 크림 25 · 먹색 20, 구간 길이 2~5.
- 규칙 문서 `claude-style-rules.md`를 이 강의 기준으로 생성했다(43,836자).
- Studio를 재시작해 카드 목록 맨 앞에 '클로드 스타일 화면 연출'이 나오는 것을 확인했다. 강의의 현재 카드(심플 블랙 v.3.1)는 바꾸지 않았다.

**남은 일**
- 실제 장면 제작(Codex)은 돌리지 않았다. 5단계에서 카드를 고르고 '형태별 1개씩' → '선택한 장면만 제작'으로 샘플을 만든 뒤, 블록 크기·라벨 위치·자막 분할을 검수 결과로 조정한다.
- 자막 분할(28자 구절)은 모델 구현에 맡겼다. 결과가 들쭉날쭉하면 `claude.css` 옆에 자막 분할 공용 코드를 추가한다.

## 6 렌더 엔딩 화면 (구독·좋아요) (2026-12-07)

**요청**: 영상 마지막에 구독·좋아요 화면을 넣는 루틴을 만들고, 어느 단계에 넣을지 추천하며, 썸네일처럼 시안을 골라 쓸 수 있게 한다.

**어디에 넣었나 — 6 렌더**
- 5 장면 제작: 매번 모델 토큰이 들고, 장면 타임라인이 나레이션 길이에 묶여 있어 맞지 않는다.
- 7 게시: 영상이 이미 만들어진 뒤라 늦다.
- 그래서 6 렌더에서 고른 10초 클립을 렌더 끝에 붙인다. 강의마다 같은 품질이 나오고 토큰도 들지 않는다.
- 7 게시에는 YouTube 최종 화면 요소를 맞추라는 체크 항목 하나만 더했다.

**무엇**
- `tools/endcard.py`
  - `make`: 시안 3종을 HTML 템플릿으로 만들고, 시안마다 작은 HyperFrames 프로젝트를 `lectures/<slug>/endcard/<id>/`에 둔다. 스냅샷 두 장(4.4초 버튼 누르는 장면, 9초 최종), 10초 mp4(무음 스테레오 AAC), `meta.json`을 남긴다.
  - `append`: 원본 영상의 크기·fps·오디오 채널에 맞춰 엔딩을 이어 붙인다(concat 필터 재인코딩).
  - 시안: A 블랙 정보형, B 그린 정보형, C 웜 키네틱.
  - 모션: 좋아요 → 구독(→ 구독중) → 알림. A·B는 커서로 누르고, C는 체크 상자가 켜진다.
  - YouTube 최종 화면 요소 자리(채널 원 = 프로필 이미지, 16:9 다음 영상 칸)를 비워 둔다.
- `tools/render_version.py`: `render`·`add`에 `--endcard`를 더했다. 배경음악을 섞은 뒤, 음량 정규화·자동 검사 전에 붙이고 버전 기록에 `endcard`를 남긴다.
- `tools/render_style.py`: 같은 값을 `add`로 넘긴다.
- `studio/app.py`
  - 상태 `st.endcard` = {inputs, chosen}.
  - `endcard_view` 추가. 장면 카드가 블랙이면 A, 그린이면 B, 그 밖이면 C를 추천한다.
  - `make_endcard`(작업 `endcard`)·`save_endcard`·`choose_endcard` 액션 추가.
  - 렌더 두 경로(기본·스킬 스타일) 모두에 `--endcard`를 전달한다.
  - `PUBLISH_CHECKS`에 최종 화면 항목을 더했다.
- `studio/index.html`
  - 렌더 카드 아래에 `endcardBox()`를 두었다. 시안 영상·정지 화면 링크·선택 버튼을 보여 주고, 문구가 시안과 다르면 안내한다.
  - 렌더 버튼 아래에 '엔딩 화면 · A를 끝에 붙임' 줄을 두었다.
  - 작업 이름 표에 `endcard`를 추가했다.
- GSAP 파일을 `studio/endcard/gsap.min.js`에 두었다(강의 폴더 사본에 의존하지 않게).

**검증**
- 시안 3개 생성에 54초.
- 정지 화면을 보고 두 가지를 고쳤다. A의 둘째 줄이 다음 영상 칸을 침범해 글자를 104 → 84px로 줄였다. C의 체크 상자가 기울어져 흔들려서 종 아이콘을 따로 두고 그것만 흔들리게 했다.
- `qa_render.py`: 처음엔 A·B의 마지막 4초 이상이 '멈춤' 경고였다. 5초 뒤부터 버튼이 숨 쉬듯 커졌다 작아지게 해 세 시안 모두 통과했다.
- 실제 렌더 사본(48.7초, 모노)에 `append`: 58.7초, 1080p 30fps, 스테레오. 1.7초 걸렸다.
- 강의 사본 `zz-endcard-test`에서 in-process로 확인했다:
  - `make_endcard` 작업이 끝까지 돌았다.
  - `endcard_view`에 시안 3개가 나오고 추천은 C였다.
  - `choose_endcard`가 저장되고, `render` 명령에 `--endcard …/c.mp4`가 붙었다.
- `render_version.py add --endcard` 결과:
  - v002 기록에 `endcard: c`가 남았다.
  - 멈춤·음량 검사는 통과했다.
  - 빈 화면 경고는 원본 v001에도 똑같이 있던 것이다.
- Studio를 재시작하고 헤드리스 Chrome으로 6 렌더 화면을 캡처했다(`docs/images/studio/6-endcard.png`, 콘솔 오류 0).
- 검증 뒤 사본은 삭제했다.

**남은 일**
- 실제 강의에서 시안을 만들어 보고, 문구·색에 대한 사용자 의견을 반영한다.
- 엔딩 구간에는 소리가 없다. 배경음악이 엔딩까지 이어지길 원하면 음악 꼬리를 늘리는 옵션을 검토한다.

**보완 — YouTube 최종 화면 요소와 크기 맞춤 (2026-12-07)**
- 증상: '머신러닝 기초 1강' v004(엔딩 B)에 YouTube Studio 최종 화면 '구독 + 동영상'을 얹었는데 위치와 크기가 조금씩 어긋났다.
- 측정: 사용자 스크린샷의 편집기 미리보기는 960×540(teal 띠 16px = 32px의 1/2)이라 2배하면 1080p 크기가 된다.
  - 구독 요소: 선택 상자 971–1122 × 398–548 → 지름 약 300px, 위치 (40, 562).
  - 동영상 요소: 1475–1789 × 398–576 → 약 628×356, 위치 (1048, 562).
  - 편집기 안내선(배치 가능 영역): x 40–1878, y 138~.
  - 외부 가이드 값(294px, 615×345)과 같은 범위다.
- 원인: 엔딩의 자리가 채널 원 200px, 다음 영상 칸 676×380(B)·760×428(A·C)이라 YouTube 요소(크기 고정, 위치만 이동)와 맞을 수 없었다. 설정 방법이 아니라 시안 설계의 문제였다.
- 수정(`tools/endcard.py`):
  - `SUB_D = 296`, `TILE_W×TILE_H = 616×346`을 상수로 두고 CSS 변수로 적용했다. 채널 원 고리는 바깥 10px.
  - 자리를 편집기 안내선 안에 두었다. A: 원 (132, 640), 칸 (1220, 300). B: 원 (200, 600), 칸 (1060, 580). C: 원 (132, 640), 칸 (1220, 330).
  - A의 강의 제목과 버튼을 위로 올리고, C의 세 줄 간격을 170 → 146px로 줄였다(원과 겹침 방지).
- 검증:
  - 세 시안을 다시 만들어 정지 화면에서 겹침이 없음을 확인했다.
  - `qa_render` 멈춤 검사는 세 시안 모두 통과했다.
  - '머신러닝 기초 1강'의 엔딩 시안도 같은 문구로 다시 만들었다(선택 B 유지). v004에는 이전 엔딩이 붙어 있으므로 새 렌더가 필요하다.
- USAGE에 'YouTube 최종 화면 맞추기' 순서를 더했다(시작 = 영상 길이 − 10초, 윤곽선 끄기, 비공개는 보기 페이지에 표시 안 됨, 업로드한 파일은 바꿀 수 없음). Studio 엔딩 상자 안내 문구도 바꿨다.

**보완 — 다음 영상 점선 칸 제거 (2026-12-09)**
- 증상: 616×346으로 줄인 뒤에도 YouTube 동영상 칸이 끌기 정밀도 때문에 점선과 조금씩 어긋나 보였다. 사용자 요청: 점선을 없애는 편이 편집하기 쉽다.
- 수정(`tools/endcard.py`):
  - `.slot`을 테두리·바탕 없는 빈 자리로 바꿨다. 점선 SVG와 점선이 흐르는 움직임도 지웠다.
  - 위치 안내는 '다음 영상' 글자만 남겼다.
  - 쉬는 구간의 움직임은 버튼이 커졌다 작아지는 것, 종, 채널 고리로 충분하다.
- Studio 엔딩 상자 안내와 USAGE 5단계를 '다음 영상 글자 아래에 끌어 놓기'로 바꿨다.
- 검증: 시안 다시 만들기는 사용자가 중단해 이번에 돌리지 않았다. 다음에 Studio 6 렌더에서 **엔딩 시안 다시 만들기**를 누르면 반영된다.

## 원문 진단·구조화 기획·근거 연결 대본 (2026-12-09)

**목적**: 원문이 주어졌을 때 1~3단계에서 바로 대본을 생성하기보다, 학습 목표와 범위를 먼저 고정해 산출물의 완성도와 검토 가능성을 높인다.

- 1단계 원문에 `원문 진단 만들기`를 추가했다. 글자 수, 섹션·참조, 숫자·단위 후보, 진단 경고를 `build/source_audit.json`에 저장한다.
- 2단계에 `원문에서 기획 초안 만들기`를 추가했다. 선택한 생성 도구가 원문 진단을 바탕으로 핵심 한 문장, 대상, 목표 3~5개, 선수 지식, 포함·제외 범위, 핵심 용어, 사례, 오해, 결론을 JSON으로 작성한다.
- 기획 화면에서 초안을 편집하고 저장할 수 있으며, 기획 품질 점검은 핵심 문장·대상·목표 수·범위·결론과 원문 진단 경고를 함께 보여준다. 기존 프로젝트의 네 가지 기본 필드도 계속 읽는다.
- 3단계 대본 프롬프트에 구조화 기획과 원문 진단을 함께 전달하고, 도입→개념→근거·사례→적용→결론 순서를 요구한다. 생성된 장면에는 `source_ref`와 시각 설명을 남기도록 했다.
- 대본 화면의 연결 점검은 목표 미포괄, 원문 참조 누락, 시각 설명 누락을 알려 주며 기존 장면 생성 흐름을 막지 않는 비차단 경고로 동작한다.
- 검증: `python -m py_compile studio/app.py`, HTML 내 JavaScript `new Function` 구문 검사, `git diff --check`를 통과했다.

## 새 프로젝트 원문 입력 흐름 개선 (2026-12-09)

**증상**: 새 프로젝트를 만든 직후 이전 프로젝트가 선택된 것처럼 보이고, 원문을 준비하기 전에 `먼저 1단계에서 원문을 추출하세요`가 표시되어 Markdown 직접 입력과 Obsidian 가져오기의 순서가 혼동됐다.

- 새 프로젝트를 만드는 즉시 이전 `cur`와 화면 내용을 비우고 `프로젝트를 불러오는 중` 상태를 표시한다. 새 프로젝트 이름을 먼저 선택해 파일이 이전 프로젝트로 전송되지 않도록 했다.
- 원인 확인: 신규 프로젝트에는 `source/source.md`가 없는데 `lecture_view()`가 대본 프롬프트를 미리 만들며 원문 진단을 강제 호출해 API 400을 반환했다. 대본 프롬프트는 원문 미추출 상태에서도 화면을 열 수 있도록 안내용 빈 진단을 사용하고, 실제 생성 작업은 원문 추출 완료 전 실행하지 않는다.
- 1단계의 기본 흐름을 **파일로 원문 만들기**로 분리했다. `.md`·`.markdown`·`.txt`·`.pdf`·`.html`을 선택하면 자동 추출을 시작하고, 추출 중에는 파일 선택을 잠근다.
- 추출 중에는 파일명과 상태를 표시하고, 완료 뒤 미리보기와 **원문 진단 만들기**를 활성화한다. 진단·기획 초안을 원문 없이 호출하면 Obsidian이 선택사항임을 포함한 안내를 보여준다.
- Obsidian은 별도의 **선택사항** 카드로 표시해 직접 파일 업로드와 섞이지 않게 했다.
- 검증: Python 구문 검사, HTML JavaScript 구문 검사, `git diff --check`, Studio 재시작 후 신규 프로젝트 API가 200·0.014초로 응답하는 것, 홈 화면의 직접 입력 문구 및 기존 프로젝트 API 응답을 확인했다.

## 스틱맨 쇼츠 카드 · 세로 샘플 (2026-12-16)

**목적**: 강의 동영상을 홍보하는 세로(9:16) 쇼츠를 간단한 스틱맨 그림으로 만들기 위한 스타일 카드. 기존 강의 제작(1920×1080)은 그대로 둔다.

- 참고 영상 `_7Qx019FaRA` 를 1080p 로 받아 손그림 구간 14곳(180.89초)만 측정했다. 선 떨림은 3프레임마다(초당 8번), 손그림 구간 전환은 분당 17.25, 샷 중앙값 2.42초. 영상 속 완성 쇼츠(19.81초)는 분당 21.2, 샷 중앙값 2.92초.
- `video-skills/stickman-shorts/SKILL.md`: 기존 카드와 같은 1~12절·효과 사양표·IMAGE_STYLE 형식. 원본의 인물·로고·문구는 쓰지 않고 안전모 쓴 작업자를 새로 그렸다.
- 샘플: 연재7의 승인 문장 7개(s01·s04·s05·s10·s16·s25·s37)와 기존 나레이션을 그대로 쓴 48.4초. 다시 만들기는 `sample/build.sh`.
- **검증**: 1080×1920·24fps·48.4초·−14.9 LUFS. `hyperframes check` 오류 0·경고 25(대부분 안전영역 근처), 글자 대비 35/35 통과. 선 떨림 4곳 모두 3프레임, 세기 4.28~5.44 (원본 4.19~5.13). 나레이션은 소리로 들어 보지 않았다.
- **범위에 못 미친 값**: 전환 분당 13.63(원본 17.25), 샷 중앙값 4.27초(2.42초), 움직임 0.494(1.261). 나레이션 한 문장을 한 장면으로 썼기 때문.
- **떨림 비교판**: "화면 떨림을 줄이거나 없애면 좋겠다"는 의견에 따라 두 판을 따로 렌더했다. `sample/stickman-shorts-sample-boil-low.mp4` 는 인물만 초당 4번·세기 2.2, `-boil-off.mp4` 는 `boil-n` seed 고정. 13.6초부터 1.4초 측정: 카드·글자 변화는 두 판 모두 0(원본 샘플 6.6~7.8), 인물 다리는 low 1.2~1.6(6프레임마다)·off 는 숨쉬기 0.3 이하. **결정: 인물 선에만 적용(boil-low).** `kit.js` `MAN_BOIL_FPS: 4`·`MAN_BOIL_SCALE: 2.2`, 배경·카드·글자·땅 선은 고정. 카드 md 규칙·합격 조건을 맞추고 `sample/stickman-shorts-sample.mp4` 를 이 판으로 바꿨다. 검증: check 오류 0, `kit.js` 로 다시 렌더한 영상이 샘플과 픽셀까지 같음, 인물 6프레임 간격, 카드·땅 선 변화 0.0, 움직임 0.374, 샷 중앙값 4.5초. (선택 번호를 처음에 떨림 없음으로 잘못 읽어 한 번 바꿨다가 바로잡음: 그 판은 `-boil-off-v2.mp4`.) 떨리는 첫 샘플은 `-boil-8fps.mp4` 이고, 위 검증의 떨림·움직임·샷 값은 그 첫 샘플 것이다.
- **컷 속도 맞춤**: 장면 경계 7번이던 컷을 16번으로 늘렸다. 문장 안에서 더한 컷 9개 중 7개는 같은 그림을 `kit.js` 의 새 함수 `SK.shots` 로 확대하거나 되돌린 것이고, 훅의 답(s01b)과 결론(s37b) 2개만 새로 그렸다. 결과: 전환 분당 23.54·중앙값 2.54초(원본 17.25·2.42초, 영상 속 쇼츠 21.2·2.92초), 움직임 0.559, 15.2MB, 렌더 18초, check 오류 0. 처음 20컷은 분당 29.74 로 원본보다 빨라 약한 컷 4개를 뺐다. 이전 판은 `sample/stickman-shorts-sample-slow-cut.mp4`·`sample/film-slow-cut/`.
- **남은 일**: Studio 카드 목록 등록(`studio/styles/` 매니페스트), 6단계 '쇼츠' 선택과 1080×1920 렌더 경로. `video-skills/` 는 git 에서 빠져 있어 이 PC 에만 있다.


## 심플 쇼츠(신규) 제작 방식 시험 (2026-12-16)

**목적**: 주제 한 줄이나 짧은 메모로 만드는 쇼츠가 기존 자료로 만든 홍보 쇼츠보다 엉성해지지 않게 하는 제작 방식. Studio 코드는 고치지 않았다.

- 방식과 비교표: [simple-shorts-method.md](research/simple-shorts-method.md).
- 시험 1 `trials/memo-interval/`: 메모 두 문장(75자)을 연재4 원문으로 보강한 48초. 시험 2 `trials/mtbf/`: 주제 "MTBF" 한 줄, 근거 88건 자동 수집, 41.2초.
- 도구 `trials/tools/`: `evidence.py`(근거 묶음), `plan.py`(인물 동작·사물 움직임 자동 채움. 원문 "화면 연출"과 승인 대본 `visual` 을 출처와 함께 제안 칸에 넣음. 고친 칸 유지, 대본이 바뀌면 승인 풀림을 확인), `gate.py`(합격 조건). 대본과 장면 코드는 이번에는 Claude 가 직접 썼다.
- **검증(MTBF)**: 1080×1920·24fps, `hyperframes check` 오류 0, 움직임 양 1.534(이전 샘플 0.559, 참고 1.261), 거의 정지 6%(이전 49%), 전환 분당 26.21, 샷 중앙값 2.33초. 합격 조건 6개 통과. 첫 렌더 음량 −14.6 LUFS.
- **확인 필요**: `stt_check` 는 fail(6장면 중 5장면 표시). 대부분 숫자·영문 표기 차이지만 m5 "고장률이→고작률이", "고장 없이→고정없이" 는 사람이 들어 봐야 한다.
- 카드 `SKILL.md` 에 "동작 기본표" 절을 더했다(이전 판 `SKILL.before-motion-table.md`). `reference/kit.js` 는 그대로다.
- **남은 일**: Studio 입력·근거·구성표 화면, 6단계 쇼츠 선택, 세로 렌더. 대본·장면 제작을 자동 지시로 돌렸을 때의 품질 확인.

## 쇼츠 1묶음 — 세로 제작·렌더를 Studio 에 (2026-12-17)

**목적**: 시험작에서 손으로 하던 세로 쇼츠 제작을 Studio 5 장면·6 렌더에서 자동으로 한다. 세 묶음 가운데 첫째이고, 새 동작은 쇼츠 카드를 골랐을 때만 켜진다.

- **카드 등록**: `studio/styles/stickman-shorts.json` (홍보·짧은 클립). `studio_short` 값이 있는 카드를 쇼츠로 본다 (`app.py` `is_short`). 구성표 열은 인물 동작·사물 움직임·화면 글자·컷·바탕이고, 기본값 `{"any": […]}` 은 앞에서부터 빈칸이 아닌 값을 쓴다.
- **준비**: `tools/shorts_prep.py` (모델 없음) — 카드 부품·글꼴·배경 복사, 낱말 시각 맞추기, 1080×1920 루트 `index.html`. 전체 제작이면 옛 장면을 `build/scenes-old/` 로 옮긴다.
- **제작**: 장면마다 `film/scenes/<id>.js` 하나. 형식은 카드 폴더의 `reference/KIT.md`·`shorts.js`·`example-scenes.js`(견본 3장면).
- **점검**: `tools/shorts_check.mjs` 가 0.25초마다 잰다 — 글자 잘림·겹침, 자막 자리 침범, 얼굴 가림, 1.5초 넘는 멈춤, 움직임 적음, 인물 안 보임, 컷 없음. 오류 장면만 고치기 → 다시 점검을 두 번까지. 대표 화면은 `qa/sheet.jpg`.
- **렌더**: 1080×1920·24fps. 가로 엔딩은 붙이지 않는다(자동 제작의 엔딩 단계도 건너뜀).

**검증** — 시험 프로젝트 `쇼츠 시험 MTBF`(승인된 시험 대본·음성), 기본 제작 도구, 손 고침 없음:

| | 손으로 만든 시험작 | 자동 1차 | 자동 최종 | 기준 |
|---|---|---|---|---|
| 움직임 양 | 1.534 | — (움직이는 면적 2.26%) | 1.298 | 0.88 이상 |
| 거의 정지한 프레임 | 6% | 27% | 1% | 15% 이하 |
| 가장 긴 정지 | 0.5초 | — | 0.2초 | 1.5초 이하 |
| 움직이는 면적 평균 | 5.34% | 2.26% | 4.32% | — |
| 전환 (분당) | 26.21 | — | 26.21 | — |
| 음량 | −14.6 LUFS | −14.2 | −14.2 | −14±1 |

- 최종판: 장면 제작·점검 265초, 렌더 24초, 41.2초·27MB, 점검 오류 0, `hyperframes check` 오류 0, 렌더 검사 4개 통과. 1차가 기준에 못 미쳐 견본·지침·점검을 보강했다. 2차는 옛 장면을 베낀 것으로 확인돼 비교에서 뺐다.
- 가로 강의: 강의 5개 × 동작 5개(제작·미리보기·점검·고치기·렌더)의 명령과 구성표를 고치기 전 코드와 비교해 차이 0. 실행할 때 만들어지는 명령은 내용까지 비교하지 못했다. 가로 강의를 실제로 다시 제작·렌더해 보지는 않았다.
- 확인하지 않은 것: 다른 주제 대본, 1분 넘는 쇼츠, Claude 제작 도구, 실제 휴대폰 쇼츠 화면. 소리는 사람이 들어 봐야 한다. 최종판 s02 의 버스는 열차와 같은 그림이다(버스 부품이 없다).
- `video-skills/` 는 git 에서 빠져 있어 카드 부품(`shorts.js`·`KIT.md` 등)은 이 PC 에만 있다. 다른 PC 에서는 카드가 동작하지 않는다.
- **남은 일**: 2묶음(1 원문·2 기획·3 대본 — 홍보/심플 선택, 근거·길이·대본 자동), 3묶음(연기 칸 자동 입력, 렌더 전 대표 화면 승인, 근거 합격 검사).

## 새 강의의 기본 카드 = 클로드 스타일 (2026-12-17)

**목적**: 강의 동영상에서 '클로드 스타일 화면 연출'이 처음부터 선택돼 있게 한다. 최근 강의 대부분이 이 카드를 쓰는데, 고르지 않으면 '모션그래픽 강의'로 제작됐다.

- 새 프로젝트를 만들 때 `lecture.json` `visual_style` 에 `claude-style` 을 저장한다. 카드나 스킬 파일이 없는 PC 에서는 `edu-video` 를 저장한다.
- `DEFAULT_STYLE` 은 `edu-video` 그대로 둔다. 카드를 저장하지 않은 예전 강의 2편(`Lecture_Studio_화면별사용법`, `자료관리와 전처리`)이 이 값에 기대고 있어, 바꾸면 이미 만든 장면과 카드가 어긋난다.
- 카드 이름 '모션그래픽 강의 (기본)' 에서 '(기본)' 을 빼고, 목록의 클로드 스타일 카드에 `기본` 표시를 붙였다.
- **검증**: 임시 프로젝트를 만들어 카드·옵션과 5단계 화면을 확인하고 지웠다. 기존 17개 프로젝트의 카드·옵션은 고치기 전 서버와 같다.
- **남은 일**: 명령줄 `tools/new_lecture.py` 로 직접 만든 프로젝트에는 적용되지 않는다.

## 쇼츠 3묶음 — 연기 자동 입력·대표 화면 승인·합격 검사 (2026-12-17)

**목적**: 장면마다 무슨 연기를 할지 사람이 쓰지 않고, 대본과 기획 문서가 이미 제안한 내용으로 채운다. 사람은 대표 화면을 한 번 보고 승인한다. 세로 쇼츠 카드(`studio_short`)에서만 켜진다.

- **5 구성표 자동 입력** (`tools/shorts_plan.py`, 모델 없음): '인물 동작'은 대본의 화면 설명 → 근거로 쓴 강의 장면의 화면 제안 → 화면 글자 → 나레이션 → 구간 기본값 순서로 신호를 찾아 고른다. 카드의 자세로 그릴 수 있는 동작만 쓰고, 앞 장면과 같은 동작은 피한다. '사물 움직임'은 대본의 화면 설명을 쓰고, 없으면 기획 제안을 쓴다. 칸 아래에 무엇을 보고 채웠는지 표시한다. 고친 칸은 대본이 바뀌어도 유지한다.
- **5 대표 화면 승인** (`short_sheet`): 쇼츠의 5단계 승인이 곧 대표 화면(`qa/sheet.jpg`) 승인이다. 승인할 때 장면 파일의 지문을 남기고, 지문이 다르거나 나레이션이 바뀌었거나 시트가 장면보다 오래됐으면 렌더를 막는다.
- **6 합격 검사** (`tools/shorts_gate.py`): 근거·연기·반복·길이·화면 점검·구성표 반영은 렌더 전에 5단계에서 보여 준다. 움직임·멈춤·소리는 렌더 뒤 완성 영상으로 재서 `renders/<영상>.gate.json` 에 남긴다. 미달이어도 영상은 남고, 사람은 확인 창을 거쳐 승인할 수 있다.
- **자동 제작**: 쇼츠는 장면 점검까지 만들고 대표 화면 승인을 기다린다(`waiting`). 승인하면 렌더로 이어진다. 합격 검사가 모두 합격일 때만 렌더를 자동 승인한다. 만들다 멈춘 쇼츠에서 다시 누르면 끝난 장면은 두고 나머지만 만든다. 기다리는 중에 Studio 를 다시 켜면 이어짐은 사라지므로, 승인 뒤 6단계에서 렌더를 누른다.

**검증** — Codex, 장면 파일을 손으로 고치지 않음:

| | 홍보 (연재7) v003 | 심플 (예방정비) v004 | 기준 |
|---|---|---|---|
| 설명 장면 근거 | 4/4 | 3/3 | 모두 |
| 연기 입력 · 반복 | 6/6 · 없음 | 6/6 · 없음 | 모두 · 없음 |
| 길이 | 45.0초 | 45.7초 | 45초 ±20% |
| 움직임 양 | 1.057 | 0.898 | 0.88 이상 |
| 거의 멈춘 프레임 · 가장 긴 멈춤 | 1% · 0.1초 | 8% · 0.8초 | 15% · 1.5초 이하 |
| 소리 | −14.2 LUFS | −14.2 | −14±1 |
| 화면 점검 오류 | 0 | 0 | 0 |

- 임시 사본에서 확인: 승인 전 렌더 거절, 승인 뒤 장면을 고치면 다시 잠김, 오래된 시트로 승인 거절, 나레이션 문구가 바뀌면 잠김, 고친 칸은 대본을 바꿔도 유지, 길이 미달이면 자동 제작이 렌더를 승인하지 않고 멈춤.
- 가로 강의: 지시문·품질 점검·화면 자료 107건을 고치기 전 코드와 비교해 차이 0. 실제로 다시 제작하지는 않았다.
- 한계: 근거 검사는 근거 번호와 숫자만 본다(뜻은 사람이 '근거 보기'로). 대표 화면은 장면마다 세 순간뿐이라 그 사이의 가림은 안 보인다 — 홍보 s05 에서 인물이 '마모 발견'의 '발견'을 1~2초 가리는데 점검 기준(글자의 20%)보다 작아 통과했다.
- 확인하지 않은 것: 1분 넘는 쇼츠, Claude 제작 도구, 소리(사람이 들어 봐야 한다).

## 쇼츠 2묶음 — 입력·기획·대본 자동화 (2026-12-17)

**목적**: 쇼츠를 만들 때 사람은 종류와 주제만 고르고, 근거·기획·대본은 자동으로 채운 뒤 확인·승인만 한다. 새 동작은 1단계에서 쇼츠를 고른 프로젝트에서만 켜진다 (`lecture.json` `short`, `app.py` `short_mode`).

- **1 원문** (`set_short`, 모델 없음): 홍보 쇼츠는 고른 강의의 승인된 대본·원문을, 심플 쇼츠는 주제·메모의 낱말로 승인된 강의에서 찾은 단락을 `source/source.md` 한 장에 `E01, E02…` 로 모은다. 고르면 세로 카드가 자동 선택된다. 먼저 올려 둔 원문은 `source-before-short.md` 로 보관하고 '강의 영상'으로 되돌리면 되살린다. 이미 대본이 있는 강의는 쇼츠로 바꿀 수 없다.
- **2 기획**: 핵심 한 문장·첫 질문·말할 내용(근거 번호)·결론을 쓴다. 길이는 말할 내용 한 줄에 15초(30~120초), 장면 수는 그 길이에서 계산한다. 근거가 0개면 초안을 만들지 않는다.
- **3 대본**: 장면마다 구간·짧은 나레이션·화면 문구·움직일 사물·근거 번호를 쓴다. 이어서 `check_script` 가 숫자(한글 숫자 포함)가 그 장면의 근거에 있는지, 없는 근거 번호, 길이(목표 ±20%), 첫 질문을 보고, 걸린 곳만 한 번 다시 쓰게 한다. 남은 문제는 장면 아래에 표시한다.
- **버스 부품**: 카드 폴더 `shorts.js` 에 `bus`·`busStop` 추가 (git 밖, 이 PC 에만 있음).
- **점검 추가**: 나중에 그린 그림이 글자를 1초 이상 덮으면 '글자 가림' 오류.

**검증** — 기본 제작 도구, 대본·장면 파일을 손으로 고치지 않음:

| | 홍보 (연재7) | 심플 (예방정비) | 기준 |
|---|---|---|---|
| 최종 렌더 | v002 · 45.0초 | v003 · 45.7초 | 120초 이하 |
| 움직임 양 | 1.047 | 0.908 | 0.88 이상 |
| 거의 정지한 프레임 | 1% | 9% | 15% 이하 |
| 가장 긴 정지 | 0.1초 | 0.8초 | 1.5초 이하 |
| 음량 | −14.2 LUFS | −14.2 | −14±1 |
| 세로 화면 점검 | 오류 0 · 주의 1 | 오류 0 · 주의 0 | 오류 0 |

- v001 은 두 편 모두 검사를 통과했지만 눈으로 보니 글자가 가려진 장면이 하나씩 있었다. 점검을 추가해 '점검하고 고치기'로 고쳤고, 심플편은 축 이름 위치 때문에 구성표 메모를 적어 전체를 한 번 더 제작했다(v003).
- 숫자 검사: 근거에 있는 숫자 4건 통과, 다른 장면의 숫자·지어낸 숫자 3건 검출. 지어낸 '92%'와 없는 번호 E99 를 넣은 대본은 다듬기에서 그 두 장면만 고쳐졌다. 숫자가 있는 새 주제(가용도 99%)로 대본까지 만들어 99%·약 88시간이 원문과 같음을 확인했다.
- 가로 강의: 쇼츠가 아닌 프로젝트 모두의 기획·대본 지시문, 품질 점검, 화면 자료를 고치기 전 코드와 비교해 차이 0. 가로 강의를 실제로 다시 제작하지는 않았다.
- 첫 장면 화면 문구의 질문 규칙은 두 시험 영상을 만든 뒤에 넣었다. 두 영상에는 반영되지 않았다.
- 한계: 숫자 검사는 값이 근거에 있는지만 본다. 문장의 뜻이 근거와 같은지는 사람이 '근거 보기'로 확인한다. 3 이하 정수와 단위 없는 한글 숫자는 검사하지 않는다.
- 확인하지 않은 것: 1분 넘는 쇼츠, Claude 제작 도구, 버스 부품을 쓴 실제 장면, 소리(사람이 들어 봐야 한다).
- 이어서 한 일: 위 '쇼츠 3묶음'.
