#!/usr/bin/env python3
"""쇼츠 합격 검사 — 근거·동작·길이·움직임·소리를 한 표로. 모델을 부르지 않는다.

렌더 전: Studio 가 before() 로 근거·동작·길이·화면 점검을 보여 준다(5단계 대표 화면 확인).
렌더 뒤: 완성 영상을 재서 표를 완성하고 renders/<영상>.gate.json 에 남긴다(6단계). 미달이어도 영상은 그대로 둔다.

  python tools/shorts_gate.py lectures/<이름> [--before build/short_gate.json] [--version v003]
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
from pathlib import Path

import shorts_plan
import shorts_source

MOTION_MIN = 0.88      # 초당 평균 프레임 차이(ref_measure). 카드가 참고한 영상의 값
STILL_MAX = 15         # 거의 멈춘 프레임 %
STILL_RUN = 1.5        # 가장 길게 멈춘 시간(초)
LUFS, LUFS_TOL = -14, 1
LENGTH_TOL = .2


def row(key: str, name: str, value: str, ok: bool | None, more: str = "") -> dict:
    """ok=None 은 판정하지 않는 줄(사람이 볼 것)."""
    return {"key": key, "name": name, "value": value, "ok": ok, "more": more}


def length_row(seconds: float, target: float) -> dict:
    if not target:
        return row("length", f"길이 {shorts_source.MAX_SECONDS}초 이하", f"{seconds:.1f}초", seconds <= shorts_source.MAX_SECONDS)
    return row("length", f"길이 {target:.0f}초 ±{LENGTH_TOL:.0%}", f"{seconds:.1f}초",
               abs(seconds - target) <= target * LENGTH_TOL and seconds <= shorts_source.MAX_SECONDS)


def before(scenes: list[dict], pack: str, target: float, plan: list[dict], check: dict | None, seconds: float) -> list[dict]:
    """렌더하기 전에 알 수 있는 줄. plan: [{id, actor, props}], check: scene_check.json 의 summary, pack: 쇼츠 근거 묶음(없으면 '')"""
    out = []
    if pack:
        rep = shorts_source.check_script(scenes, pack, target)["scenes"]
        bad = [f"{sid}: {x['msg']}" for sid, xs in rep.items() for x in xs if x["fix"] and ("근거" in x["msg"])]
        facts = [s for s in scenes if s.get("segment") not in ("질문", "비유", "정리", "안내")]
        have = [s for s in facts if shorts_source.refs_of(s.get("source_ref"))]
        out.append(row("evidence", "설명 장면마다 근거, 근거에 없는 숫자 0개", f"{len(have)}/{len(facts)}장면" + (f" · 문제 {len(bad)}건" if bad else ""),
                       len(have) == len(facts) and not bad, " / ".join(bad[:4])))
        loose = [s["id"] for s in scenes if not shorts_source.refs_of(s.get("source_ref"))]
        if loose:
            out.append(row("loose", "근거 없이 쓴 질문·비유·정리 장면", ", ".join(loose), None, "사실을 말하지 않는지 확인하세요"))
    empty = [r["id"] for r in plan if not str(r.get("actor") or "").strip() or not str(r.get("props") or "").strip()]
    out.append(row("acting", "장면마다 인물 동작·사물 움직임", f"{len(plan) - len(empty)}/{len(plan)}장면", bool(plan) and not empty, ", ".join(empty)))
    rep = shorts_plan.repeats(plan)
    out.append(row("repeat", "앞 장면과 같은 동작 없음", ", ".join(rep) or "없음", not rep))
    out.append(length_row(seconds, target))
    n = (check or {}).get("errors")
    out.append(row("check", "화면 점검 오류 0개", "점검 전" if n is None else f"{n}개", n == 0, ", ".join((check or {}).get("error_scenes") or [])))
    return out


def measure(video: Path) -> dict:
    """움직임 양 + 12fps·180×320 회색에서 바뀐 면적으로 잰 멈춤."""
    import numpy as np
    import ref_measure
    m = ref_measure.measure(video, sheets=False)["motion"].get("mean") or 0.0
    g = ref_measure.grey_frames(video, fps=12, size=(180, 320)).astype("float32")
    quiet = (np.abs(np.diff(g, axis=0)) > 12).mean(axis=(1, 2)) < .003
    run = longest = 0
    for q in quiet:
        run = run + 1 if q else 0
        longest = max(longest, run)
    return {"motion": round(float(m), 3), "still": round(float(quiet.mean()) * 100, 1), "still_run": round(longest / 12, 1)}


def after(m: dict, qa: dict) -> list[dict]:
    lufs = ((qa.get("checks") or {}).get("loudness") or {}).get("lufs")
    return [row("motion", f"움직임 양 {MOTION_MIN} 이상", f"{m['motion']:.3f}", m["motion"] >= MOTION_MIN),
            row("still", f"거의 멈춘 프레임 {STILL_MAX}% 이하", f"{m['still']:.0f}%", m["still"] <= STILL_MAX),
            row("still_run", f"멈춤 {STILL_RUN}초 이하", f"{m['still_run']:.1f}초", m["still_run"] <= STILL_RUN),
            row("loudness", f"소리 {LUFS}±{LUFS_TOL} LUFS", "소리 없음" if lufs is None else f"{lufs:.1f} LUFS",
                lufs is not None and abs(lufs - LUFS) <= LUFS_TOL)]


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("lecture", type=Path)
    ap.add_argument("--before", type=Path, help="Studio 가 렌더를 시작할 때 적어 둔 렌더 전 줄")
    ap.add_argument("--version", help="기본: 마지막 버전")
    a = ap.parse_args()
    folder = a.lecture / "renders"
    versions = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))["versions"]
    v = next((x for x in versions if x["version"] == a.version), None) if a.version else versions[-1]
    if not v:
        sys.exit(f"버전이 없습니다: {a.version}")
    video = folder / v["file"]
    pre = json.loads(a.before.read_text(encoding="utf-8")) if a.before else {"rows": [], "target": 0}
    qa = shorts_source._json(folder / (v["file"] + ".qa.json"), {}) or {}
    m = measure(video)
    seconds = (qa.get("media") or {}).get("seconds") or v.get("seconds") or 0
    rows = [length_row(seconds, pre["target"]) if r["key"] == "length" else r for r in pre["rows"]] + after(m, qa)   # 길이는 완성 영상으로 다시
    bad = [r["name"] for r in rows if r["ok"] is False]
    out = {"file": v["file"], "at": dt.datetime.now().isoformat(timespec="seconds"), "ok": not bad, "rows": rows, "measure": m}
    (folder / (v["file"] + ".gate.json")).write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    for r in rows:
        print({True: "합격", False: "미달", None: "확인"}[r["ok"]], "|", r["name"], "|", r["value"], *(["|", r["more"]] if r["more"] else []))
    print("쇼츠 합격 검사:", "모두 합격" if not bad else "미달 — " + ", ".join(bad))


if __name__ == "__main__":
    main()
