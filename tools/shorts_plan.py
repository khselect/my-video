#!/usr/bin/env python3
"""쇼츠 장면 구성표의 '인물 동작'·'사물 움직임' 칸 자동 입력 — 모델을 부르지 않는다.

기획·대본에서 이미 제안된 내용을 쓴다. 보는 순서:
  1) 대본 장면의 화면 설명(visual)   2) 근거로 쓴 강의 장면의 화면 제안(source.md 의 '화면:'·'화면 연출')
  3) 화면 글자   4) 나레이션   5) 구간 기본값
사람이 고친 칸은 Studio 가 따로 저장하므로(visual_plan) 여기서 건드리지 않는다.

  python tools/shorts_plan.py lectures/<이름>      # 무엇이 채워지는지 미리 보기
"""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

import shorts_source

# (신호, 인물 동작) — 동작은 카드의 자세(KIT.md '자세')로 그릴 수 있는 것만 쓴다
ACTS = [
    (r"도장|체크가 찍|확정 칸|합격", "도장을 높이 들었다가 찍는다"),
    (r"짚|밑줄|강조", "사물 앞으로 걸어가 짚어 보인다"),
    (r"나란히|맞붙|대조|비교|갈라|나뉘", "두 사물 사이를 오가며 번갈아 가리킨다"),
    (r"펼쳐|펴지|접힌|넘어가|넘기|종이|카드", "문서를 두 손으로 들어 올려 보인다"),
    (r"곡선|좌표축|수평선|선이|선의|뻗|그래프", "선 끝을 따라 걸으며 가리킨다"),
    (r"막대(?:들)?(?:가|를|의) ?(?:자라|평평|길어|짧아|줄|높)|평평해|들쭉날쭉|쌓이|쌓여", "막대를 밀어 높이를 맞춘다"),
    (r"대기|막히|막힌|붙잡|걸린|걸리", "두 손을 벌려 사물을 멈춰 세운다"),
    (r"바뀌|바꾸|옮겨|옮기|교체|미끄러|당기", "사물을 밀어 옮긴다"),
    (r"%|퍼센트|확률|개수|하나씩|차례로", "하나씩 세며 걷는다"),
    (r"달리|열차|버스|굴러|지나가", "사물 옆을 함께 걷는다"),
]
BY_HAND = re.compile(r"짚|도장")      # 글이 사람의 동작을 직접 말하면 다른 신호보다 먼저
# 구간마다 먼저 쓰는 동작과, 신호가 없거나 앞 장면과 겹칠 때 돌아가며 쓰는 동작
FIRST = {"질문": "고개를 갸웃하며 사물을 바라본다"}
LAST = {"정리": [(r"도장|체크|확정|아니|✓", "도장을 찍고 두 팔을 든다"), (r"", "두 팔을 들어 결론을 가리킨다")]}
REST = {"질문": ["어깨를 으쓱한다"], "비유": ["걸어 들어와 사물을 가리킨다", "사물 옆을 함께 걷는다"],
        "정의": ["사물을 가리키며 걷는다", "사물을 밀어 옮긴다", "문서를 두 손으로 들어 올려 보인다"],
        "정리": ["두 팔을 들어 결론을 가리킨다"]}
PROPS = {"질문": "물음표가 떠오르고 대상이 계속 움직이다 멈춘다", "비유": "같은 사물이 서로 다른 간격으로 지나간다",
         "정의": "값에 따라 막대·선·개수가 자라거나 줄어든다", "정리": "틀린 답에 줄, 맞는 답에 체크가 찍힌다"}


def proposals(scene: dict, secs: dict[str, str]) -> list[dict]:
    """이 장면이 근거로 쓴 곳에 적혀 있던 화면 제안 [{ref, text}]."""
    out = []
    for ref in shorts_source.refs_of(scene.get("source_ref")):
        m = re.search(r"^(?:\*\*화면 연출:\*\*|화면:)[ \t]*(\S.*)$", secs.get(ref, ""), re.M)
        if m and m[1].strip() not in [x["text"] for x in out]:
            out.append({"ref": ref, "text": m[1].strip()})
    return out


def _hits(text: str) -> list[tuple[str, str]]:
    """(동작, 걸린 낱말) — 사람이 하는 동작을 먼저, 나머지는 글에 나온 차례대로."""
    found = [(not BY_HAND.search(m[0]), m.start(), act, m[0]) for pat, act in ACTS if (m := re.search(pat, text))]
    return [(act, word) for _, _, act, word in sorted(found)]


def autofill(scenes: list[dict], pack: str = "") -> dict[str, dict]:
    """{장면 id: {actor, props, why: {actor, props}, suggest: [{ref, text}]}}"""
    secs, out, used, prev = shorts_source.sections(pack), {}, [], ""
    for i, s in enumerate(scenes):
        seg = s.get("segment") or ("질문" if i == 0 else "정리" if i == len(scenes) - 1 else "정의")
        sug = proposals(s, secs)
        visual = str(s.get("visual") or "").strip()
        show = " / ".join(str(x) for x in s.get("on_screen") or [])
        say = str(s.get("narration") or s.get("text") or "")
        if str(s.get("actor_action") or "").strip():
            actor, why = str(s["actor_action"]).strip(), "대본에 적힌 동작"
        elif seg in FIRST and FIRST[seg] != prev:
            actor, why = FIRST[seg], "질문 장면"
        elif seg in LAST:
            hits = [(m[0], a) for p, a in LAST[seg] if (m := re.search(p, f"{show} {visual}")) is not None] + [("", a) for _, a in LAST[seg]]
            word, actor = next(h for h in hits if h[1] != prev)
            why = f"정리 장면 · '{word}'" if word else "정리 장면"
        else:
            seen = [(a, f"대본 화면 '{w}'") for a, w in _hits(visual)] + [(a, f"기획 제안 {g['ref']} '{w}'") for g in sug for a, w in _hits(g["text"])]
            said = [(a, f"화면 글자 '{w}'") for a, w in _hits(show)] + [(a, f"나레이션 '{w}'") for a, w in _hits(say)]
            base = [(a, "구간 기본값") for a in REST.get(seg, REST["정의"])]
            # 아직 안 쓴 동작 → 없으면 바로 앞 장면과만 다른 동작. 화면 설명·기획 제안이 먼저다
            actor, why = next(c for group, skip in ((seen, used), (seen, [prev]), (said, used), (base, used), (said + base, [prev]))
                              for c in group if c[0] not in skip)
        if str(s.get("prop_motion") or "").strip():
            props, pwhy = str(s["prop_motion"]).strip(), "대본에 적힌 움직임"
        elif visual:
            props, pwhy = visual, "대본 화면"
        elif sug:
            props, pwhy = sug[0]["text"], f"기획 제안 {sug[0]['ref']}"
        else:
            props, pwhy = PROPS.get(seg, PROPS["정의"]), "구간 기본값"
        out[str(s.get("id"))] = {"actor": actor, "props": props, "why": {"actor": why, "props": pwhy}, "suggest": sug}
        used.append(actor)
        prev = actor
    return out


def repeats(rows: list[dict]) -> list[str]:
    """앞 장면과 인물 동작이나 사물 움직임이 같은 장면. rows: [{id, actor, props}] (사람이 고친 값 반영)"""
    same = lambda a, b, k: str(a.get(k) or "").strip() and str(a.get(k)).strip() == str(b.get(k) or "").strip()   # noqa: E731
    return [b["id"] for a, b in zip(rows, rows[1:]) if same(a, b, "actor") or same(a, b, "props")]


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("lecture", type=Path)
    d = ap.parse_args().lecture
    src = d / "source" / "source.md"
    scenes = json.loads((d / "scenes.json").read_text(encoding="utf-8"))["scenes"]
    for sid, r in autofill(scenes, src.read_text(encoding="utf-8") if src.is_file() else "").items():
        print(f"{sid} | {r['actor']}  ({r['why']['actor']}) | {r['props']}  ({r['why']['props']}) | 기획 제안 {', '.join(g['ref'] for g in r['suggest']) or '없음'}")


if __name__ == "__main__":
    main()
