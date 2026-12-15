#!/usr/bin/env python3
"""End screen (구독·좋아요) for Lecture Studio renders.

  endcard.py make <lecture-dir> [--ids a] [--title T] [--channel C] [--handle H] [--line1 L] [--line2 L]
                  [--voice <wav> --voice-text T --voice-label L]
      Builds a small HyperFrames project per design under <lecture>/endcard/<id>/, saves a still of the
      action moment and the final pose (<id>.png, <id>-action.png) and renders <id>.mp4 (10 s, AAC).
      Studio makes only the one design picked from the samples; drafts of the other designs are removed so
      the lecture keeps a single ending that matches the current inputs.
  endcard.py samples
      Saves the final pose of every design with placeholder text to studio/assets/endcard/<id>.png — the
      pictures Studio shows for picking a design before anything is rendered. Rerun after changing a design.
      With --voice the ending narration (made by Studio with the lecture's own narration voice, tools/narrate.py)
      starts at VOICE_AT s; without it the clip is silent. The voice must end before the clip does.
  endcard.py append <video.mp4> <endcard.mp4>
      Appends the end card to a rendered video in place (re-encodes to the video's size/fps).

The layouts keep two areas empty for YouTube Studio's end screen elements (shown during the last 5-20 s):
a round channel/subscribe spot and a 16:9 "next video" tile. The animation never stops (idle motion), so
the render QA does not flag a freeze. No paid API, no model tokens.
"""
import argparse
import datetime as dt
import html
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FONTS = ROOT / "studio" / "thumb" / "fonts"
PROFILE = ROOT / "studio" / "assets" / "youtube-profile-sielain.png"
GSAP_CANDIDATES = [ROOT / "studio" / "endcard" / "gsap.min.js", *sorted(ROOT.glob("lectures/*/assets/vendor/gsap.min.js"))]
DURATION = 10.0
VOICE_AT = 0.8          # 엔딩 나레이션 시작 (제목 글자가 들어온 뒤)
VOICE_TAIL = 0.5        # 끝나고 남길 여백
# YouTube Studio end screen elements at 1080p (measured in the Studio editor preview, 2026-12-07;
# a third-party guide lists 294 px and 615x345). Elements cannot be resized to arbitrary sizes,
# so the reserved spots use these sizes and stay inside the editor's guide frame (x 40-1878, y 138-942).
SUB_D = 296
TILE_W, TILE_H = 616, 346
IDS = ("a", "b", "c")

DESIGNS = {
    "a": {"name": "블랙 정보형", "note": "심플 블랙 카드와 같은 검정 바탕·초록 띠. 왼쪽 문구와 버튼, 아래 채널 원, 오른쪽 다음 영상 칸."},
    "b": {"name": "그린 정보형", "note": "심플 그린 카드와 같은 밝은 회청색 바탕·청록 띠. 가운데 정렬, 아래에 채널 원과 다음 영상 칸."},
    "c": {"name": "웜 키네틱", "note": "따뜻한 바탕에 '좋아요·구독·알림' 세 줄이 차례로 체크되는 큰 글자형. 다른 스타일 강의에도 무난."},
}

ICON = {
    "like": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 10h4v12H2zM8 22h9.2a2 2 0 0 0 2-1.6l1.6-8A2 2 0 0 0 18.8 10H13.6l.8-4.1a2.1 2.1 0 0 0-4-1.1L8 10z"/></svg>',
    "bell": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22.5a2.6 2.6 0 0 0 2.6-2.6H9.4a2.6 2.6 0 0 0 2.6 2.6zm7.2-6.2V11a7.2 7.2 0 0 0-5.6-7V3a1.6 1.6 0 0 0-3.2 0v1A7.2 7.2 0 0 0 4.8 11v5.3L2.6 18.5v1h18.8v-1z"/></svg>',
    "check": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.2 16.6 4.6 12l-1.8 1.8 6.4 6.4L21.2 8.2l-1.8-1.8z"/></svg>',
    "cursor": '<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M3 2l17 11-7.6 1.6 4.4 8.4-3.4 1.8-4.4-8.6L3 21z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg>',
}

BASE_CSS = """
@font-face { font-family: Pretendard; src: url("assets/fonts/Pretendard-Regular.woff2") format("woff2"); font-weight: 400 600; }
@font-face { font-family: Pretendard; src: url("assets/fonts/Pretendard-Bold.woff2") format("woff2"); font-weight: 700 800; }
@font-face { font-family: Pretendard; src: url("assets/fonts/Pretendard-Black.woff2") format("woff2"); font-weight: 900; }
* { box-sizing: border-box; }
html, body { margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: var(--bg); }
#root { position: absolute; inset: 0; overflow: hidden; background: var(--bg); color: var(--ink);
  font-family: Pretendard, 'Apple SD Gothic Neo', sans-serif; }
#root p, #root h1 { margin: 0; }
.band { position: absolute; left: 0; top: 0; width: 32px; height: 1080px; background: var(--main); }
.kicker { position: absolute; font-size: 34px; font-weight: 700; color: var(--sub); }
.head { position: absolute; font-weight: 900; letter-spacing: -.035em; line-height: 1.14; }
.head span { display: block; }
.head .two { color: var(--main); }
.lecture { position: absolute; font-size: 32px; font-weight: 600; color: var(--sub); white-space: nowrap;
  overflow: hidden; text-overflow: ellipsis; }
.pills { position: absolute; display: flex; gap: 20px; }
.pill { position: relative; height: 88px; padding: 0 36px; border-radius: 44px; display: flex; align-items: center; gap: 14px;
  background: var(--pill); border: 2px solid var(--edge); color: var(--ink); font-size: 36px; font-weight: 800; }
.pill svg { width: 40px; height: 40px; fill: currentColor; }
.pill .on { position: absolute; left: 36px; opacity: 0; display: flex; align-items: center; gap: 14px; }
.pill.sub { background: var(--main); border-color: var(--main); color: var(--on-main); min-width: 236px; }
.pill.bell { padding: 0 26px; }
.channel { position: absolute; display: flex; align-items: center; gap: 36px; }
.avatar { width: var(--sub-d); height: var(--sub-d); border-radius: 50%; position: relative; flex: none; }
.avatar img { width: 100%; height: 100%; border-radius: 50%; display: block; }
.avatar::after { content: ""; position: absolute; inset: -10px; border-radius: 50%; border: 4px solid var(--main); opacity: var(--ring, .6); }
.channel b { display: block; font-size: 46px; font-weight: 900; letter-spacing: -.02em; }
.channel span { display: block; font-size: 30px; font-weight: 600; color: var(--sub); margin-top: 6px; }
.slot-label { position: absolute; font-size: 32px; font-weight: 800; color: var(--sub); }
.slot { position: absolute; width: var(--tile-w); height: var(--tile-h); }   /* empty: YouTube's video tile goes here */
.cursor { position: absolute; left: 0; top: 0; width: 56px; height: 66px; z-index: 9; opacity: 0; }
.cursor svg { width: 100%; height: 100%; }
.base { position: absolute; left: 60px; right: 60px; top: 960px; height: 6px; border-radius: 3px; background: var(--axis); }
"""

THEMES = {
    "a": ":root{--bg:#07090B;--main:#3EE07C;--hi:#FF8C42;--ink:#FFFFFF;--sub:#A7B1BB;--panel:#161F24;--pill:#161F24;--edge:#2A363E;--axis:#56646F;--on-main:#07090B;}",
    "b": ":root{--bg:#F3F6F8;--main:#0E7C7B;--hi:#CA5524;--ink:#14213D;--sub:#4A5568;--panel:#FFFFFF;--pill:#FFFFFF;--edge:#CEDAE1;--axis:#94A3B8;--on-main:#FFFFFF;}",
    "c": ":root{--bg:#FFF6EC;--main:#E8590C;--hi:#E8590C;--ink:#1F2430;--sub:#5B6170;--panel:#FFFFFF;--pill:#FFFFFF;--edge:#F1D9C4;--axis:#E9CDB4;--on-main:#FFFFFF;}",
}


def esc(value: str) -> str:
    return html.escape(str(value or ""), quote=True)


def pills() -> str:
    return (f'<div class="pill like" data-click="like">{ICON["like"]}<span>좋아요</span></div>'
            f'<div class="pill sub" data-click="sub"><span class="off">구독</span>'
            f'<span class="on">{ICON["check"]}구독중</span></div>'
            f'<div class="pill bell" data-click="bell">{ICON["bell"]}</div>')


def channel(t: dict) -> str:
    return (f'<div class="avatar"><img src="assets/profile.png" alt=""></div>'
            f'<div><b>{esc(t["channel"])}</b><span>{esc(t["handle"])}</span></div>')


def body(design: str, t: dict) -> str:
    lecture = f'이번 강의 · {esc(t["title"])}' if t["title"] else ""
    slot = ""   # no border or panel: any drift of YouTube's tile would show against a drawn box
    if design == "a":
        return f"""<div class="band"></div>
  <p class="kicker" style="left:120px;top:120px">시청해 주셔서 감사합니다</p>
  <h1 class="head" style="left:116px;top:176px;font-size:84px;max-width:880px"><span class="one">{esc(t["line1"])}</span><span class="two">{esc(t["line2"])}</span></h1>
  <p class="lecture" style="left:120px;top:432px;max-width:840px">{lecture}</p>
  <div class="pills" style="left:120px;top:504px">{pills()}</div>
  <div class="channel" style="left:132px;top:640px">{channel(t)}</div>
  <p class="slot-label" style="left:1220px;top:248px">다음 영상</p>
  <div class="slot" style="left:1220px;top:300px">{slot}</div>
  <div class="base"></div>"""
    if design == "b":
        return f"""<div class="band"></div>
  <p class="kicker" style="left:0;right:0;top:96px;text-align:center">시청해 주셔서 감사합니다</p>
  <h1 class="head" style="left:0;right:0;top:150px;text-align:center;font-size:96px"><span class="one">{esc(t["line1"])}</span><span class="two">{esc(t["line2"])}</span></h1>
  <div class="pills" style="left:0;right:0;top:400px;justify-content:center">{pills()}</div>
  <div class="channel" style="left:200px;top:600px">{channel(t)}</div>
  <p class="slot-label" style="left:1060px;top:528px">다음 영상</p>
  <div class="slot" style="left:1060px;top:580px"></div>
  <p class="lecture" style="left:0;right:0;top:976px;text-align:center">{lecture}</p>"""
    words = [("like", "좋아요"), ("sub", "구독"), ("bell", "알림 설정")]
    rows = "".join(
        f'<div class="word" data-word="{key}" style="top:{140 + i * 110}px"><i class="box">{ICON["check"]}</i>'
        f'<span>{label}</span>{"<em>" + ICON["bell"] + "</em>" if key == "bell" else ""}</div>'
        for i, (key, label) in enumerate(words))
    return f"""<div class="band"></div>
  <style>
  .word {{ position:absolute; left:120px; display:flex; align-items:center; gap:32px; font-size:96px; font-weight:900; letter-spacing:-.04em; }}
  .word .box {{ width:92px; height:92px; border-radius:20px; border:6px solid var(--ink); display:grid; place-items:center; }}
  .word .box svg {{ width:64px; height:64px; fill:var(--main); opacity:0; }}
  .word em {{ display:block; width:80px; height:80px; }} .word em svg {{ width:100%; height:100%; fill:var(--main); }}
  .word.done span {{ color: var(--main); }}
  </style>
  {rows}
  <p class="kicker" style="left:124px;top:96px;font-size:30px">{esc(t["line1"])} · {esc(t["line2"])}</p>
  <div class="channel" style="left:132px;top:500px">{channel(t)}</div>   <!-- 원 아래 끝 y 796: YouTube 재생 컨트롤·그라데이션(아래 약 25%)에 안 가리게 -->
  <p class="lecture" style="left:1220px;top:228px;max-width:616px">{lecture}</p>
  <p class="slot-label" style="left:1220px;top:278px">다음 영상</p>
  <div class="slot" style="left:1220px;top:330px">{slot}</div>
  <div class="base"></div>"""


SCRIPT = """
(() => {
  const D = __DURATION__, root = document.getElementById('root');
  const tl = gsap.timeline({paused: true});
  const q = s => root.querySelectorAll(s), one = s => root.querySelector(s);
  const center = el => { const r = el.getBoundingClientRect(), f = root.getBoundingClientRect();
    return [r.left - f.left + r.width * .55, r.top - f.top + r.height * .55]; };
  tl.from(q('.kicker, .head span, .lecture'), {opacity: 0, y: 28, duration: .5, stagger: .12, ease: 'power3.out'}, 0);
  tl.from(q('.pill'), {opacity: 0, scale: .85, duration: .45, stagger: .1, ease: 'back.out(2)'}, .6);
  tl.from(q('.channel, .slot, .slot-label'), {opacity: 0, y: 24, duration: .6, stagger: .12, ease: 'power3.out'}, 1.0);
  const words = q('.word');
  if (words.length) tl.from(words, {opacity: 0, x: -40, duration: .5, stagger: .15, ease: 'power3.out'}, .2);
  // action: like → subscribe → bell (cursor clicks, or check boxes for the kinetic layout)
  const steps = [['like', 2.0], ['sub', 3.0], ['bell', 4.0]];
  const cursor = one('.cursor');
  const pillsShown = one('.pill');
  if (pillsShown) {
    const start = center(one('[data-click="like"]'));
    tl.set(cursor, {x: start[0] + 260, y: start[1] + 220}, 0);
    tl.to(cursor, {opacity: 1, duration: .3}, 1.3);
  }
  steps.forEach(([key, at]) => {
    const pill = one(`[data-click="${key}"]`), word = one(`[data-word="${key}"]`);
    if (pill) {
      const [x, y] = center(pill);
      tl.to(cursor, {x, y, duration: .55, ease: 'power2.inOut'}, at - .6);
      tl.to(cursor, {scale: .82, duration: .08, yoyo: true, repeat: 1}, at);
      tl.to(pill, {scale: .93, duration: .08, yoyo: true, repeat: 1}, at);
      if (key === 'like') tl.to(pill, {backgroundColor: 'var(--hi)', borderColor: 'var(--hi)', color: '#fff', duration: .2}, at + .05)
        .fromTo(pill.querySelector('svg'), {rotation: -25, scale: 1.4}, {rotation: 0, scale: 1, duration: .5, ease: 'back.out(3)'}, at + .05);
      if (key === 'sub') tl.to(pill, {backgroundColor: 'var(--pill)', borderColor: 'var(--edge)', color: 'var(--ink)', duration: .2}, at + .05)
        .to(pill.querySelector('.off'), {opacity: 0, duration: .15}, at + .05).to(pill.querySelector('.on'), {opacity: 1, duration: .2}, at + .12);
      if (key === 'bell') tl.to(pill, {backgroundColor: 'var(--main)', borderColor: 'var(--main)', color: 'var(--on-main)', duration: .2}, at + .05);
    }
    if (word) {
      tl.fromTo(word.querySelector('.box svg'), {opacity: 0, scale: .3}, {opacity: 1, scale: 1, duration: .35, ease: 'back.out(3)'}, at);
      tl.to(word.querySelector('.box'), {borderColor: 'var(--main)', duration: .2}, at);
      tl.call(() => {}, [], at);
      tl.to(word.querySelector('span'), {color: 'var(--main)', duration: .25}, at);
    }
  });
  if (pillsShown) tl.to(cursor, {x: '+=320', y: '+=260', opacity: 0, duration: .6, ease: 'power2.in'}, 4.6);
  // idle motion until the end: bell rings, the avatar ring breathes, the buttons pulse
  const bell = one('[data-click="bell"] svg') || one('[data-word="bell"] em');
  for (let t = 4.05; t < D - .5; t += 1.6)
    tl.fromTo(bell, {rotation: 0}, {keyframes: [{rotation: 16}, {rotation: -14}, {rotation: 9}, {rotation: 0}], duration: .7, ease: 'none', transformOrigin: '50% 10%'}, t);
  q('.avatar').forEach(el => tl.fromTo(el, {'--ring': .25}, {'--ring': .85, duration: 1.2, repeat: Math.floor((D - 1.2) / 1.2), yoyo: true, ease: 'sine.inOut'}, 1.2));
  // buttons breathe after the clicks so the last seconds are never a still frame (render QA: freeze)
  q('.pill').forEach((pill, i) => tl.fromTo(pill, {scale: 1}, {scale: 1.07, duration: .8, repeat: Math.floor((D - 5.2) / .8), yoyo: true, ease: 'sine.inOut'}, 5 + i * .27));
  tl.set({}, {}, D);
  window.__timelines = window.__timelines || {};
  window.__timelines.main = tl;
})();
"""


def page(design: str, t: dict) -> str:
    return f"""<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><title>엔딩 {design.upper()} · {esc(DESIGNS[design]["name"])}</title>
<style>{THEMES[design]}:root{{--sub-d:{SUB_D}px;--tile-w:{TILE_W}px;--tile-h:{TILE_H}px;}}{BASE_CSS}</style>
<script src="assets/gsap.min.js"></script></head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{DURATION}" data-width="1920" data-height="1080" data-fps="30">
  {body(design, t)}
  <div class="cursor">{ICON["cursor"]}</div>
</div>
<script>{SCRIPT.replace("__DURATION__", str(DURATION))}</script>
</body></html>
"""


def gsap_file() -> Path:
    for path in GSAP_CANDIDATES:
        if path.is_file():
            return path
    sys.exit("gsap.min.js 를 찾지 못했습니다 (studio/endcard/gsap.min.js)")


def sh(cmd: list[str], cwd: Path | None = None) -> None:
    print("$ " + " ".join(str(c) for c in cmd), flush=True)
    if subprocess.run(cmd, cwd=cwd).returncode:
        sys.exit(f"실패: {cmd[0]} {cmd[1] if len(cmd) > 1 else ''}")


def probe(path: Path) -> dict:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate,sample_rate,channels",
                          "-of", "json", str(path)], capture_output=True, text=True).stdout
    info = {"width": 1920, "height": 1080, "fps": "30", "rate": 48000, "channels": 2, "audio": False}
    for s in json.loads(out or "{}").get("streams", []):
        if s.get("codec_type") == "video":
            info.update(width=s["width"], height=s["height"], fps=s.get("r_frame_rate", "30/1"))
        elif s.get("codec_type") == "audio":
            info.update(rate=int(s.get("sample_rate", 48000)), channels=int(s.get("channels", 2)), audio=True)
    return info


def voice_seconds(wav: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(wav)],
                         capture_output=True, text=True).stdout.strip()
    return float(out or 0)


def build(work: Path, design: str, t: dict) -> None:
    """Write the HyperFrames project of one design (fonts, gsap, profile picture, page)."""
    if work.exists():
        shutil.rmtree(work)
    (work / "assets" / "fonts").mkdir(parents=True)
    for font in FONTS.glob("Pretendard-*.woff2"):
        shutil.copy2(font, work / "assets" / "fonts" / font.name)
    shutil.copy2(gsap_file(), work / "assets" / "gsap.min.js")
    shutil.copy2(PROFILE, work / "assets" / "profile.png")
    (work / "meta.json").write_text(json.dumps({"id": f"endcard-{design}", "name": DESIGNS[design]["name"]}, ensure_ascii=False), encoding="utf-8")
    (work / "index.html").write_text(page(design, t), encoding="utf-8")


def make_one(lecture: Path, design: str, t: dict, voice: Path | None = None) -> dict:
    base = lecture / "endcard"
    work = base / design
    build(work, design, t)
    npx = shutil.which("npx") or "npx"
    shots = work / "shots"
    sh([npx, "--yes", "hyperframes", "snapshot", str(work), "--at", "4.4,9.0", "--no-end", "-o", str(shots)])
    stills = sorted(shots.glob("frame-*.png"))
    if len(stills) < 2:
        sys.exit("시안 정지 화면을 만들지 못했습니다")
    shutil.copy2(stills[0], base / f"{design}-action.png")
    shutil.copy2(stills[1], base / f"{design}.png")
    silent = work / "video.mp4"
    sh([npx, "--yes", "hyperframes", "render", "-o", str(silent)], cwd=work)
    out = base / f"{design}.mp4"
    if voice:   # 엔딩 나레이션: VOICE_AT 초부터, 클립 길이까지 무음으로 채움
        ms = int(VOICE_AT * 1000)
        sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(silent), "-i", str(voice), "-filter_complex",
            f"[1:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay={ms}|{ms},apad,atrim=0:{DURATION}[a]",
            "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-t", str(DURATION), str(out)])
    else:
        sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(silent), "-f", "lavfi", "-i",
            "anullsrc=channel_layout=stereo:sample_rate=48000", "-map", "0:v", "-map", "1:a", "-shortest",
            "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", str(out)])
    shutil.rmtree(shots, ignore_errors=True)
    silent.unlink(missing_ok=True)
    return {"id": design, "name": DESIGNS[design]["name"], "note": DESIGNS[design]["note"],
            "png": f"endcard/{design}.png", "action_png": f"endcard/{design}-action.png", "mp4": f"endcard/{design}.mp4"}


def cmd_make(a) -> None:
    lecture = Path(a.lecture).resolve()
    t = {"title": a.title, "channel": a.channel, "handle": a.handle, "line1": a.line1, "line2": a.line2}
    ids = [i for i in a.ids.split(",") if i in DESIGNS] or [IDS[0]]
    voice = Path(a.voice).resolve() if a.voice else None
    voice_info = None
    if voice:
        if not voice.is_file():
            sys.exit(f"엔딩 나레이션 파일이 없습니다: {voice}")
        secs, room = voice_seconds(voice), DURATION - VOICE_AT - VOICE_TAIL
        if secs > room:
            sys.exit(f"엔딩 나레이션이 {secs:.1f}초로 엔딩({DURATION:.0f}초)에 들어가지 않습니다 — {room:.1f}초 이하가 되게 문장을 줄이세요")
        voice_info = {"text": a.voice_text, "label": a.voice_label, "seconds": round(secs, 2), "at": VOICE_AT}
        print(f"엔딩 나레이션 {secs:.1f}초 · {a.voice_label} — {VOICE_AT}초부터", flush=True)
    meta_path = lecture / "endcard" / "meta.json"
    meta = json.loads(meta_path.read_text(encoding="utf-8")) if meta_path.is_file() else {}
    drafts = {}
    for design in ids:
        print(f"엔딩 {design.upper()} · {DESIGNS[design]['name']}", flush=True)
        drafts[design] = make_one(lecture, design, t, voice)
    for old in IDS:   # 다른 디자인의 예전 시안은 지금 입력과 다르므로 지운다 (강의당 엔딩 하나)
        if old not in drafts:
            shutil.rmtree(meta_path.parent / old, ignore_errors=True)
            for f in (f"{old}.mp4", f"{old}.png", f"{old}-action.png"):
                (meta_path.parent / f).unlink(missing_ok=True)
    meta.update(voice=voice_info, inputs=t, made_at=dt.datetime.now().isoformat(timespec="seconds"), duration=DURATION,
                drafts=[drafts[i] for i in IDS if i in drafts])
    meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"엔딩 {', '.join(i.upper() for i in ids)} 완료 → {meta_path.parent}", flush=True)


SAMPLES = ROOT / "studio" / "assets" / "endcard"


def cmd_samples(a) -> None:
    """Final pose of each design with placeholder text — Studio's design picker (no render, a few seconds each)."""
    import tempfile
    t = {"title": "강의 제목이 여기에 들어갑니다", "channel": "시엘아인", "handle": "@sielain",
         "line1": "도움이 되셨다면", "line2": "구독과 좋아요 부탁드려요"}
    SAMPLES.mkdir(parents=True, exist_ok=True)
    npx = shutil.which("npx") or "npx"
    with tempfile.TemporaryDirectory() as tmp:
        for design in IDS:
            work = Path(tmp) / design
            build(work, design, t)
            sh([npx, "--yes", "hyperframes", "snapshot", str(work), "--at", "9.0", "--no-end", "-o", str(work / "shots")])
            still = sorted((work / "shots").glob("frame-*.png"))
            if not still:
                sys.exit(f"{design} 견본을 만들지 못했습니다")
            sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(still[0]), "-vf", "scale=960:-1",
                str(SAMPLES / f"{design}.png")])
            print(f"견본 {design.upper()} → {SAMPLES / (design + '.png')}", flush=True)


def append(video: Path, card: Path) -> None:
    """Append `card` to `video` in place, matching the video's frame size, rate and audio layout."""
    v = probe(video)
    if not v["audio"]:
        sys.exit("엔딩을 붙일 영상에 오디오 트랙이 없습니다")
    layout = "mono" if v["channels"] == 1 else "stereo"
    fmt = f"aformat=sample_rates={v['rate']}:channel_layouts={layout}"
    norm = f"scale={v['width']}:{v['height']},fps={v['fps']},format=yuv420p,setsar=1"
    tmp = video.with_suffix(".endcard.mp4")
    sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(video), "-i", str(card), "-filter_complex",
        f"[0:v]{norm}[v0];[1:v]{norm}[v1];[0:a]{fmt}[a0];[1:a]{fmt}[a1];[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]",
        "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(tmp)])
    tmp.replace(video)
    print(f"엔딩 화면을 붙였습니다: {card.name}", flush=True)


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    m = sub.add_parser("make")
    m.add_argument("lecture")
    m.add_argument("--ids", default="a", help="designs to make, comma separated (Studio sends one)")
    m.add_argument("--title", default="")
    m.add_argument("--channel", default="시엘아인")
    m.add_argument("--handle", default="@sielain")
    m.add_argument("--line1", default="도움이 되셨다면")
    m.add_argument("--line2", default="구독과 좋아요 부탁드려요")
    m.add_argument("--voice", help="ending narration wav (Studio makes it with the lecture's narration voice)")
    m.add_argument("--voice-text", default="")
    m.add_argument("--voice-label", default="")
    m.set_defaults(func=cmd_make)
    sub.add_parser("samples").set_defaults(func=cmd_samples)
    ap = sub.add_parser("append")
    ap.add_argument("video")
    ap.add_argument("card")
    ap.set_defaults(func=lambda a: append(Path(a.video), Path(a.card)))
    a = p.parse_args()
    a.func(a)


if __name__ == "__main__":
    main()
