#!/usr/bin/env python3
"""장면 제작 전 Studio 준비 단계 — 모델을 부르지 않고 기계적인 일을 미리 해 둔다 (docs/TOKEN_SAVING.md).

카드 키트가 있는 스타일(예: 클로드 스타일 rev.3)에서 장면 제작 작업의 첫 단계로 돈다.
  1. 작업 폴더 film/ 뼈대 (hyperframes.json · meta.json · package.json · compositions/)
  2. 카드 공용 파일 복사: claude.css · iso.js · kit.js · kit.css · fonts · gsap
     - kit.js / kit.css 는 없거나, 이미 카드 키트(@claude-style-kit 표시)이거나, --force-kit(전체 제작)일 때만 덮어쓴다.
       예전에 강의마다 만든 키트는 남겨 그 강의의 기존 장면이 깨지지 않게 한다.
  3. 장면별 단어 시각: npx hyperframes transcribe (wav 가 바뀐 장면만, 동시에 몇 개씩) → .timing/<id>/transcript.json
  4. film/assets/studio.js: 장면별 대본·단어 시각·길이·목소리 시작·무대·전환·카메라 + 옵션(강조색·자막)
  5. 루트 film/index.html: manifest 대로 장면 자리 + 장 표지 층. 장 표지 칸(<!--CHAPTERS--> … <!--/CHAPTERS-->)은
     제작 도구가 채우고, 다시 만들 때 그 칸은 그대로 옮긴다. Studio 가 만든 루트(studio:root 표시)만 다시 만든다.

사용: scene_prep.py --lecture <강의> --work <style-폴더> --skill <스킬> --plan <plan.json> [--hi #DD805C]
      [--captions on|off] [--timing transcribe|estimate] [--force-kit] [--targets s01,s02,…]
"""
import argparse
import concurrent.futures as cf
import html
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GSAP = [ROOT / "studio" / "endcard" / "gsap.min.js", ROOT / "tools" / "gsap.min.js"]
KIT_MARK = "@claude-style-kit"
ROOT_MARK = "<!-- studio:root"
CH_OPEN, CH_CLOSE = "<!--CHAPTERS-->", "<!--/CHAPTERS-->"
DISSOLVE = 0.4


def log(msg: str) -> None:
    print(msg, flush=True)


def copy_if_changed(src: Path, dst: Path) -> bool:
    if dst.is_file() and dst.read_bytes() == src.read_bytes():
        return False
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src, dst)
    return True


def scaffold(film: Path, name: str, title: str) -> None:
    (film / "compositions").mkdir(parents=True, exist_ok=True)
    (film / "assets" / "vendor").mkdir(parents=True, exist_ok=True)
    files = {
        "hyperframes.json": {"$schema": "https://hyperframes.heygen.com/schema/hyperframes.json",
                             "registry": "https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry",
                             "paths": {"blocks": "compositions", "components": "compositions/components", "assets": "assets"},
                             "media": {"autoProxy": True}},
        "meta.json": {"id": name, "name": title},
        "package.json": {"name": name, "private": True, "type": "module",
                         "scripts": {"check": "npx --yes hyperframes@0.10.28 check"}},
    }
    for fname, data in files.items():
        if not (film / fname).exists():
            (film / fname).write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def copy_assets(film: Path, skill: Path, force_kit: bool) -> list[str]:
    ref, assets, done = skill / "reference", film / "assets", []
    for name in ("claude.css", "iso.js"):
        if copy_if_changed(ref / name, assets / name):
            done.append(name)
    for name in ("kit.js", "kit.css"):
        src, dst = ref / name, assets / name
        if not src.is_file():
            continue
        ours = dst.is_file() and KIT_MARK in dst.read_text(encoding="utf-8", errors="replace")[:400]
        if not dst.exists() or ours or force_kit:
            if dst.exists() and not ours:   # 강의가 직접 만든 예전 키트는 지우지 않고 film/ 밖에 남긴다
                (film.parent / "lecture-old").mkdir(exist_ok=True)
                shutil.copyfile(dst, film.parent / "lecture-old" / name)
            if copy_if_changed(src, dst):
                done.append(name)
        else:
            log(f"  {name}: 이 강의가 예전에 만든 키트라 그대로 둡니다 (전체 제작 때 카드 키트로 바뀜)")
    for name, head in (("kit-local.js", "// 이 강의에만 필요한 키트 부품 (카드 kit.js 는 고치지 않는다). 없으면 비워 둔다.\n"),
                       ("kit-local.css", "/* 이 강의에만 필요한 키트 CSS (카드 kit.css 는 고치지 않는다). 없으면 비워 둔다. */\n")):
        if not (assets / name).exists():
            (assets / name).write_text(head, encoding="utf-8")
    fonts = skill / "fonts"
    for f in sorted(fonts.glob("*.woff2")) if fonts.is_dir() else []:
        if copy_if_changed(f, assets / "fonts" / f.name):
            done.append("fonts/" + f.name)
    gsap = next((p for p in GSAP if p.is_file()), None)
    if gsap and copy_if_changed(gsap, assets / "vendor" / "gsap.min.js"):
        done.append("vendor/gsap.min.js")
    return done


def transcribe_one(wav: Path, out_dir: Path) -> tuple[str, str]:
    out = out_dir / "transcript.json"
    if out.is_file() and out.stat().st_mtime >= wav.stat().st_mtime and out.stat().st_size > 2:
        return wav.stem, "그대로"
    out_dir.mkdir(parents=True, exist_ok=True)
    r = subprocess.run(["npx", "--yes", "hyperframes", "transcribe", str(wav), "--language", "ko", "-d", str(out_dir)],
                       capture_output=True, text=True, timeout=600)
    if r.returncode or not out.is_file():
        return wav.stem, "실패: " + (r.stderr or r.stdout)[-300:].strip()
    return wav.stem, "인식"


def words_of(path: Path) -> list:
    try:
        raw = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return []
    rows = raw.get("words", raw) if isinstance(raw, dict) else raw
    return [[round(float(w["start"]), 3), round(float(w["end"]), 3), str(w["text"])]
            for w in rows if isinstance(w, dict) and "start" in w and "text" in w]


def chapters_block(old: str) -> str:
    if CH_OPEN in old and CH_CLOSE in old:
        return old[old.index(CH_OPEN) + len(CH_OPEN):old.index(CH_CLOSE)].strip("\n")
    return ""


def retime_chapters(block: str, old: str, rows: list[dict], total: float) -> str:
    """장 표지는 제작 도구가 쓴 그대로 이어 쓰되, 나레이션이 바뀌어 장면 시각이 밀리면 장 경계도 함께 옮긴다.
    옛 루트에서 장 시작·끝과 같은 시각에 시작하던 장면을 찾아 그 장면의 새 시작 시각으로 바꾼다(끝이 옛 전체 길이면 새 전체 길이)."""
    if not block or not old:
        return block
    old_start = {m.group(1): float(m.group(2)) for m in re.finditer(
        r'data-composition-id="(s[^"]+)"[^>]*?data-start="([\d.]+)"', old)}
    new_start = {r["id"]: float(r["start"]) for r in rows}
    m = re.search(r'id="main-root"[^>]*data-duration="([\d.]+)"', old)
    old_total = float(m.group(1)) if m else None

    def move(t: float):
        if old_total is not None and abs(t - old_total) < 0.06:
            return total
        for sid, t0 in old_start.items():
            if abs(t0 - t) < 0.06 and sid in new_start:
                return new_start[sid]
        return None

    def fix(mm):
        st, du = float(mm.group(2)), float(mm.group(4))
        ns, ne = move(st), move(st + du)
        if ns is None or ne is None or ne <= ns:
            return mm.group(0)
        return f'{mm.group(1)}{round(ns, 3):g}{mm.group(3)}{round(ne - ns, 3):g}{mm.group(5)}'
    return re.sub(r'(class="clip chapter"[^>]*?data-start=")([\d.]+)("[^>]*?data-duration=")([\d.]+)(")', fix, block)


def root_html(title: str, rows: list[dict], total: float, chapters: str) -> str:
    hosts = []
    for r in rows:
        dur = r["duration"] + (0 if r["last"] else DISSOLVE)
        hosts.append(
            f'    <div id="{r["id"]}" class="clip scene-host" data-composition-id="{r["id"]}" '
            f'data-composition-src="compositions/{r["id"]}.html" data-start="{r["start"]:g}" data-duration="{dur:g}" '
            f'data-scene-duration="{r["duration"]:g}" data-stage="{r["stage"]}" data-entry="{r["entry"]}" '
            f'data-camera="{r["camera"]}" data-track-kind="graphics" data-track-index="{1 + (r["n"] % 2)}" '
            f'data-width="1920" data-height="1080" style="z-index:{r["n"] + 1}"></div>')
    first = rows[0]["stage"] if rows else "dark"
    bg = "#E8E3DD" if first == "cream" else "#0C0C0E"
    ch = chapters or "      <!-- 제작 도구가 장 표지를 여기에 쓴다: <div id=\"ch1\" class=\"clip chapter\" data-start=\"…\" data-duration=\"…\" data-track-index=\"3\">…</div> -->"
    return f"""<!doctype html>
{ROOT_MARK} — Studio 가 manifest·구성표로 만든 루트입니다. 장면 자리는 고치지 말고, 장 표지는 아래 CHAPTERS 칸에만 씁니다. -->
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=1920, height=1080">
  <title>{html.escape(title)}</title>
  <link rel="stylesheet" href="assets/claude.css">
  <link rel="stylesheet" href="assets/kit.css">
  <link rel="stylesheet" href="assets/kit-local.css">
  <script src="assets/vendor/gsap.min.js"></script>
  <script src="assets/iso.js"></script>
  <script src="assets/studio.js"></script>
  <script src="assets/kit.js"></script>
  <script src="assets/kit-local.js"></script>
  <style>html, body {{ margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: {bg}; }}</style>
</head>
<body>
  <!-- data-start·data-scene-duration = manifest 그대로. data-duration = 길이 + 디졸브 {DISSOLVE}초(다음 장면이 위에서 겹쳐 녹아 들어옴), 마지막 장면은 길이 그대로.
       음성·음악은 넣지 않는다(6단계가 렌더 뒤 합친다). -->
  <div id="main-root" data-composition-id="main" data-start="0" data-duration="{total:g}" data-width="1920" data-height="1080" data-fps="30">
{chr(10).join(hosts)}
    <div id="chapters">
{CH_OPEN}
{ch}
{CH_CLOSE}
    </div>
  </div>
  <script>CK.film();</script>
</body>
</html>
"""


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--lecture", required=True)
    ap.add_argument("--work", required=True)
    ap.add_argument("--skill", required=True)
    ap.add_argument("--plan", required=True, help="Studio 가 쓴 구성표 값 JSON {id: {stage, transition, camera}}")
    ap.add_argument("--hi", default="#DD805C")
    ap.add_argument("--captions", default="on")
    ap.add_argument("--timing", default="transcribe", choices=["transcribe", "estimate"])
    ap.add_argument("--force-kit", action="store_true")
    ap.add_argument("--targets", default="", help="이번에 만들 장면(쉼표). 루트에는 이미 파일이 있는 장면 + 이 장면만 넣는다")
    ap.add_argument("--jobs", type=int, default=3)
    a = ap.parse_args()

    lecture, work, skill = Path(a.lecture), Path(a.work), Path(a.skill)
    film = work / "film"
    manifest = json.loads((lecture / "build" / "audio" / "manifest.json").read_text(encoding="utf-8"))
    scenes = {s["id"]: s for s in json.loads((lecture / "scenes.json").read_text(encoding="utf-8"))["scenes"]}
    plan = json.loads(Path(a.plan).read_text(encoding="utf-8"))
    title = manifest.get("title") or lecture.name
    rows_m = manifest["scenes"]

    log("① 작업 폴더 뼈대")
    scaffold(film, work.name, title)
    log("② 카드 공용 파일")
    done = copy_assets(film, skill, a.force_kit)
    log("  복사: " + (", ".join(done) if done else "바뀐 것 없음"))

    words: dict[str, list] = {}
    if a.timing == "transcribe":
        log(f"③ 단어 시각 (npx hyperframes transcribe, {len(rows_m)}장면, 동시에 {a.jobs}개)")
        with cf.ThreadPoolExecutor(max_workers=max(1, a.jobs)) as ex:
            futs = [ex.submit(transcribe_one, lecture / "build" / "audio" / r["file"], work / ".timing" / r["id"])
                    for r in rows_m if (lecture / "build" / "audio" / r["file"]).is_file()]
            res = [f.result() for f in futs]
        fails = [f"{sid}({why})" for sid, why in res if why.startswith("실패")]
        log(f"  인식 {sum(w == '인식' for _, w in res)} · 그대로 {sum(w == '그대로' for _, w in res)} · 실패 {len(fails)}")
        for f in fails:
            log("  ⚠ " + f + " — 이 장면은 글자 수 비율로 추정합니다")
        for r in rows_m:
            words[r["id"]] = words_of(work / ".timing" / r["id"] / "transcript.json")
    else:
        log("③ 단어 시각: 추정 모드 (글자 수 비율, 인식 안 함)")

    log("④ assets/studio.js")
    data = {}
    last_id = rows_m[-1]["id"] if rows_m else ""
    for r in rows_m:
        sid, p = r["id"], plan.get(r["id"], {})
        sc = scenes.get(sid, {})
        data[sid] = {
            "narr": (sc.get("narration") or sc.get("text") or "").strip(),
            "words": words.get(sid, []),
            "start": r["start"], "duration": r["duration"],
            "lead": round(r.get("voice_start", r["start"] + manifest.get("lead", 0.3)) - r["start"], 3),
            "voice": r.get("voice_seconds") or 0,
            "stage": p.get("stage") or "dark", "entry": p.get("transition") or "dissolve",
            "camera": p.get("camera") or "still", "last": sid == last_id,
        }
    studio = {"fx": {"HI": a.hi}, "captions": a.captions != "off", "scenes": data}
    (film / "assets" / "studio.js").write_text(
        "// Studio 가 장면 제작 전에 만든다 (tools/scene_prep.py) — 손으로 고치지 않는다. 대본·단어 시각(wav 초)·길이·무대·전환·카메라.\n"
        "window.STUDIO = " + json.dumps(studio, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    log(f"  {len(data)}장면 · 단어 시각 있는 장면 {sum(bool(v['words']) for v in data.values())}")

    log("⑤ 루트 index.html")
    idx = film / "index.html"
    old = idx.read_text(encoding="utf-8") if idx.is_file() else ""
    if old and ROOT_MARK not in old:
        log("  이 강의가 예전에 만든 루트라 그대로 둡니다 (전체 제작 때 Studio 루트로 바뀜)" if not a.force_kit else "  예전 루트를 lecture-old/index.html 로 남기고 새로 만듭니다")
        if not a.force_kit:
            return
        (work / "lecture-old").mkdir(exist_ok=True)   # film/ 밖에 둔다 — 안에 두면 루트 컴포지션이 둘이 돼 check 오류
        shutil.copyfile(idx, work / "lecture-old" / "index.html")
    targets = {t for t in a.targets.split(",") if t}
    keep = [r for r in rows_m if r["id"] in targets or (film / "compositions" / f"{r['id']}.html").is_file() or not targets]
    rows = [{**data[r["id"]], "id": r["id"], "n": i, "last": r["id"] == last_id} for i, r in enumerate(keep)]
    total = float(manifest.get("total_duration") or 0)
    idx.write_text(root_html(title, rows, total, retime_chapters(chapters_block(old), old, rows, total)), encoding="utf-8")
    log(f"  장면 자리 {len(rows)}개 · 장 표지 칸 {'이어 씀' if chapters_block(old) else '비어 있음 (제작 도구가 채움)'}")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError) as e:
        sys.exit(f"준비 실패: {e}")
