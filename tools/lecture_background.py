"""Generate a repeatable local texture and attach it to a lecture's back plane."""
import base64
from pathlib import Path
import random
import re
import tempfile

PALETTES = {
    "paper": ("#f1ece2", "#b8aa99"),
    "ivory": ("#fff8db", "#dbb997"),
    "blue": ("#e2eff1", "#829bab"),
    "charcoal": ("#535964", "#22252c"),
}
MARKER = '<style id="studio-lecture-background">'
BLOCK = re.compile(re.escape(MARKER) + r".*?</style>\n?", re.S)


def settings(body):
    preset, seed, strength = (body.get(k) for k in ("preset", "seed", "strength"))
    if (not isinstance(preset, str) or preset not in PALETTES or type(seed) is not int or not 0 <= seed < 2**31
            or type(strength) is not int or not 0 <= strength <= 100):
        raise ValueError("배경 색상, 질감 또는 강도를 확인하세요")
    return {"preset": preset, "seed": seed, "strength": strength}


def texture(config):
    light, dark = PALETTES[config["preset"]]
    rng = random.Random(config["seed"])
    fibers = "".join(f'<path d="M{rng.randrange(96)} {rng.randrange(96)}l{rng.randrange(1,5)} -1"/>'
                     for _ in range(120))
    x = rng.randrange(15, 86)
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" preserveAspectRatio="none">
<defs><radialGradient id="g" cx="{x}%" cy="28%" r="95%"><stop stop-color="{light}"/>
<stop offset="1" stop-color="{dark}"/></radialGradient><pattern id="p" patternUnits="userSpaceOnUse" width="96" height="96">
<g stroke="#433c35" opacity=".14" stroke-width=".8">{fibers}</g></pattern></defs>
<rect width="1920" height="1080" fill="url(#g)"/><rect width="1920" height="1080" fill="url(#p)"/></svg>'''
    return "data:image/svg+xml;base64," + base64.b64encode(svg.encode()).decode()


def apply(project: Path, config):
    path = project / "index.html"
    if not path.exists():
        return  # The scene builder attaches it when it creates the root.
    old = path.read_text(encoding="utf-8")
    new = BLOCK.sub("", old)
    if config:
        settings(config)
        root = "body > [data-composition-id]:not([data-composition-src])"
        style = f"""{MARKER}
{root}:not(:has(#bg)) {{ isolation:isolate }}
{root}:not(:has(#bg))::before, {root} #bg::after {{
 content:"";position:absolute;inset:0;pointer-events:none;background:url("{texture(config)}") center/cover;
 opacity:{config['strength']/100:.2f};
}}
{root}:not(:has(#bg))::before {{ z-index:-1 }}
{root} #bg::after {{ z-index:1 }}
</style>
"""
        end = re.search(r"</head\s*>", new, re.I)
        if not end:
            raise ValueError("강의 index.html의 head를 찾을 수 없습니다")
        new = new[:end.start()] + style + new[end.start():]
    replace_if_changed(path, old, new)
    # Some transitions need an opaque scene root to mask the outgoing scene.
    # Overlay only flat root colors, preserving authored images and gradients.
    for scene in (project / "compositions").glob("*.html"):
        old = scene.read_text(encoding="utf-8")
        new = re.sub(r"/\* studio-background:start \*/.*?/\* studio-background:end \*/", "", old, flags=re.S)
        rule = re.search(r"(?<![\w-])#root\s*\{([^{}]*)\}", new)
        if config and rule and re.search(
                r"(?:^|;)\s*background(?:-color)?\s*:\s*(?:#[a-f\d]{3,8}|var\(--[\w-]+\))\s*(?:;|$)",
                rule[1], re.I):
            extra = f"""/* studio-background:start */
#root {{ isolation:isolate }}
#root::before {{ content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;
 background:url("{texture(config)}") center/cover;opacity:{config['strength']/100:.2f} }}
/* studio-background:end */"""
            new = new[:rule.end()] + extra + new[rule.end():]
        replace_if_changed(scene, old, new)


def replace_if_changed(path, old, new):
    if new != old:
        with tempfile.NamedTemporaryFile(dir=path.parent, mode="w", encoding="utf-8", delete=False) as f:
            f.write(new)
        tmp = Path(f.name)
        try:
            tmp.chmod(path.stat().st_mode)
            tmp.replace(path)
        finally:
            tmp.unlink(missing_ok=True)
