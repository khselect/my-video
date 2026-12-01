#!/usr/bin/env python3
"""장면 제작 사용량·시간 비교표 (docs/TOKEN_SAVING.md 4절 '효과 측정'을 채우는 도구).

build/logs/<시각>-claude-visuals.log · -codex-visuals.log 를 읽는다. 묶음 제작 전(한 세션) 로그도 함께 읽어
같은 표에서 비교한다. 모델 호출은 하지 않는다.

usage:
  python tools/usage_report.py                       모든 강의
  python tools/usage_report.py "lectures/<이름>"      한 강의 (작업별 표 + 묶음별 상세)
  python tools/usage_report.py ... --save            결과를 각 강의 build/logs/usage-report.md 에도 저장

가중 토큰 = 출력×5 + 캐시 생성×1.25 + 입력 + 캐시 읽기×0.1 (API 단가 비율을 구독 한도의 대리 지표로 씀.
구독 한도의 실제 가중치는 공개되지 않음). 환산 $ 는 Claude 가 결과에 적어 주는 값(모델 단가 반영).
"""
import argparse
import json
import re
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LOG_RE = re.compile(r"^(\d{8}-\d{6})-(claude|codex)-visuals\.log$")
USE_RE = re.compile(r"\[사용량\] 입력 ([\d,]+) · 캐시 생성 ([\d,]+) · 캐시 읽기 ([\d,]+) · 출력 ([\d,]+) · 턴 (\S+) · (\d+)초(?: · 환산 \$([\d.]+))?")
BATCH_RE = re.compile(r"^===== 묶음 (\d+)/(\d+) · (.*) =====$", re.M)


def n(s: str) -> int:
    return int(s.replace(",", "")) if s else 0


def weighted(b: dict) -> float:
    return b["output"] * 5 + b["cache_creation"] * 1.25 + b["input"] + b["cache_read"] * 0.1


def model_of(cmd: str) -> str:
    m = re.search(r"--model (\S+)", cmd) or re.search(r"\s-m (\S+)", cmd)
    return m.group(1) if m else "기본값"


def parse_log(path: Path) -> dict:
    text = path.read_text(encoding="utf-8", errors="replace")
    m = LOG_RE.match(path.name)
    start = datetime.strptime(m.group(1), "%Y%m%d-%H%M%S")
    end = datetime.fromtimestamp(path.stat().st_mtime)
    marks = list(BATCH_RE.finditer(text))
    chunks = [(mk, text[mk.end(): marks[i + 1].start() if i + 1 < len(marks) else len(text)]) for i, mk in enumerate(marks)] \
        or [(None, text)]
    batches = []
    for mk, body in chunks:
        cmd = next((l for l in body.splitlines() if l.startswith("$ ")), "")
        label = mk.group(3) if mk else "전체 (한 세션)"
        scenes = re.search(r"\((\d+)장면\)", label)
        fix = re.search(r"피드백대로만 고친다|수정 대상과 피드백:", body)
        fix_ids = set(re.findall(r'^- (s\d{2,3}):', body, re.M)) | set(re.findall(r'"(s\d{2,3})":', body[fix.start():fix.start() + 20000])) if fix else set()
        model = model_of(cmd)
        hm = re.search(r"^model: (\S+)", body, re.M)   # codex exec 머리말
        if model == "기본값" and hm:
            model = hm.group(1)
        b = {"label": label, "fix": bool(fix), "scenes": int(scenes.group(1)) if scenes else (len(fix_ids) or None) if fix else None, "model": model,
             "input": 0, "cache_creation": 0, "cache_read": 0, "output": 0, "turns": "", "seconds": None, "usd": None,
             "total": None, "stopped": bool(re.search(r"hit your .*limit|usage limit|out of credits|멈췄습니다", body))}
        u = USE_RE.search(body)
        if u:
            b.update(input=n(u.group(1)), cache_creation=n(u.group(2)), cache_read=n(u.group(3)), output=n(u.group(4)),
                     turns=u.group(5), seconds=int(u.group(6)), usd=float(u.group(7)) if u.group(7) else None)
            b["total"] = b["input"] + b["cache_creation"] + b["cache_read"] + b["output"]
        c = list(re.finditer(r"tokens used\s*\n\s*([\d,]+)", body))   # codex: 합계만
        if c and b["total"] is None:
            b["total"] = n(c[-1].group(1))
        batches.append(b)
    failed = bool(re.search(r"후처리 실패|멈췄습니다|hit your .*limit|out of credits", text))
    return {"file": path.name, "tool": m.group(2), "start": start, "minutes": (end - start).total_seconds() / 60,
            "batches": batches, "failed": failed}


def job_row(j: dict, total_scenes: int | None = None) -> dict:
    bs = j["batches"]
    has = [b for b in bs if b["total"] is not None]
    sc = sum(b["scenes"] or 0 for b in bs) or None
    guess = sc is None and len(bs) == 1 and not bs[0]["fix"] and (has or j["minutes"] >= 0.5) and total_scenes   # 한 세션 전체 제작: 대본 장면 수로 가정
    sc = sc or (total_scenes if guess else None)
    detailed = [b for b in bs if b["seconds"] is not None]
    return {"start": j["start"].strftime("%m-%d %H:%M"), "tool": j["tool"], "batches": len(bs),
            "models": "/".join(dict.fromkeys(b["model"] for b in bs)), "scenes": sc, "minutes": j["minutes"],
            "per_scene": j["minutes"] / sc if sc else None,
            "output": sum(b["output"] for b in detailed) if detailed else None,
            "cache_creation": sum(b["cache_creation"] for b in detailed) if detailed else None,
            "total": sum(b["total"] for b in has) if has else None,
            "weighted": sum(weighted(b) for b in detailed) if detailed else None,
            "usd": sum(b["usd"] for b in detailed if b["usd"] is not None) if any(b["usd"] is not None for b in detailed) else None,
            "turns": sum(int(b["turns"]) for b in detailed if str(b["turns"]).isdigit()) if detailed else None,
            "state": "즉시 종료" if j["minutes"] < 0.5 and not has else ("중단" if j["failed"] else "완료"), "guess": bool(guess),
            "mode": "수정" if any(b["fix"] for b in bs) else "전체"}


def fmt(v, kind="int") -> str:
    if v is None:
        return "—"
    if kind == "min":
        return f"{v:.0f}분" if v >= 10 else f"{v:.1f}분"
    if kind == "usd":
        return f"${v:.2f}"
    return f"{v:,.0f}"


def report(lecture: Path) -> str:
    if not lecture.is_dir():
        near = [p.name for p in (ROOT / "lectures").iterdir() if p.is_dir() and any(w in p.name for w in lecture.name.split() if len(w) > 1)] \
            if (ROOT / "lectures").is_dir() else []
        print(f"폴더가 없습니다: {lecture}" + (f" — 비슷한 이름: {', '.join(near)}" if near else ""), file=sys.stderr)
        return ""
    logs = sorted(p for p in (lecture / "build" / "logs").glob("*-visuals.log") if LOG_RE.match(p.name))
    if not logs:
        kinds = sorted({re.sub(r"^\d{8}-\d{6}-", "", p.stem) for p in (lecture / "build" / "logs").glob("*.log")})
        print(f"장면 제작 로그가 없습니다: {lecture.name}" + (f" (있는 로그 종류: {', '.join(kinds)})" if kinds else " (build/logs 비어 있음)"),
              file=sys.stderr)
        return ""
    jobs = [parse_log(p) for p in logs]
    total_scenes = len((json.loads((lecture / "scenes.json").read_text(encoding="utf-8")).get("scenes") or [])) \
        if (lecture / "scenes.json").is_file() else None
    out = [f"## {lecture.name}", "", f"대본 장면 {total_scenes if total_scenes is not None else '—'}개 · 장면 제작 작업 {len(jobs)}회", "",
           "| 시작 | 작업 | 도구 | 묶음 | 모델 | 장면 | 걸린 시간 | 장면당 | 턴 | 출력 | 캐시 생성 | 합계 토큰 | 가중 토큰 | 환산 $ | 상태 |",
           "|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|"]
    for j in jobs:
        r = job_row(j, total_scenes)
        out.append(f"| {r['start']} | {r['mode']} | {r['tool']} | {r['batches']} | {r['models']} | {(str(r['scenes']) + ('*' if r['guess'] else '')) if r['scenes'] else '전체'} | {fmt(r['minutes'], 'min')} | "
                   f"{fmt(r['per_scene'], 'min')} | {fmt(r['turns'])} | {fmt(r['output'])} | {fmt(r['cache_creation'])} | {fmt(r['total'])} | "
                   f"{fmt(r['weighted'])} | {fmt(r['usd'], 'usd')} | {r['state']} |")
    out += ["", "`*` 묶음 없이 한 세션으로 만든 '전체' 작업은 대본 장면 수만큼 만들었다고 가정했다. "
                "'수정'은 피드백으로 일부 장면만 고친 작업(장면 = 피드백에 적힌 장면 수). '즉시 종료'는 30초 안에 끝나고 사용량 기록이 없는 작업."]
    for last in [j for j in jobs if len(j["batches"]) > 1 or j["batches"][0]["seconds"] is not None]:
        out += ["", f"### 묶음별 ({last['file']})", "",
                "| 묶음 | 모델 | 장면 | 실행 시간 | 턴 | 입력 | 캐시 생성 | 캐시 읽기 | 출력 | 합계 토큰 | 가중 토큰 | 환산 $ |",
                "|---|---|---|---|---|---|---|---|---|---|---|---|"]
        for b in last["batches"]:
            out.append(f"| {b['label']} | {b['model']} | {b['scenes'] or '—'} | {fmt(b['seconds'] / 60 if b['seconds'] is not None else None, 'min')} | "
                       f"{b['turns'] or '—'} | {fmt(b['input'] if b['seconds'] is not None else None)} | {fmt(b['cache_creation'] if b['seconds'] is not None else None)} | "
                       f"{fmt(b['cache_read'] if b['seconds'] is not None else None)} | {fmt(b['output'] if b['seconds'] is not None else None)} | {fmt(b['total'])} | "
                       f"{fmt(weighted(b)) if b['seconds'] is not None else '—'} | {fmt(b['usd'], 'usd')} |")
        secs = [b["seconds"] for b in last["batches"] if b["seconds"]]
        if secs:
            wall = last["minutes"]
            out += ["", f"묶음 실행 시간 합계 {sum(secs) / 60:.1f}분 / 작업 전체 {wall:.1f}분 "
                        f"(차이 {max(0.0, wall - sum(secs) / 60):.1f}분 = 묶음 사이 준비·후처리·마지막 검사 밖 시간)"]
    return "\n".join(out) + "\n"


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("lectures", nargs="*", type=Path)
    ap.add_argument("--save", action="store_true")
    a = ap.parse_args()
    dirs = a.lectures or sorted(p for p in (ROOT / "lectures").iterdir() if p.is_dir())
    parts = []
    for d in dirs:
        r = report(d)
        if r:
            parts.append(r)
            if a.save:
                (d / "build" / "logs" / "usage-report.md").write_text(r, encoding="utf-8")
    if not parts:
        sys.exit("장면 제작 로그(build/logs/*-visuals.log)가 없습니다")
    print("# 장면 제작 사용량·시간\n\n가중 토큰 = 출력×5 + 캐시 생성×1.25 + 입력 + 캐시 읽기×0.1 (대리 지표). "
          "'—' 는 그 로그에 기록이 없음(묶음 제작 전 Claude 로그, Codex 는 합계만).\n")
    print("\n".join(parts))


if __name__ == "__main__":
    main()
