"""Capture approved HTML-scene cues, reusing footage when only the timeline moves."""
import hashlib
import json
import os
import re
import subprocess
import tempfile
from itertools import groupby
from pathlib import Path

from thumbnail import find_chrome

SCRIPT = Path(__file__).with_name("html_lesson.mjs")


def index_source(project, source):
    result = subprocess.run(["node", str(SCRIPT), str(source), "--inspect"],
                            env={**os.environ, "CHROME": find_chrome()}, capture_output=True, text=True, timeout=90)
    if result.returncode:
        raise ValueError("발표자 노트 분석 실패: " + result.stderr[-1200:])
    index = project / "build/html-slide-index.json"
    index.parent.mkdir(parents=True, exist_ok=True)
    index.write_text(result.stdout, encoding="utf-8")


def scene_cues(project):
    manifest = json.loads((project / "build/audio/manifest.json").read_text())
    scenes = json.loads((project / "scenes.json").read_text())["scenes"]
    times = {r["id"]: r for r in manifest["scenes"]}
    rows = []
    for scene in scenes:
        sid = scene["id"]
        if not re.fullmatch(r"[\w-]+", sid) or sid not in times:
            raise ValueError(f"나레이션 타이밍을 확인하세요: {sid}")
        cue = json.loads((project / "source/html-motion" / (sid + ".json")).read_text())
        timing = times[sid]
        cue.update(duration=timing["duration"], narration=scene.get("narration") or scene.get("text", ""),
                   source_ref=scene.get("source_ref", ""), on_screen=scene.get("on_screen") or [], voiceSeconds=timing.get("voice_seconds"),
                   voiceOffset=timing.get("voice_start", timing.get("start", 0)) - timing.get("start", 0))
        rows.append((sid, cue))
    # Never carry a camera move across an unrelated or unidentified slide.
    for _, group in groupby(rows, key=lambda row: row[1].get("section") or row[0]):
        group = list(group)
        length = sum(cue["duration"] for _, cue in group)
        elapsed = 0
        visual_at = length / 2
        focus = None
        keyword = None
        domains = {}
        values = {}
        boundaries = []
        first_input = length
        for _, cue in group:
            highlights = cue.get("highlights") or []
            if not keyword and elapsed == 0:
                keyword = next((h["text"] for h in highlights if h.get("text")), None)
            focus = focus or cue.get("focus")
            boundaries.extend(elapsed + h["start"] for h in highlights if isinstance(h.get("start"), (float, int)))
            slider = cue.get("slider")
            if slider:
                first_input = min(first_input, elapsed + cue.get("start", 0))
                selector = slider["selector"]
                values.setdefault(selector, slider["from"])
                low, high = domains.get(selector, (slider["from"], slider["to"]))
                domains[selector] = (min(low, slider["from"], slider["to"]), max(high, slider["from"], slider["to"]))
            elapsed += cue["duration"]
        nearby = [t for t in boundaries if abs(t - visual_at) <= min(2, length * .15)]
        if nearby:
            visual_at = min(nearby, key=lambda t: abs(t - visual_at))
        visual_at = min(visual_at, first_input)
        elapsed = 0
        for sid, cue in group:
            slider = cue.get("slider")
            selector = slider["selector"] if slider else next(iter(domains), None)
            axis = None
            if selector:
                low, high = domains[selector]
                axis = {"selector": selector, "from": low, "to": high}
            cue["hybrid"] = dict(offset=elapsed, visualAt=visual_at, keyword=keyword, focus=focus,
                                 values=values.copy(), axis=axis)
            yield sid, cue
            if slider:
                values[selector] = slider["to"]
            elapsed += cue["duration"]


def capture(project, source, scene_ids=None):
    folder = project / "assets/html-motion"
    folder.mkdir(parents=True, exist_ok=True)
    cache = project / "build/html-motion-cache.json"
    previous = json.loads(cache.read_text()) if cache.exists() else {}
    base = hashlib.sha256(source.read_bytes() + SCRIPT.read_bytes() + SCRIPT.with_name("html_hybrid.mjs").read_bytes() + SCRIPT.with_name("html_slide_match.mjs").read_bytes()).hexdigest()
    cache_next = dict(previous) if scene_ids is not None else {}
    with tempfile.TemporaryDirectory(dir=folder) as temp:
        stage = Path(temp)
        for sid, cue in scene_cues(project):
            if scene_ids is not None and sid not in scene_ids:
                continue
            asset = f"assets/html-motion/{sid}.mp4"
            composition = project / "compositions" / (sid + ".html")
            if asset not in composition.read_text():
                raise ValueError(f"{sid}: 장면에 {asset} 영상을 연결하세요")
            encoded = json.dumps(cue, ensure_ascii=False, sort_keys=True)
            capture_source = source
            digest = hashlib.sha256((base + encoded).encode())
            if "motion" in cue:
                motion = cue["motion"]
                filename = motion.get("file") if isinstance(motion, dict) else None
                if not isinstance(filename, str) or not re.fullmatch(r"[\w-]+\.html", filename):
                    raise ValueError(f"{sid}: motion.file에 모식도 HTML 파일명을 입력하세요")
                folder_source = (project / "source/html-motion").resolve()
                capture_source = (folder_source / filename).resolve()
                if capture_source.parent != folder_source or not capture_source.is_file():
                    raise ValueError(f"{sid}: 모식도 HTML을 확인하세요: {filename}")
                digest.update(capture_source.read_bytes())
            signature = digest.hexdigest()
            cache_next[sid] = signature
            if previous.get(sid) == signature and (project / asset).is_file():
                continue
            path = stage / (sid + ".json")
            path.write_text(encoded)
            result = subprocess.run(["node", str(SCRIPT), str(capture_source), str(path), str(stage / (sid + ".mp4"))],
                                    env={**os.environ, "CHROME":find_chrome()}, capture_output=True, text=True,
                                    timeout=max(120, 25 * cue["duration"]))
            if result.returncode:
                raise ValueError(f"{sid} 원문 캡처 실패: {result.stderr[-1800:]}")
        for clip in stage.glob("*.mp4"):
            clip.replace(folder / clip.name)
    cache.write_text(json.dumps(cache_next))
