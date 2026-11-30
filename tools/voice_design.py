#!/usr/bin/env python3
"""Design a narrator voice from a description, then keep it as a reusable voice profile (local Qwen3-TTS).

Subcommands
  preview  --desc "낮고 굵은 40대 남성 아나운서…" --text "견본 문장" --n 3 --out DIR
           VoiceDesign model reads the sample text in N voices that fit the description
           -> DIR/cand-1.wav … cand-N.wav + DIR/design.json. Each candidate is a different voice.
  save     DIR/cand-2.wav --name anchor_m
           turn one candidate into a voice profile with the Base model (same as voice_clone.py enroll,
           with the sample text as transcript) -> ~/.edu-video/voices/anchor_m.pt (+ .json, .ref.wav, .test.wav)
           Narration then uses it as the speaker "voice:anchor_m" (tools/narrate.py).

Why two steps: VoiceDesign samples a new voice on every call, so scenes made with it directly would
not sound like one person. A profile made from one chosen take keeps every scene in that voice.

Model: Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign (setup_qwen_tts.sh downloads it into ~/.edu-video/models;
QWEN_TTS_DESIGN_MODEL overrides). Designed voices are synthetic; do not describe or imitate a real person.
"""
import argparse
import json
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import voice_clone   # noqa: E402  (load_model, VOICES_DIR, enroll)
from narrate import model_ref   # noqa: E402

DESIGN_MODEL = model_ref("QWEN_TTS_DESIGN_MODEL", "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign")
TEST_LINE = "안녕하세요. 오늘 강의에서는 핵심 개념을 하나씩 차근차근 짚어 보겠습니다."


def cmd_preview(a) -> None:
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    tts = voice_clone.load_model(a.model, a.device)
    t0 = time.time()
    print(f"designing {a.n} voices: {a.desc}", flush=True)
    wavs, sr = tts.generate_voice_design(text=[a.text] * a.n, instruct=[a.desc] * a.n, language=a.language)
    files = []
    for i, wav in enumerate(wavs, 1):
        f = out / f"cand-{i}.wav"
        voice_clone.write_wav(f, wav, sr)
        files.append({"file": f.name, "seconds": round(len(wav) / sr, 2)})
        print(f"  cand-{i}  {len(wav) / sr:4.1f}s", flush=True)
    (out / "design.json").write_text(json.dumps({"desc": a.desc, "text": a.text, "language": a.language,
                                                 "created": time.strftime("%Y-%m-%dT%H:%M:%S"), "candidates": files},
                                                ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"{len(files)} candidates -> {out}  ({time.time() - t0:.0f}s)")


def cmd_save(a) -> None:
    take = Path(a.take)
    meta = json.loads((take.parent / "design.json").read_text(encoding="utf-8"))
    # the sample text is the exact transcript of the take -> full (ICL) clone, better likeness than x-vector only
    voice_clone.cmd_enroll(argparse.Namespace(ref=take, name=a.name, text=meta["text"], xvector_only=False,
                                              test=a.test, model=a.model, device=a.device, language=meta["language"],
                                              temperature=None, top_p=None, top_k=None, repetition_penalty=None))
    info_path = voice_clone.VOICES_DIR / f"{a.name}.json"
    info = json.loads(info_path.read_text(encoding="utf-8"))
    info.update({"designed": meta["desc"], "design_take": take.name, "label": a.label or a.name})
    info_path.write_text(json.dumps(info, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"designed voice '{a.name}' -> speaker voice:{a.name}")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)

    p = sub.add_parser("preview", help="read a sample line in N designed voices")
    p.add_argument("--desc", required=True, help="voice description (Korean or English)")
    p.add_argument("--text", default=TEST_LINE)
    p.add_argument("--n", type=int, default=3)
    p.add_argument("--out", required=True)
    p.add_argument("--language", default="korean")
    p.add_argument("--model", default=DESIGN_MODEL)
    p.add_argument("--device", default="auto")
    p.set_defaults(fn=cmd_preview)

    p = sub.add_parser("save", help="keep one candidate as a voice profile")
    p.add_argument("take", help="cand-N.wav from preview (design.json next to it)")
    p.add_argument("--name", required=True)
    p.add_argument("--label", help="display name in Studio")
    p.add_argument("--test", default=TEST_LINE, help="line spoken with the new profile -> <name>.test.wav")
    p.add_argument("--model", default=voice_clone.DEFAULT_MODEL)
    p.add_argument("--device", default="auto")
    p.set_defaults(fn=cmd_save)

    a = ap.parse_args()
    if a.cmd == "preview" and not 1 <= a.n <= 6:
        sys.exit("--n: 1-6")
    a.fn(a)


if __name__ == "__main__":
    main()
