#!/usr/bin/env python3
"""세로 쇼츠(1080×1920) 장면 제작 전 준비 — 모델을 부르지 않는다 (tools/scene_prep.py 의 세로판).

manifest 에 "studio_short" 가 있는 카드(스틱맨 쇼츠)에서 장면 제작 작업의 첫 단계로 돈다. 가로 카드에는 쓰지 않는다.
  1. 작업 폴더 film/ 뼈대 · 카드 공용 파일(shorts.js · shorts.css · fonts · bg-*.png · gsap)
  2. 낱말 시각: 음성 인식 결과를 **대본 글자에 맞춰** 옮긴다 (인식기가 '구천칠백팔십'을 '9,780' 으로 적어도 대본 낱말로 찾을 수 있게)
  3. assets/studio.js (장면별 낱말 시각·시작·길이) · 루트 index.html (장면 파일 자리)

사용: shorts_prep.py --lecture <강의> --work <style-폴더> --skill <스킬> [--captions on|off] [--timing transcribe|estimate] [--targets s01,s02] [--reset]
"""
import argparse
import concurrent.futures as cf
import difflib
import html
import json
import re
import shutil
import time
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from scene_prep import GSAP, copy_if_changed, log, transcribe_one, words_of  # noqa: E402

W, H, FPS = 1080, 1920, 24


def align(narration: str, heard: list, voice: float) -> list:
    """대본 낱말마다 [시작, 끝, 낱말]. 인식 글자와 같은 글자를 닻으로 삼고, 다르게 적힌 부분은 앞뒤 닻 사이를 글자 수로 나눈다."""
    toks = narration.split()
    chars = [(i, c) for i, t in enumerate(toks) for c in re.sub(r"[^\w가-힣]", "", t)]
    if not chars:
        return []
    end = voice or (heard[-1][1] if heard else len(chars) / 7.4)
    hs = []   # 인식 글자마다 (글자, 시작, 끝)
    for a, b, s in heard:
        cs = re.sub(r"[^\w가-힣]", "", s)
        hs += [(c, a + (b - a) * k / len(cs), a + (b - a) * (k + 1) / len(cs)) for k, c in enumerate(cs)]
    pts = [(0.0, hs[0][1] if hs else 0.0)]   # (대본 글자 위치, 시각)
    if hs:
        sm = difflib.SequenceMatcher(None, "".join(c for _, c in chars), "".join(c for c, _, _ in hs), autojunk=False)
        for m in sm.get_matching_blocks():
            if m.size >= 2 or (m.size and len(chars) < 8):
                for k in range(m.size):
                    pts += [(float(m.a + k), hs[m.b + k][1]), (float(m.a + k + 1), hs[m.b + k][2])]
    pts.append((float(len(chars)), max(end if not hs else min(end, hs[-1][2] + .3), pts[-1][1])))
    clean = [pts[0]]
    for p in pts[1:]:
        if p[0] >= clean[-1][0] and p[1] >= clean[-1][1]:
            clean.append(p)

    def at(pos: float, first: bool) -> float:
        hit = [t for q, t in clean if abs(q - pos) < 1e-9]
        if hit:
            return hit[-1] if first else hit[0]
        lo = max((p for p in clean if p[0] < pos), default=clean[0])
        hi = min((p for p in clean if p[0] > pos), default=clean[-1])
        return lo[1] + (hi[1] - lo[1]) * ((pos - lo[0]) / (hi[0] - lo[0]) if hi[0] > lo[0] else 0)
    out = []
    for i, t in enumerate(toks):
        idx = [k for k, (j, _) in enumerate(chars) if j == i]
        if not idx:
            if out:
                out[-1][2] += t
            continue
        out.append([round(at(idx[0], True), 3), round(at(idx[-1] + 1, False), 3), t])
    return out


def root_html(title: str, total: float, ids: list[str]) -> str:
    tags = "\n".join(f'<script src="scenes/{i}.js"></script>' for i in ids)
    return f"""<!doctype html>
<!-- studio:root — Studio(tools/shorts_prep.py)가 만든 세로 루트. 고치지 않는다. 장면은 scenes/<id>.js, 음성·음악은 6단계가 합친다. -->
<html lang="ko">
<head>
<meta charset="utf-8"><meta name="viewport" content="width={W}, height={H}">
<title>{html.escape(title)}</title>
<link rel="stylesheet" href="assets/shorts.css">
<script src="assets/vendor/gsap.min.js"></script>
<script src="assets/studio.js"></script>
<script src="assets/shorts.js"></script>
</head>
<body>
<div id="main-root" data-composition-id="main" data-start="0" data-duration="{total:g}" data-width="{W}" data-height="{H}" data-fps="{FPS}"></div>
{tags}
<script>SHORTS.film();</script>
</body>
</html>
"""


def main() -> None:
    ap = argparse.ArgumentParser()
    for k in ("lecture", "work", "skill"):
        ap.add_argument("--" + k, required=True)
    ap.add_argument("--captions", default="on")
    ap.add_argument("--timing", default="transcribe", choices=["transcribe", "estimate"])
    ap.add_argument("--targets", default="")
    ap.add_argument("--reset", action="store_true", help="전체 제작: 이전 장면 파일을 강의 build/scenes-old/ 로 옮기고 새로 만든다")
    ap.add_argument("--jobs", type=int, default=3)
    a = ap.parse_args()
    lecture, work, skill = Path(a.lecture), Path(a.work), Path(a.skill)
    film, audio = work / "film", lecture / "build" / "audio"
    manifest = json.loads((audio / "manifest.json").read_text(encoding="utf-8"))
    script = {s["id"]: s for s in json.loads((lecture / "scenes.json").read_text(encoding="utf-8"))["scenes"]}
    rows = manifest["scenes"]
    title = manifest.get("title") or lecture.name
    total = float(manifest.get("total_duration") or 0)

    log("① 세로 작업 폴더 (1080×1920)")
    if a.reset and (film / "scenes").is_dir() and any((film / "scenes").iterdir()):
        # 작업 폴더 안에 두면 제작 모델이 옛 장면을 그대로 복사해 온다 → 강의 build/ 아래에 시각별로 보관
        old = lecture / "build" / "scenes-old" / f"{work.name}-{time.strftime('%Y%m%d-%H%M%S')}"
        old.parent.mkdir(parents=True, exist_ok=True)
        shutil.move(str(film / "scenes"), str(old))
        log("  이전 장면을 작업 폴더 밖으로 옮겨 보관했습니다")
    (film / "scenes").mkdir(parents=True, exist_ok=True)
    for name, data in {"hyperframes.json": {"$schema": "https://hyperframes.heygen.com/schema/hyperframes.json"},
                       "package.json": {"name": work.name, "private": True}}.items():
        if not (film / name).exists():
            (film / name).write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    log("② 카드 공용 파일")
    ref, assets = skill / "reference", film / "assets"
    src = [(ref / n, assets / n) for n in ("shorts.js", "shorts.css")] + [(f, assets / "fonts" / f.name) for f in sorted((skill / "fonts").glob("*.woff2"))]
    src += [(f, assets / f.name) for f in sorted((ref / "bg").glob("bg-*.png"))]
    src.append((next((p for p in GSAP if p.is_file()), GSAP[0]), assets / "vendor" / "gsap.min.js"))
    missing = [str(s) for s, _ in src if not s.is_file()]
    if missing or len(src) < 7:
        raise ValueError("카드 공용 파일이 없습니다: " + (", ".join(missing) or f"{ref} (fonts·bg)"))
    done = [d.name for s, d in src if copy_if_changed(s, d)]
    log("  복사: " + (", ".join(done) or "바뀐 것 없음"))

    heard: dict[str, list] = {}
    if a.timing == "transcribe":
        log(f"③ 낱말 시각 인식 ({len(rows)}장면)")
        with cf.ThreadPoolExecutor(max_workers=max(1, a.jobs)) as ex:
            for f in [ex.submit(transcribe_one, audio / r["file"], work / ".timing" / r["id"]) for r in rows if (audio / r["file"]).is_file()]:
                sid, why = f.result()
                if why.startswith("실패"):
                    log(f"  ⚠ {sid}: {why} — 글자 수 비율로 추정합니다")
        heard = {r["id"]: words_of(work / ".timing" / r["id"] / "transcript.json") for r in rows}
    else:
        log("③ 낱말 시각: 글자 수 비율로 추정")

    scenes = {}
    for r in rows:
        sc = script.get(r["id"], {})
        lead = round(r.get("voice_start", r["start"] + manifest.get("lead", 0.3)) - r["start"], 3)
        scenes[r["id"]] = {"words": align((sc.get("narration") or sc.get("text") or "").strip(), heard.get(r["id"], []), r.get("voice_seconds") or 0),
                           "start": r["start"], "duration": r["duration"], "lead": lead}
    (assets / "studio.js").write_text(
        "// Studio 가 만든다 (tools/shorts_prep.py) — 고치지 않는다. words = [시작, 끝, 대본 낱말] (음성 초)\nwindow.STUDIO = "
        + json.dumps({"total": total, "captions": a.captions != "off", "scenes": scenes}, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    targets = {t for t in a.targets.split(",") if t}
    keep = [r["id"] for r in rows if r["id"] in targets or (film / "scenes" / f"{r['id']}.js").is_file() or not targets]
    (film / "index.html").write_text(root_html(title, total, keep), encoding="utf-8")
    log(f"④ 루트 index.html — 장면 자리 {len(keep)}개 · {total:g}초 · {FPS}fps")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError) as e:
        sys.exit(f"준비 실패: {e}")
