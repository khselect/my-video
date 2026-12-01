# Obsidian 볼트 ↔ Lecture Studio 순환

볼트(khselect/obsidian)의 지식을 영상으로 만들고, 게시한 영상을 다시 볼트 Wiki에서 관리한다.
같은 기기에서 볼트 폴더를 직접 읽고 쓴다. 도구는 [tools/vault_source.py](../tools/vault_source.py), 볼트 쪽 규칙은 볼트 `CLAUDE.md`의 "5. 영상 순환"이다.

- 시작: 2026-11-30
- 작업 기록: [DEVLOG](DEVLOG.md#obsidian-볼트-연결-원문-묶음--게시-기록-2026-11-30)

## 순환

| 단계 | 볼트 | Studio | 하는 일 |
|---|---|---|---|
| 1 아이디어 | `Wiki/<분야>/*.md`, `Raw/work/LectureStudio/*.md` | — | 기존 Wiki 페이지를 고르거나, 기획 메모를 쓴다(`_기획-템플릿.md` 복사) |
| 2 원문 묶음 | 읽기 | 1 원문 'Obsidian에서 가져오기' | Wiki `sources`의 원문, 또는 직접 고른 Raw·AppleNotes 노트를 그대로 모아 `source/source.md`, 출처 sha1은 `source/vault.json` |
| 3 제작 | — | 2~6단계 | 기획 메모의 '핵심 아이디어·대상·목표 길이·강조' 줄이 2단계 빈칸을 채운다. 대본은 3단계 그대로 |
| 4 게시 기록 | `Wiki/videos/` 쓰기 | 7 게시 승인 (URL 필수) | 영상 페이지, 원래 페이지 `## 영상` 절, 출처 Raw `wiki-updated`, 허브·index·log |
| 5 되돌림 | `Wiki/videos/영상-허브.md` | 7 게시 '영상 허브 갱신' | 원문이 바뀐 영상 → 다시 만들 후보, 영상 없는 페이지 → 다음 편 후보 |

커밋은 볼트에서 직접 한다(개인정보 검사 훅을 거치도록). Studio는 파일만 쓴다.

## 왜 Wiki가 아니라 Raw를 근거로 쓰나

Wiki는 원문을 줄인 정리본이다. 2026-11-30 볼트에서 잰 값:

| Wiki 페이지 | Wiki | 원문 합계 | 코드 비율 | 그림 |
|---|---|---|---|---|
| 부품수명분석-시스템 | 6.6KB | 27.7KB (5개) | 0% | 7 |
| 위험분석ai-시스템 | 8.2KB | 44.4KB (4개) | 0% | 7 |
| rag-아키텍처 | 8.5KB | 58.5KB (4개) | 9% | 0 |
| 부산교통공사-ai-예지검수 | 3.8KB | 2.9KB (1개) | 0% | 2 |

그래서 Wiki는 목차·출처 지도로만 쓰고, 대본 근거는 원문을 그대로 쓴다. LLM으로 다시 쓰지 않으므로 토큰이 들지 않고 원문에 없는 내용이 끼어들지 않는다.

## source.md 구조

```
# <제목>
> 출처: Obsidian <경로> · 볼트 커밋 <해시> · 날짜
## 기획 메모: <이름>                 ← 기획 메모로 만든 경우. 대본 근거
## 구성 안내 — <Wiki 제목>           ← Wiki 첫 문단 + '내 기록'(원문 숫자 그대로·그림 내용 글로 옮김)
## 원문 1: <노트 이름>                ← 원문 본문 그대로
### <노트 이름> · <원래 소제목>       ← 대본 source_ref 가 어느 노트인지 남는다
## 보강 — 외부 자료                   ← '보강 포함'을 고를 때만
## 참고: 확인 필요 — 대본에 쓰지 않음
## 참고: 그림 파일                    ← 볼트에 실제로 있는 그림 경로 (5단계 장면 자료 후보)
```

정리 규칙: frontmatter 제거 · 6줄 이상 코드 → `[코드 생략: 언어 N줄]` · `<script>`·`<style>` 제거 · 그림 → `[그림: 설명]` · Apple Notes에서 잘게 쪼개진 제목 줄(본문 없이 3줄 이상 연속)은 한 문단으로 합침.

경고: 원문 8KB 미만(관련 페이지 추가 후보 제시) · 묶음 40KB 초과(두 편으로 나누기) · 찾지 못한 출처 · personal·investment 분야(개인 기록 확인).

## 원문 변경 감지

출처 파일마다 **본문 sha1**(frontmatter 제외)을 `vault.json`에 남긴다. 게시 기록이 출처 Raw의 `wiki-updated` 속성을 고쳐도 '원문 변경'으로 잡히지 않는다. 본문이 바뀌면 Studio 1·7단계에 경고가 뜨고, 영상 페이지 `status: 원문 변경`과 `## 확인 필요`, 허브의 '다시 만들 후보'에 올라간다.

## 쓰는 법

1. Studio 상단 **프로젝트 · 설정 → 이 PC 설정 → Obsidian 볼트 폴더**에 `Wiki/`가 있는 폴더를 넣고 저장. 노트·하위 폴더 경로를 넣어도 볼트 폴더로 고치고 그 폴더를 **Raw 노트 기본 폴더**로 옮긴다.
2. (선택) 볼트에서 `Raw/work/LectureStudio/_기획-템플릿.md`를 복사해 기획 메모를 쓴다. `- 참고 Wiki: [[페이지]]` 줄로 함께 읽을 Wiki를 정한다.
3. 시리즈 폴더의 노트를 편마다 쓸 때: 새 프로젝트 → 1 원문 **Raw 노트 고르기** → 노트 체크 → **선택한 노트로 원문 만들기**. 처음 여는 폴더는 이 PC 설정 **Raw 노트 기본 폴더**(예: `Raw/learning/머신러닝`). Wiki 페이지가 없어도 된다. 게시 기록은 영상 페이지 `raw-note:`와 그 노트의 `wiki-updated`에 남는다.
   Wiki를 기준으로 할 때: 새 프로젝트 → 1 원문 **Wiki·기획 메모 후보 불러오기** → 기획 메모·추천·분야별 목록에서 고르기 → 필요하면 관련 페이지·보강 선택 → **이 노트로 원문 만들기**.
4. 2~6단계는 평소대로.
   - 노트를 파일 업로드로 넣어 만든 프로젝트는 7 게시 **Obsidian Wiki 기록** 카드의 **노트 연결**로 출처만 나중에 연결한다(같은 이름의 노트 추천, 원문·승인 유지). 연결하지 않으면 게시해도 기록되지 않는다.
5. 7 게시에서 URL을 넣고 승인하면 Wiki 기록이 자동으로 된다. 다시 쓰려면 **Wiki에 다시 기록**, 후보 목록만 새로 고치려면 **영상 허브 갱신**.
6. 볼트에서 변경을 확인하고 커밋한다.

명령줄:

```bash
python tools/vault_source.py candidates --vault ~/Obsidian
python tools/vault_source.py browse --vault ~/Obsidian --folder Raw/learning/머신러닝
python tools/vault_source.py find --vault ~/Obsidian --name "❶머신러닝 - 프리뷰.md"
python tools/vault_source.py link --vault ~/Obsidian --notes "Raw/learning/머신러닝/❶머신러닝 - 프리뷰.md"   # 파일을 쓰지 않고 출처 정보만 출력
python tools/vault_source.py bundle --vault ~/Obsidian --notes "Raw/learning/머신러닝/①머신러닝 - 선형회귀(LinearRegression).md" --project lectures/<이름>
python tools/vault_source.py bundle --vault ~/Obsidian --page Wiki/work/부품수명분석-시스템.md --project lectures/<이름>
python tools/vault_source.py publish --vault ~/Obsidian --project lectures/<이름>
python tools/vault_source.py hub --vault ~/Obsidian --lectures lectures
```

## 추천 기준

영상이 없는 Wiki 페이지 중 work·ai-tech·learning·culture 분야만(가족·투자 기록은 직접 고를 때만): 기획 메모가 가리키는 페이지 → 게시한 영상과 같은 시리즈(hub) → 원문 8~30KB 순.
