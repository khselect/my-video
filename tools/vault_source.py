#!/usr/bin/env python3
"""Obsidian 볼트 ↔ Lecture Studio 연결: 원문 묶기, 게시 기록, 영상 허브 갱신.

볼트 구조(khselect/obsidian CLAUDE.md): Wiki/ 는 정리본(목차·출처 지도), Raw/·AppleNotes/ 는 원문.
Wiki 페이지의 `sources:` 가 가리키는 원문을 그대로 모아 source.md 를 만든다. LLM 을 쓰지 않는다.

usage:
  vault_source.py candidates --vault V [--lectures L]           후보 목록(JSON)
  vault_source.py bundle --vault V --page REL --project DIR      source/source.md + source/vault.json
                         [--related REL ...] [--with-boost]
  vault_source.py bundle --vault V --notes REL ... --project DIR Raw·AppleNotes 노트를 직접 골라 묶기 (Wiki 없이)
  vault_source.py browse --vault V [--folder Raw/learning/머신러닝]  폴더 안 하위 폴더·노트 목록(JSON)
  vault_source.py link --vault V (--notes REL ... | --page REL)    파일 업로드로 만든 프로젝트에 출처만 연결(JSON, 파일 안 씀)
  vault_source.py find --vault V --name "<파일 이름>.md"          같은 이름의 Raw·AppleNotes 노트
  vault_source.py publish --vault V --project DIR                Wiki/videos/<영상>.md, 허브·index·log·역링크
  vault_source.py status --vault V --project DIR                 원문이 바뀌었는지(JSON)
  vault_source.py hub --vault V --lectures L                     Wiki/videos/영상-허브.md 자동 영역 갱신

REL 은 볼트 기준 경로: Wiki/work/부품수명분석-시스템.md 또는 Raw/work/LectureStudio/<기획>.md

--vault 에 볼트 안의 하위 폴더나 노트 경로를 줘도 Wiki/ 가 있는 상위 폴더를 찾아 볼트로 쓴다.
"""
import argparse
import hashlib
import json
import re
import subprocess
import sys
import time
import unicodedata
from pathlib import Path
from urllib.parse import unquote

IDEA_DIR = "Raw/work/LectureStudio"
VIDEO_DIR = "Wiki/videos"
HUB = "영상-허브"
SKIP_WIKI = {"index.md", "log.md", "overview.md"}
PUBLIC_DOMAINS = ("work", "ai-tech", "learning", "culture")   # 추천 대상. personal·investment 는 직접 고를 때만
THIN, LARGE = 8_000, 30_000          # 원문 묶음 권장 범위(바이트)
CODE_KEEP = 5                        # 이 줄 수 이하의 코드 블록만 남긴다
AUTO_START, AUTO_END = "<!-- lecture-studio:start -->", "<!-- lecture-studio:end -->"
NOTE_ROOTS = ("Raw", "AppleNotes")   # 직접 고를 수 있는 원문 폴더


# ---------------- frontmatter (PyYAML 없이: key: value / [a, b] / 블록 목록) ----------------

def split_fm(text: str) -> tuple[str, str]:
    if text.startswith("---\n") or text.startswith("---\r\n"):
        end = re.search(r"^---[ \t]*$", text[4:], re.M)
        if end:
            return text[4:4 + end.start()], text[4 + end.end():].lstrip("\r\n")
    return "", text


def _scalar(v: str):
    v = v.strip()
    if len(v) >= 2 and v[0] == v[-1] and v[0] in "\"'":
        return v[1:-1]
    return v


def parse_fm(fm: str) -> dict:
    out, key = {}, None
    for line in fm.splitlines():
        m = re.match(r"^([A-Za-z0-9_-]+):\s*(.*)$", line)
        if m:
            key, val = m[1], m[2].strip()
            if val.startswith("[") and val.endswith("]"):
                inner = val[1:-1].strip()
                out[key] = [_scalar(x) for x in re.findall(r'"[^"]*"|\'[^\']*\'|[^,]+', inner) if x.strip()] if inner else []
            elif val == "":
                out[key] = []
            else:
                out[key] = _scalar(val)
        elif key and re.match(r"^\s+-\s+", line) and isinstance(out.get(key), list):
            out[key].append(_scalar(re.sub(r"^\s+-\s+", "", line)))
    return out


def read_note(path: Path) -> tuple[dict, str]:
    fm, body = split_fm(path.read_text(encoding="utf-8", errors="replace"))
    return parse_fm(fm), body


def link_target(s: str) -> str:
    """'[[Raw/a/b.md]]', '[[page|별칭]]', 'page' → 'Raw/a/b.md' / 'page'."""
    s = s.strip().strip('"').strip("'")
    m = re.fullmatch(r"\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]", s)
    return (m[1] if m else s).strip()


def sha1(path: Path) -> str:
    """본문만의 sha1. frontmatter(도구·ingest가 쓰는 wiki-* 속성)와 줄바꿈 형식 변화는 '원문 변경'으로 보지 않는다."""
    _, body = split_fm(path.read_text(encoding="utf-8", errors="replace").replace("\r\n", "\n"))
    return hashlib.sha1(body.strip().encode("utf-8")).hexdigest()


def git_head(vault: Path) -> str:
    try:
        return subprocess.run(["git", "-C", str(vault), "rev-parse", "--short", "HEAD"],
                              capture_output=True, text=True, timeout=10).stdout.strip()
    except (OSError, subprocess.TimeoutExpired):
        return ""


def today() -> str:
    return time.strftime("%Y-%m-%d")


# ---------------- vault index ----------------

def find_root(path: Path) -> tuple[Path, str] | None:
    """볼트 안의 아무 경로(노트·하위 폴더) → (Wiki/ 가 있는 볼트 폴더, 그 안의 폴더 상대 경로)."""
    p = Path(path).expanduser().resolve()
    start = p.parent if p.suffix.lower() == ".md" or p.is_file() else p
    for d in [start, *start.parents]:
        if (d / "Wiki").is_dir():
            return d, ("" if d == start else start.relative_to(d).as_posix())
    return None


class Vault:
    def __init__(self, root: Path):
        found = find_root(root)
        self.root = found[0] if found else Path(root).resolve()
        if not (self.root / "Wiki").is_dir():
            sys.exit(f"Obsidian 볼트가 아닙니다 (Wiki/ 없음): {self.root}")
        self.pages = {p.stem: p for p in sorted((self.root / "Wiki").rglob("*.md"))}

    def rel(self, p: Path) -> str:
        return p.resolve().relative_to(self.root).as_posix()

    def path(self, rel: str) -> Path:
        p = (self.root / rel).resolve()
        if self.root not in p.parents:
            raise ValueError(f"볼트 밖 경로: {rel}")
        return p

    def resolve_link(self, target: str) -> Path | None:
        """위키링크 대상 → 파일. 전체 경로(Raw/…md) 또는 Wiki 페이지 이름."""
        t = link_target(target)
        if t.endswith(".md") or "/" in t:
            p = self.root / (t if t.endswith(".md") else t + ".md")
            if p.is_file():
                return p
            t = Path(t).stem
        if t in self.pages:
            return self.pages[t]
        if not hasattr(self, "_notes"):   # 짧은 링크 [[노트 이름]] — Raw 를 AppleNotes 보다 먼저 (볼트 규칙: 보강한 Raw 우선은 sources 가 정함)
            self._notes = {}
            for root in ("AppleNotes", "Raw"):
                for q in (self.root / root).rglob("*.md") if (self.root / root).is_dir() else []:
                    self._notes[q.stem] = q
        return self._notes.get(t)

    def wiki_pages(self):
        for p in self.pages.values():
            rel = self.rel(p)
            if rel.startswith(VIDEO_DIR + "/") or p.name in SKIP_WIKI or p.parent == self.root / "Wiki":
                continue
            yield p

    def ideas(self):
        d = self.root / IDEA_DIR
        return sorted(p for p in d.glob("*.md") if not p.name.startswith(("_", "."))) if d.is_dir() else []

    def videos(self) -> list[dict]:
        out = []
        for p in sorted((self.root / VIDEO_DIR).glob("*.md")) if (self.root / VIDEO_DIR).is_dir() else []:
            fm, _ = read_note(p)
            if fm.get("type") == "video":
                out.append({**fm, "_path": self.rel(p), "_name": p.stem})
        return out


def page_sources(v: Vault, page: Path) -> tuple[list[Path], list[str]]:
    fm, _ = read_note(page)
    found, missing = [], []
    for s in fm.get("sources") or []:
        p = v.resolve_link(s)
        (found.append(p) if p else missing.append(link_target(s)))
    return found, missing


def idea_fields(body: str) -> dict:
    """기획 메모의 '- 핵심 아이디어: …' 같은 줄 → 2단계 기획 칸."""
    keys = {"핵심 아이디어": "one_idea", "대상": "audience", "목표 길이": "target_seconds", "강조할 관점": "emphasis",
            "제목": "title"}
    out = {}
    for line in body.splitlines():
        m = re.match(r"^\s*[-*]\s*([^:：]+?)\s*(?:\(초\))?\s*[:：]\s*(.+)$", line)
        if m:
            for k, field in keys.items():
                if m[1].startswith(k) and m[2].strip() and not re.match(r"^\s*(예\)|\(|…)", m[2]):   # 템플릿 예시는 빈칸
                    out[field] = re.sub(r"\D", "", m[2]) if field == "target_seconds" else m[2].strip()
    return out


def idea_pages(v: Vault, idea: Path) -> list[Path]:
    fm, body = read_note(idea)
    links = re.findall(r"\[\[([^\]]+)\]\]", body) + [link_target(x) for x in fm.get("wiki-related") or []]
    pages = []
    for l in links:
        p = v.resolve_link(l)
        if p and p.is_relative_to(v.root / "Wiki") and not p.is_relative_to(v.root / VIDEO_DIR) and p not in pages:
            pages.append(p)
    return pages


# ---------------- candidates ----------------

def first_paragraph(body: str) -> str:
    body = re.sub(r"^#.*$", "", body, flags=re.M)
    for para in re.split(r"\n\s*\n", body):
        t = para.strip()
        if t and not t.startswith((">", "-", "|", "!", "```", "<", "#")) and len(re.findall(r"[가-힣A-Za-z]", t)) >= 8:
            return re.sub(r"\*\*|__|`", "", re.sub(r"\[\[([^\]|]+\|)?([^\]]+)\]\]", r"\2", t))
    return ""


def video_index(v: Vault) -> dict[str, list[dict]]:
    """원래 Wiki 페이지·기획 메모 경로 → 그 페이지로 만든 영상들."""
    out: dict[str, list[dict]] = {}
    for vid in v.videos():
        for key in ("wiki-page", "idea", "raw-note"):
            t = link_target(vid.get(key) or "")
            p = v.resolve_link(t) if t else None
            if p:
                out.setdefault(v.rel(p), []).append(vid)
    return out


def size_note(raw: int) -> str:
    return "원문 부족" if raw < THIN else ("원문 많음 — 나누기 검토" if raw > LARGE else "적정")


def candidates(v: Vault) -> dict:
    vids = video_index(v)
    ideas = []
    for p in v.ideas():
        fm, body = read_note(p)
        linked = idea_pages(v, p)
        raw = len(body.encode()) + sum(sum(s.stat().st_size for s in page_sources(v, w)[0]) for w in linked)
        ideas.append({"path": v.rel(p), "title": fm.get("title") or idea_fields(body).get("title") or p.stem,
                      "kind": "idea", "wiki": [v.rel(w) for w in linked], "raw_bytes": raw, "size": size_note(raw),
                      "brief": idea_fields(body), "videos": [x["_name"] for x in vids.get(v.rel(p), [])]})
    pages = []
    idea_linked = {w for i in ideas for w in i["wiki"]}
    for p in v.wiki_pages():
        fm, body = read_note(p)
        srcs, missing = page_sources(v, p)
        if not srcs:
            continue
        raw = sum(s.stat().st_size for s in srcs)
        rel = v.rel(p)
        pages.append({"path": rel, "title": fm.get("title") or p.stem, "kind": "wiki", "type": fm.get("type", ""),
                      "domain": rel.split("/")[1], "hub": fm.get("hub", ""), "related": fm.get("related") or [],
                      "sources": len(srcs), "missing": missing, "raw_bytes": raw, "size": size_note(raw),
                      "in_idea": rel in idea_linked, "videos": [x["_name"] for x in vids.get(rel, [])],
                      "summary": first_paragraph(body)[:160]})
    return {"vault": str(v.root), "ideas": ideas, "pages": pages}


def note_title(fm: dict, body: str, path: Path) -> str:
    """노트 제목: frontmatter title → 본문 첫 # 제목 → 파일 이름(앞의 ①·❶ 같은 번호 제거)."""
    if fm.get("title"):
        return str(fm["title"])
    first = next((l for l in body.splitlines() if l.strip()), "")   # 본문 첫 줄이 # 제목일 때만 (중간의 # 는 출력·소제목)
    m = re.match(r"^#[ \t]+(.+)$", first)
    if m:
        return re.sub(r"\*\*|__|`", "", m[1]).strip()
    return re.sub(r"^[\u2460-\u24ff\u2776-\u2793\d.\s_-]+", "", path.stem).strip() or path.stem


def browse(v: Vault, folder: str) -> dict:
    """Raw·AppleNotes 폴더 한 단계: 하위 폴더(노트 수)와 노트(크기·제목·첫 문단·이 노트로 만든 영상)."""
    folder = folder.strip("/") or NOTE_ROOTS[0]
    if folder.split("/")[0] not in NOTE_ROOTS:
        sys.exit(f"Raw·AppleNotes 안의 폴더만 고를 수 있습니다: {folder}")
    d = v.path(folder) if folder not in NOTE_ROOTS else (v.root / folder).resolve()
    if not d.is_dir():
        sys.exit(f"없는 폴더: {folder}")
    vids = video_index(v)
    folders = [{"path": v.rel(x), "name": x.name, "notes": sum(1 for _ in x.rglob("*.md"))}
               for x in sorted(d.iterdir()) if x.is_dir() and not x.name.startswith(".") and x.name != "attachments"]
    notes = []
    def order(x: Path):   # ⓪ ① ❶ ② … 처럼 앞 번호 기호를 숫자로 정렬
        try:
            return (unicodedata.numeric(x.name[0]), x.name)
        except (TypeError, ValueError):
            return (float("inf"), x.name)
    for x in sorted(d.glob("*.md"), key=order):
        if x.name.startswith((".", "_")):
            continue
        fm, body = read_note(x)
        size = x.stat().st_size
        notes.append({"path": v.rel(x), "name": x.stem, "title": note_title(fm, body, x), "bytes": size,
                      "size": size_note(size), "summary": first_paragraph(body)[:160],
                      "videos": [y["_name"] for y in vids.get(v.rel(x), [])]})
    parent = "/".join(folder.split("/")[:-1])
    return {"folder": folder, "parent": parent, "roots": [r for r in NOTE_ROOTS if (v.root / r).is_dir()],
            "folders": [f for f in folders if f["notes"]], "notes": notes}


def recommend(pages: list[dict], vids: list[dict], limit: int = 12) -> list[dict]:
    """영상이 없는 페이지 중: 기획 메모가 가리키는 것 → 게시한 영상과 같은 hub → 원문 적정 순."""
    hubs = {v.get("series") for v in vids if v.get("series")}
    def score(p):
        return (not p["in_idea"], p["hub"] not in hubs, p["size"] != "적정", abs(p["raw_bytes"] - 18_000))
    return sorted((p for p in pages if not p["videos"] and p["domain"] in PUBLIC_DOMAINS), key=score)[:limit]


# ---------------- bundle ----------------

def clean_raw(text: str, note: Path, vault: Path, label: str, images: list[str]) -> str:
    """원문 본문 → 텍스트: frontmatter 제거, 긴 코드·HTML 생략, 그림은 [그림: …], 소제목에 노트 이름."""
    _, body = split_fm(text)
    def code(m):
        lines = m[2].strip("\n").splitlines()
        return m[0] if len(lines) <= CODE_KEEP else f"[코드 생략: {m[1].strip() or '코드'} {len(lines)}줄]"
    body = re.sub(r"^```([^\n]*)\n(.*?)^```[ \t]*$", code, body, flags=re.S | re.M)
    body = re.sub(r"<(script|style)\b.*?</\1>", "", body, flags=re.S | re.I)
    body = re.sub(r"<br\s*/?>", "\n", body, flags=re.I)
    body = re.sub(r"</?(div|span|p|font|details|summary|iframe|center|img)\b[^>]*>", "", body, flags=re.I)

    def img(alt: str, target: str) -> str:
        alt, target = alt.strip(), re.sub(r"\|.*$", "", target.strip().strip("<>"))
        if target.startswith("http"):
            return f"[그림: {alt or '웹 이미지'}]"
        target = unquote(target)
        hit = next((c for c in (note.parent / target, vault / target) if c.is_file()), None)
        if hit:
            images.append(hit.resolve().relative_to(vault).as_posix())
        return f"[그림: {alt or Path(target).stem}]"
    body = re.sub(r"!\[([^\]]*)\]\(([^)]+)\)", lambda m: img(m[1], m[2]), body)
    body = re.sub(r"!\[\[([^\]]+)\]\]", lambda m: img("", m[1]), body)
    body = re.sub(r"\[\[([^\]|]+\|)?([^\]]+)\]\]", r"\2", body)
    parts = re.split(r"(^```.*?^```[ \t]*$)", body, flags=re.S | re.M)   # 남긴 짧은 코드의 # 주석은 제목이 아니다
    body = "".join(x if x.startswith("```") else headings(x, label) for x in parts)
    return re.sub(r"\n{3,}", "\n\n", body).strip()


def headings(text: str, label: str) -> str:
    """소제목 앞에 노트 이름을 붙인다(대본 source_ref 가 어느 노트인지 남도록).
    Apple Notes 굵은 글씨가 잘게 쪼개진 제목 줄(본문 없이 3줄 이상 연속)은 한 문단으로 합친다."""
    lines, out, run = text.splitlines(), [], []
    def flush():
        if len(run) >= 3:
            out.append(" ".join(run))
        else:
            out.extend(f"### {label} · {h}" for h in run)
        run.clear()
    for line in lines:
        m = re.match(r"^#{1,6}[ \t]+(.*)$", line)
        if m:
            h = re.sub(r"^(\\?#)+\s*", "", m[1]).strip()
            if h:
                run.append(h)
            continue
        if line.strip():
            flush()
        if not run:
            out.append(line)
    flush()
    return "\n".join(out)


def section(body: str, name: str) -> str:
    """'## 내 기록' 같은 절의 본문 (다음 ## 전까지)."""
    m = re.search(rf"^##[ \t]+{re.escape(name)}[^\n]*\n(.*?)(?=^##[ \t]|\Z)", body, re.S | re.M)
    return m[1].strip() if m else ""


def demote(md: str) -> str:
    md = re.sub(r"^(#{1,6})[ \t]+(.+)$", lambda m: f"**{m[2].strip()}**", md, flags=re.M)
    return re.sub(r"\[\[([^\]|]+\|)?([^\]]+)\]\]", r"\2", md)


def bundle(v: Vault, page_rel: str, project: Path | None, related: list[str], with_boost: bool,
           notes: list[str] | None = None, link_only: bool = False) -> dict:
    """page_rel(Wiki 페이지·기획 메모)의 출처를 묶는다. notes 를 주면 그 Raw·AppleNotes 노트들을 그대로 묶는다(Wiki 없음)."""
    picked = []
    for n in notes or []:
        q = v.path(n)
        if n.split("/")[0] not in NOTE_ROOTS or q.suffix != ".md" or not q.is_file():
            sys.exit(f"Raw·AppleNotes 노트가 아닙니다: {n}")
        if q not in picked:
            picked.append(q)
    page = picked[0] if picked else v.path(page_rel)
    if not page.is_file():
        sys.exit(f"없는 노트: {page_rel}")
    is_idea = not picked and v.rel(page).startswith(IDEA_DIR + "/")
    fm, body = read_note(page)
    wiki = [] if picked else (idea_pages(v, page) if is_idea else [page])
    wiki += [p for p in (v.path(r) for r in related) if p.is_file() and p not in wiki]

    title = note_title(fm, body, page) if picked else (fm.get("title") or idea_fields(body).get("title") or page.stem)
    origin = ", ".join(f"`{v.rel(q)}`" for q in picked) if picked else f"`{v.rel(page)}`"
    out = [f"# {title}", "",
           f"> 출처: Obsidian {origin} · 볼트 커밋 {git_head(v.root) or '없음'} · {today()} 묶음 (Lecture Studio)",
           "> 대본의 근거는 '원문' 절과 '기획 메모' 절만 쓴다. '구성 안내'는 원문을 정리한 것이고, '참고' 절은 근거로 쓰지 않는다.", ""]
    sources, images, missing, warnings, seen = [], [], [], [], set()

    if is_idea:
        out += [f"## 기획 메모: {page.stem}", "", clean_raw(page.read_text(encoding="utf-8"), page, v.root, page.stem, images), ""]
        sources.append(page)
        seen.add(page)

    n = 0
    for q in picked:   # 직접 고른 노트: 고른 순서대로 원문 절
        seen.add(q)
        n += 1
        sources.append(q)
        out += [f"## 원문 {n}: {q.stem}", "", clean_raw(q.read_text(encoding="utf-8", errors="replace"), q, v.root, q.stem[:40], images), ""]
    for w in wiki:
        wfm, wbody = read_note(w)
        srcs, miss = page_sources(v, w)
        missing += miss
        mine = section(wbody, "내 기록")
        intro = first_paragraph(wbody)
        out += [f"## 구성 안내 — {wfm.get('title') or w.stem} (Wiki 정리본, 원문 숫자를 그대로 옮긴 것·그림 내용 포함)", ""]
        out += [intro, ""] if intro else []
        out += [demote(mine), ""] if mine else []
        for s in srcs:
            if s in seen:
                continue
            seen.add(s)
            n += 1
            sources.append(s)
            label = s.stem[:40]
            out += [f"## 원문 {n}: {s.stem}", "", clean_raw(s.read_text(encoding="utf-8", errors="replace"), s, v.root, label, images), ""]
        boost = section(wbody, "보강")
        if boost and with_boost:
            out += [f"## 보강 — 외부 자료 ({w.stem}) · 화면에 출처와 확인일을 함께 표시", "", demote(boost), ""]
        check = section(wbody, "확인 필요")
        if check:
            out += [f"## 참고: 확인 필요 ({w.stem}) — 대본에 쓰지 않음", "", demote(check), ""]

    if images:
        out += ["## 참고: 그림 파일 (5단계 장면 자료 후보)", "", *[f"- {i}" for i in dict.fromkeys(images)], ""]
    md = re.sub(r"\n{3,}", "\n\n", "\n".join(out)).strip() + "\n"
    raw = sum(s.stat().st_size for s in sources)
    if raw < THIN:
        rel_pages = [link_target(r) for w in wiki for r in (read_note(w)[0].get("related") or [])]
        sugg = [v.rel(p) for p in (v.pages.get(r) for r in rel_pages) if p and page_sources(v, p)[0] and p not in wiki][:5]
        warnings.append(f"원문이 {raw:,}B 로 짧습니다 (권장 {THIN:,}B 이상). 관련 페이지를 더하거나 보강 포함을 검토하세요."
                        + (f" 후보: {', '.join(sugg)}" if sugg else ""))
    if len(md.encode()) > LARGE + 10_000:
        warnings.append(f"묶음이 {len(md.encode()):,}B 입니다. 영상 한 편에 비해 많으니 Wiki 페이지를 나눠 두 편으로 만드는 것을 검토하세요.")
    private = sorted({w.split("/")[1] for w in (v.rel(x) for x in wiki + picked) if w.count("/") > 1} & {"personal", "investment"})
    if private:
        warnings.append(f"{', '.join(private)} 분야 노트입니다. 가족·계좌·개인 기록이 영상에 나가지 않는지 게시 전에 확인하세요.")
    if missing:
        warnings.append(f"찾지 못한 출처 {len(missing)}개: {', '.join(missing[:5])}")

    if not link_only:
        src_dir = project / "source"
        src_dir.mkdir(parents=True, exist_ok=True)
        (src_dir / "source.md").write_text(md, encoding="utf-8")
    lead = read_note(picked[0])[1] if picked else (read_note(wiki[0])[1] if wiki and not is_idea else "")
    brief = {"title": title, "one_idea": first_paragraph(lead).split(". ")[0][:200] if lead else ""}
    if is_idea:
        brief.update(idea_fields(body))
    info = {"page": v.rel(page), "kind": "raw" if picked else ("idea" if is_idea else "wiki"), "title": title,
            "notes": [v.rel(q) for q in picked],
            "wiki": [v.rel(w) for w in wiki], "related": related, "with_boost": with_boost,
            "sources": [{"path": v.rel(s), "sha1": sha1(s)} for s in sources],
            "wiki_sha1": {v.rel(w): sha1(w) for w in wiki}, "images": list(dict.fromkeys(images)),
            "raw_bytes": raw, "bundle_bytes": len(md.encode()), "vault_commit": git_head(v.root),
            "made_at": time.strftime("%Y-%m-%dT%H:%M:%S"), "brief": brief, "warnings": warnings}
    if link_only:   # 원문(source.md)은 그대로 두고 출처만 연결 — 게시 기록·원문 변경 감시용
        info.update(linked=True, bundle_bytes=0, warnings=[w for w in warnings if not w.startswith(("원문이", "묶음이"))])
        return info
    (src_dir / "vault.json").write_text(json.dumps(info, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return info


def find_notes(v: Vault, name: str) -> list[str]:
    """업로드한 원문 파일 이름과 같은 Raw·AppleNotes 노트 (노트 연결 추천)."""
    nfc = lambda x: unicodedata.normalize("NFC", x)   # noqa: E731 — 업로드 파일 이름은 macOS 에서 NFD(풀어 쓴 한글)로 올 수 있다
    name = nfc(Path(name).name)
    if not name.lower().endswith(".md"):
        return []
    out = []
    for r in NOTE_ROOTS:
        d = v.root / r
        if d.is_dir():
            out += [v.rel(p) for p in d.rglob("*.md") if nfc(p.name) == name]
    return sorted(out)[:10]


# ---------------- status ----------------

def status(v: Vault, info: dict) -> dict:
    changed = [s["path"] for s in info.get("sources", []) if not (v.root / s["path"]).is_file() or sha1(v.root / s["path"]) != s["sha1"]]
    return {"changed": changed, "stale": bool(changed), "checked_at": time.strftime("%Y-%m-%dT%H:%M:%S")}


# ---------------- publish ----------------

SAFE_NAME = re.compile(r'[<>:"/\\|?*\x00-\x1f#^\[\]]')


def video_name(slug: str) -> str:
    return "video-" + re.sub(r"-{2,}", "-", SAFE_NAME.sub("", slug).replace(" ", "-")).strip("-.")


def wl(rel_or_name: str) -> str:
    return f'"[[{rel_or_name}]]"'


def ts(sec: float) -> str:
    sec = int(round(sec or 0))
    return f"{sec // 60}:{sec % 60:02d}"


def usage_total(project: Path) -> dict:
    f = project / "build" / "logs" / "usage.jsonl"
    tot = {"runs": 0, "tokens": 0}
    if f.is_file():
        for line in f.read_text(encoding="utf-8").splitlines():
            try:
                r = json.loads(line)
            except ValueError:
                continue
            tot["runs"] += 1
            tot["tokens"] += int(r.get("total_tokens") or sum(int(r.get(k) or 0) for k in
                                 ("input_tokens", "output_tokens", "cache_creation_input_tokens", "cache_read_input_tokens")))
    return tot


def set_section(body: str, name: str, content: str, before: str = "관련 페이지") -> str:
    """'## name' 절을 content 로 바꾸거나, '## before' 앞(없으면 끝)에 새로 넣는다."""
    block = f"## {name}\n\n{content.strip()}\n\n"
    pat = re.compile(rf"^##[ \t]+{re.escape(name)}[^\n]*\n.*?(?=^##[ \t]|\Z)", re.S | re.M)
    if pat.search(body):
        return pat.sub(lambda m: block, body, count=1)
    m = re.search(rf"^##[ \t]+{re.escape(before)}", body, re.M)
    return body[:m.start()] + block + body[m.start():] if m else body.rstrip() + "\n\n" + block


def add_list_item(fm_text: str, key: str, item: str) -> str:
    """frontmatter 의 목록 속성에 item 추가 (인라인 [..] 또는 블록 목록). 이미 있으면 그대로."""
    if item.strip('"') in fm_text:
        return fm_text
    m = re.search(rf"^{key}:[ \t]*\[(.*?)\][ \t]*$", fm_text, re.M)
    if m:
        inner = m[1].strip()
        return fm_text[:m.start()] + f"{key}:\n" + "".join(f"  - {x.strip()}\n" for x in re.findall(r'"[^"]*"|[^,]+', inner) if x.strip()) \
            + f"  - {item}" + fm_text[m.end():]
    m = re.search(rf"^{key}:[ \t]*\n((?:[ \t]+-[^\n]*\n?)*)", fm_text, re.M)
    if m:
        return fm_text[:m.end()].rstrip("\n") + f"\n  - {item}\n" + fm_text[m.end():].lstrip("\n")
    return fm_text


def write_if_changed(p: Path, text: str) -> bool:
    if p.is_file() and p.read_text(encoding="utf-8") == text:
        return False
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text, encoding="utf-8")
    return True


def publish(v: Vault, project: Path) -> dict:
    st = json.loads((project / "lecture.json").read_text(encoding="utf-8"))
    info = st.get("vault") or json.loads((project / "source" / "vault.json").read_text(encoding="utf-8"))
    pub, meta = st.get("publish") or {}, st.get("publish_meta") or {}
    if not pub.get("url"):
        sys.exit("게시 URL 이 없습니다. 7단계에서 URL 을 넣고 게시를 승인하세요.")
    slug = st.get("slug") or project.name
    name = video_name(slug)
    page = v.root / VIDEO_DIR / f"{name}.md"
    scenes = (json.loads((project / "scenes.json").read_text(encoding="utf-8")) if (project / "scenes.json").is_file() else {}).get("scenes", [])
    audio = json.loads((project / "build" / "audio" / "manifest.json").read_text(encoding="utf-8")) \
        if (project / "build" / "audio" / "manifest.json").is_file() else {}
    starts = {s.get("id"): s.get("start", 0) for s in audio.get("scenes", [])}
    duration = audio.get("total_duration") or sum(float(s.get("duration") or 0) for s in audio.get("scenes", []))
    wiki = info.get("wiki") or []
    origin = info["page"]
    is_idea = info.get("kind") == "idea"
    is_raw = info.get("kind") == "raw"
    first_wiki = Path(wiki[0]).stem if wiki else ""
    series = (read_note(v.root / wiki[0])[0].get("hub") if wiki and (v.root / wiki[0]).is_file() else "") or "none"
    title = meta.get("title") or st.get("title") or slug
    tags = ["video", "lecture-studio"] + [re.sub(r"\s+", "-", t.lstrip("#")) for t in (meta.get("tags") or [])[:6]]
    related = list(dict.fromkeys([Path(w).stem for w in wiki] + [HUB]))
    published = (pub.get("at") or today())[:10]
    use = usage_total(project)
    chk = status(v, info)

    fm = ["---", f"title: {json.dumps(title, ensure_ascii=False)}", "type: video",
          f"tags: [{', '.join(dict.fromkeys(tags))}]", "sources:", *[f"  - {wl(s['path'])}" for s in info.get("sources", [])],
          f"related: [{', '.join(related)}]", f"hub: {HUB}", f"series: {series}",
          "wiki-page: " + (wl(first_wiki) if first_wiki else '""'),
          *( [f"idea: {wl(origin)}"] if is_idea else [] ),
          *( [f"raw-note: {wl(origin)}"] if is_raw else [] ),
          f"lecture: {json.dumps(slug, ensure_ascii=False)}", f"url: {pub['url']}", f"published: {published}",
          f"render: {pub.get('version') or ''}", f"duration: {round(duration, 1) if duration else ''}",
          f"scenes: {len(scenes)}", f"tokens: {use['tokens']}",
          f"status: {'원문 변경' if chk['stale'] else '게시'}", f"updated: {today()}", "---", ""]
    body = [f"# {title}", "",
            "> Lecture Studio가 게시를 승인할 때 만드는 페이지다. 제목·설명은 7단계 게시 메타데이터, 근거는 원문 묶음(`source/vault.json`)에서 온다.",
            "", "## 영상", "",
            f"- 링크: {pub['url']}", f"- 게시일: {published} · 렌더 {pub.get('version') or '—'}"
            + (f" · 길이 {ts(duration)}" if duration else "") + f" · 장면 {len(scenes)}개",
            f"- 시리즈: [[{series}]]" if series != "none" else "- 시리즈: 없음",
            f"- 만든 곳: Wiki [[{first_wiki}]]" if first_wiki and not is_idea
            else f"- 만든 곳: {'Raw 노트' if is_raw else '기획 메모'} [[{origin}|{Path(origin).stem}]]",
            f"- 제작 프로젝트: `lectures/{slug}` · "
            + ("원문은 올린 파일, 출처 노트만 나중에 연결" if info.get("linked") else f"원문 묶음 {info.get('bundle_bytes', 0):,}B")
            + f" (볼트 커밋 {info.get('vault_commit') or '—'})", ""]
    if meta.get("description"):
        body += ["## 설명", "", meta["description"].strip(), ""]
    if scenes:
        body += ["## 장면 구성", ""]
        for s in scenes:
            words = " / ".join(x if isinstance(x, str) else str(x.get("text", "")) for x in (s.get("on_screen") or [])[:2])
            body.append(f"- {ts(starts.get(s.get('id'), 0))} `{s.get('id')}` {words}".rstrip())
        body.append("")
    body += ["## 근거 원문", "", *[f"- [[{s['path']}|{Path(s['path']).stem}]]" for s in info.get("sources", [])], ""]
    if chk["stale"]:
        body += ["## 확인 필요", "", "게시 뒤 아래 원문이 바뀌었다. 영상 내용을 다시 확인하고, 필요하면 업데이트 영상을 만든다.", "",
                 *[f"- [[{c}|{Path(c).stem}]]" for c in chk["changed"]], ""]
    body += ["## 제작 기록", "", f"- 생성 실행 {use['runs']}회 · 토큰 합계 {use['tokens']:,} (`build/logs/usage.jsonl`, Claude·Codex)", ""]
    body += ["## 관련 페이지", "", *[f"- [[{r}]]" for r in related], ""]
    changed = [v.rel(page)] if write_if_changed(page, "\n".join(fm + body)) else []

    # 원래 Wiki 페이지의 '## 영상' 절 (Wiki 는 LLM·도구 소유 층)
    for w in wiki:
        wp = v.root / w
        if not wp.is_file():
            continue
        text = wp.read_text(encoding="utf-8")
        fm_text, wbody = split_fm(text)
        lines = [l for l in section(wbody, "영상").splitlines() if l.strip() and f"[[{name}" not in l]
        lines.append(f"- [[{name}|{title}]] — {published} 게시")
        new = f"---\n{fm_text}\n---\n\n" + set_section(wbody, "영상", "\n".join(lines)) if fm_text else set_section(wbody, "영상", "\n".join(lines))
        if write_if_changed(wp, new):
            changed.append(w)

    # 출처로 쓴 Raw 노트의 wiki-updated 속성 (볼트 규칙 '출처 속성 기록'). AppleNotes 는 건드리지 않는다.
    for s in info.get("sources", []):
        rp = v.root / s["path"]
        if not s["path"].startswith("Raw/") or not rp.is_file():
            continue
        text = rp.read_text(encoding="utf-8")
        fm_text, rbody = split_fm(text)
        if not fm_text or not re.search(r"^wiki-updated:", fm_text, re.M):
            continue
        new_fm = add_list_item(fm_text, "wiki-updated", wl(name))
        if new_fm != fm_text and write_if_changed(rp, f"---\n{new_fm.rstrip()}\n---\n\n{rbody}"):
            changed.append(s["path"])

    changed += update_index(v, name, title, published, len(info.get("sources", [])))
    changed += append_log(v, f"video | 영상 게시 기록: {title}",
                          f"Lecture Studio에서 게시한 영상을 [[{name}]]로 기록했다. 근거 원문 {len(info.get('sources', []))}개, "
                          + (f"원래 Wiki [[{first_wiki}]]에 '영상' 절을 더했다." if first_wiki
                             else f"Raw 노트 [[{origin}|{Path(origin).stem}]]에서 만들었다." if is_raw else "기획 메모에서 만들었다."))
    return {"page": v.rel(page), "changed": changed, "stale": chk["stale"]}


def update_index(v: Vault, name: str, title: str, published: str, n: int) -> list[str]:
    idx = v.root / "Wiki" / "index.md"
    if not idx.is_file():
        return []
    text = idx.read_text(encoding="utf-8")
    line = f"- [[{name}|{title}]] — 영상 · {published} 게시 | sources: {n}"
    if f"[[{name}|" in text:
        text = re.sub(rf"^- \[\[{re.escape(name)}\|.*$", line, text, flags=re.M)
    else:
        head = "## Videos (영상)"
        if head not in text:
            block = f"{head}\n\n- [[{HUB}|영상 허브]] — Lecture Studio로 만든 영상과 다음 편 후보\n\n"
            m = re.search(r"^## Meta", text, re.M)
            text = text[:m.start()] + block + text[m.start():] if m else text.rstrip() + "\n\n" + block
        m = re.search(rf"^{re.escape(head)}\n\n(?:- [^\n]*\n)*", text, re.M)
        text = text[:m.end()] + line + "\n" + text[m.end():]
    return ["Wiki/index.md"] if write_if_changed(idx, text) else []


def append_log(v: Vault, head: str, summary: str) -> list[str]:
    log = v.root / "Wiki" / "log.md"
    if not log.is_file():
        return []
    entry = f"## [{today()}] {head}"
    text = log.read_text(encoding="utf-8")
    if entry in text:
        return []
    log.write_text(text.rstrip() + f"\n\n{entry}\n\n{summary}\n", encoding="utf-8")
    return ["Wiki/log.md"]


# ---------------- hub ----------------

def hub(v: Vault, lectures: Path | None) -> dict:
    data = candidates(v)
    vids = v.videos()
    stale = []
    if lectures and lectures.is_dir():
        for d in sorted(p for p in lectures.iterdir() if (p / "lecture.json").is_file()):
            st = json.loads((d / "lecture.json").read_text(encoding="utf-8"))
            if st.get("vault") and (st.get("publish") or {}).get("url"):
                s = status(v, st["vault"])
                if s["stale"]:
                    stale.append((video_name(st.get("slug") or d.name), s["changed"]))
    rec = recommend(data["pages"], vids)
    lines = [AUTO_START, "", f"_자동 갱신 {time.strftime('%Y-%m-%d %H:%M')} · `tools/vault_source.py hub` (Lecture Studio)_", "",
             "### 게시한 영상", ""]
    lines += [f"- [[{x['_name']}|{x.get('title', x['_name'])}]] — {x.get('published', '')} · 장면 {x.get('scenes', '')}"
              + (f" · 시리즈 [[{x['series']}]]" if x.get("series") not in (None, "", "none") else "") for x in
              sorted(vids, key=lambda x: x.get("published", ""), reverse=True)] or ["- 아직 없음"]
    lines += ["", "### 다시 만들 후보 (게시 뒤 원문이 바뀜)", ""]
    lines += [f"- [[{n}]] — " + ", ".join(Path(c).stem for c in ch[:3]) for n, ch in stale] or ["- 없음"]
    lines += ["", f"### 기획 메모 (`{IDEA_DIR}/`)", ""]
    lines += [f"- [[{i['path']}|{i['title']}]] — {i['size']} {i['raw_bytes']:,}B"
              + (f" · 참고 {', '.join(f'[[{Path(w).stem}]]' for w in i['wiki'])}" if i["wiki"] else " · 참고 Wiki 없음")
              + (f" · 영상 {', '.join(f'[[{n}]]' for n in i['videos'])}" if i["videos"] else "") for i in data["ideas"]] or ["- 아직 없음"]
    lines += ["", "### 다음 편 후보 (영상 없는 Wiki 페이지)", "",
              "기준: 기획 메모가 가리키는 페이지 → 게시한 영상과 같은 시리즈 → 원문 8~30KB.", ""]
    lines += [f"- [[{Path(p['path']).stem}|{p['title']}]] — {p['domain']} · 원문 {p['sources']}개 {p['raw_bytes']:,}B ({p['size']})"
              + (" · 기획 메모 있음" if p["in_idea"] else "") for p in rec] or ["- 없음"]
    lines += ["", AUTO_END]
    auto = "\n".join(lines)
    p = v.root / VIDEO_DIR / f"{HUB}.md"
    if p.is_file():
        text = p.read_text(encoding="utf-8")
        text = re.sub(rf"{re.escape(AUTO_START)}.*?{re.escape(AUTO_END)}", lambda m: auto, text, flags=re.S) if AUTO_START in text \
            else set_section(text, "현황", auto)
        text = re.sub(r"^updated: .*$", f"updated: {today()}", text, count=1, flags=re.M)
    else:
        text = HUB_TEMPLATE.format(today=today(), auto=auto, idea=IDEA_DIR)
    return {"page": v.rel(p), "changed": write_if_changed(p, text), "recommend": [r["path"] for r in rec], "stale": [n for n, _ in stale]}


HUB_TEMPLATE = """---
title: 영상 허브
type: overview
tags: [video, lecture-studio, hub]
related: [index, llm-wiki-패턴, summary-lecture-studio-개발]
updated: {today}
---

# 영상 허브

볼트의 지식을 Lecture Studio 영상으로 만들고, 게시한 영상을 다시 Wiki에서 관리하는 순환의 중심 페이지다.

1. **아이디어** — 기존 Wiki 페이지, 또는 `{idea}/`에 쓴 기획 메모
2. **원문 묶음** — Studio 1단계 'Obsidian에서 가져오기'가 Wiki의 `sources` 원문을 그대로 모은다(LLM 없음)
3. **제작** — Studio 2~6단계 (기획·대본·나레이션·장면·렌더)
4. **게시 기록** — 7단계 게시 승인 때 `Wiki/videos/video-*.md`를 만들고 원래 페이지에 '영상' 절을 단다
5. **되돌림** — 원문이 바뀐 영상과 다음 편 후보를 아래에 자동으로 모은다

## 현황

{auto}

## 관련 페이지

- [[index]]
- [[llm-wiki-패턴]]
- [[summary-lecture-studio-개발]]
"""


# ---------------- cli ----------------

def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=["candidates", "bundle", "link", "find", "publish", "status", "hub", "browse"])
    ap.add_argument("--vault", type=Path, required=True)
    ap.add_argument("--project", type=Path)
    ap.add_argument("--lectures", type=Path)
    ap.add_argument("--page")
    ap.add_argument("--related", nargs="*", default=[])
    ap.add_argument("--with-boost", action="store_true")
    ap.add_argument("--notes", nargs="*", default=[], help="bundle: Raw·AppleNotes 노트를 직접 골라 묶기")
    ap.add_argument("--folder", default="", help="browse: 볼트 기준 폴더 (기본 Raw)")
    ap.add_argument("--name", default="", help="find: 같은 이름의 노트 찾기")
    a = ap.parse_args()
    v = Vault(a.vault)
    if a.cmd == "candidates":
        out = candidates(v)
        out["recommend"] = [p["path"] for p in recommend(out["pages"], v.videos())]
    elif a.cmd == "browse":
        out = browse(v, a.folder)
    elif a.cmd == "find":
        out = {"matches": find_notes(v, a.name)}
    elif a.cmd == "link":   # 원문 파일은 그대로, 출처 정보(JSON)만 출력
        if not (a.page or a.notes):
            sys.exit("--page 또는 --notes 가 필요합니다")
        out = bundle(v, a.page or "", None, a.related, False, a.notes, link_only=True)
    elif a.cmd == "bundle":
        if not ((a.page or a.notes) and a.project):
            sys.exit("--page(또는 --notes) 와 --project 가 필요합니다")
        out = bundle(v, a.page or "", a.project, a.related, a.with_boost, a.notes)
        print(f"source.md: {out['bundle_bytes']:,}B · 원문 {len(out['sources'])}개 {out['raw_bytes']:,}B · 그림 {len(out['images'])}개",
              file=sys.stderr)
        for w in out["warnings"]:
            print("경고:", w, file=sys.stderr)
    elif a.cmd == "status":
        info = json.loads((a.project / "source" / "vault.json").read_text(encoding="utf-8"))
        out = status(v, info)
    elif a.cmd == "publish":
        out = publish(v, a.project)
        out["hub"] = hub(v, a.project.parent)
    else:
        out = hub(v, a.lectures)
    print(json.dumps(out, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
