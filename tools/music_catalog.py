"""Search licensed music with server-side credentials and keep a local render source."""
import json
import os
import re
import subprocess
import tempfile
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

ROOT = Path(__file__).resolve().parents[1]
OPEN = "https://api.openverse.org/v1"
FREE = "https://freesound.org/apiv2"
NAMES = {"OPENVERSE_CLIENT_ID", "OPENVERSE_CLIENT_SECRET", "FREESOUND_API_KEY", "FREESOUND_API_TOKEN"}


def credentials():
    result = {}
    paths = [ROOT / ".env", ROOT.parent / ".env", ROOT.parent / "OpenMontage" / ".env"]
    if os.getenv("STUDIO_MUSIC_ENV"):
        paths.insert(0, Path(os.environ["STUDIO_MUSIC_ENV"]).expanduser())
    for path in paths:
        if path.is_file():
            for line in path.read_text(encoding="utf-8-sig").splitlines():
                name, _, value = line.strip().removeprefix("export ").partition("=")
                if name.strip() in NAMES:
                    value = re.split(r"\s+#", value, maxsplit=1)[0].strip().strip("\"'")
                    if value:
                        result.setdefault(name.strip(), value)
    result.update({k: os.environ[k] for k in NAMES if os.getenv(k)})
    return result


def providers():
    keys = credentials()
    return {"openverse": bool(keys.get("OPENVERSE_CLIENT_ID") and keys.get("OPENVERSE_CLIENT_SECRET")),
            "freesound": bool(keys.get("FREESOUND_API_KEY") or keys.get("FREESOUND_API_TOKEN"))}


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def fetch(url, *, headers=None, data=None, limit=2 << 20):
    req = Request(url, data=data, headers={"User-Agent":"LectureStudio/1.0", **(headers or {})})
    try:
        with build_opener(NoRedirect()).open(req, timeout=20) as res:
            content = res.read(limit + 1)
    except HTTPError as exc:
        raise ValueError(f"음원 서비스 HTTP {exc.code} · 키 권한 또는 호출 한도를 확인하세요") from None
    except (URLError, TimeoutError):
        raise ValueError("음원 서비스에 연결할 수 없습니다") from None
    if len(content) > limit:
        raise ValueError("음원 서비스 응답이 너무 큽니다")
    return content


def query(provider, term=None, track=None, min_seconds=0):
    return search(provider, term, track, min_seconds)["tracks"]


def search(provider, term=None, track=None, min_seconds=0, page=1):
    """{"tracks": 이 쪽의 곡, "more": 다음 쪽이 있는지}. 길이·라이선스로 걸러 한 쪽이 12곡보다 적을 수 있다."""
    keys = credentials()
    if track and not re.fullmatch(r"[a-zA-Z0-9-]{1,64}", track):
        raise ValueError("잘못된 곡 번호입니다")
    if type(min_seconds) is not int or not 0 <= min_seconds <= 3600:
        raise ValueError("최소 음원 길이는 0~3600초 사이여야 합니다")
    if type(page) is not int or not 1 <= page <= 20:
        raise ValueError("검색 쪽 번호는 1~20 사이여야 합니다")
    if provider == "openverse":
        headers = {}
        ident, secret = keys.get("OPENVERSE_CLIENT_ID"), keys.get("OPENVERSE_CLIENT_SECRET")
        if ident or secret:
            if not (ident and secret):
                raise ValueError("Openverse Client ID와 Secret이 모두 필요합니다")
            form = urlencode(dict(client_id=ident, client_secret=secret, grant_type="client_credentials")).encode()
            token = json.loads(fetch(OPEN+"/auth_tokens/token/", data=form))["access_token"]
            headers = {"Authorization": "Bearer "+token}
        params = dict(q=term, source="freesound", license="cc0,by", page_size=12, page=page)
        url = OPEN+"/audio/"+(track+"/" if track else "?"+urlencode(params))
    elif provider == "freesound":
        token = keys.get("FREESOUND_API_KEY") or keys.get("FREESOUND_API_TOKEN")
        if not token:
            raise ValueError("FREESOUND_API_KEY가 설정되지 않았습니다")
        headers = {"Authorization":"Token "+token}
        fields = "id,name,username,url,license,previews,duration"
        params = dict(query=term, filter='tag:music (license:"Creative Commons 0" OR license:"Attribution")',
                      fields=fields, page_size=12, page=page)
        url = FREE+("/sounds/"+track+"/?fields="+fields if track else "/search/?"+urlencode(params))
    else:
        raise ValueError("지원하지 않는 음원 서비스입니다")
    payload = json.loads(fetch(url, headers=headers))
    rows = [payload] if track else payload.get("results", [])
    result = []
    for row in rows:
        license_url = row.get("license_url") or row.get("license","")
        if not re.fullmatch(r"https?://creativecommons.org/(?:publicdomain/zero|licenses/by)/[\d.]+/?", license_url):
            continue
        media = row.get("previews",{}).get("preview-hq-mp3") or row.get("url","")
        loc = urlsplit(media)
        if loc.scheme != "https" or loc.netloc not in {"cdn.freesound.org","freesound.org"} or not loc.path.endswith((".mp3",".ogg",".wav",".flac")):
            continue
        source = row.get("foreign_landing_url") or row["url"]
        if urlsplit(source).scheme not in {"http","https"}:
            continue
        duration = row.get("duration")
        if provider == "openverse" and duration is not None:
            duration = float(duration) / 1000   # Openverse 는 밀리초, Freesound 는 초
        if min_seconds:
            try:
                if duration is None or float(duration) < min_seconds:
                    continue
            except (TypeError, ValueError):
                continue
        result.append(dict(provider=provider,id=str(row["id"]),title=row.get("title") or row.get("name"),
                           creator=row.get("creator") or row.get("username"),page=source,license_url=license_url,
                           license="CC0" if "/zero/" in license_url else "CC BY",preview=media,
                           duration=float(duration) if duration is not None else None))
    more = bool(payload.get("next")) if provider == "freesound" else page < int(payload.get("page_count") or 0)
    return {"tracks": result, "more": not track and page < 20 and more}


def acquire(project, provider, track):
    rows = query(provider, track=track)
    if not rows:
        raise ValueError("사용 가능한 음원 또는 라이선스를 확인하지 못했습니다")
    item = rows[0]
    content = fetch(item["preview"], limit=40 << 20)
    folder = project / "assets" / "catalog-music"
    folder.mkdir(parents=True, exist_ok=True)
    name = provider+"-"+track+Path(urlsplit(item["preview"]).path).suffix
    with tempfile.TemporaryDirectory(dir=folder) as tmp:
        file = Path(tmp)/name
        file.write_bytes(content)
        proc = subprocess.run(["ffprobe","-v","error","-protocol_whitelist","file","-format_whitelist","mp3,ogg,wav,flac",
                               "-select_streams","a:0","-show_entries","stream=codec_type","-of","json",str(file)],
                              capture_output=True,text=True,timeout=20)
        if proc.returncode or not any(s.get("codec_type") == "audio" for s in json.loads(proc.stdout).get("streams", [])):
            raise ValueError("받은 음원을 재생할 수 없습니다")
        file.replace(folder/name)
    return {**item,"file":name}


def mix(video, project, item):
    from render_style import duration, sh
    name = item["file"]
    if Path(name).name != name:
        raise ValueError("잘못된 음원 파일명입니다")
    track = project / "assets" / "catalog-music" / name
    d = duration(video)
    has_audio = subprocess.check_output(["ffprobe","-v","error","-select_streams","a:0","-show_entries",
                                         "stream=index","-of","csv=p=0",str(video)]).strip()
    filt = f"[1:a]volume={item['level']/100},afade=t=in:d=1,afade=t=out:st={max(0,d-2)}:d=2"
    filt += "[bed];[0:a:0][bed]amix=inputs=2:normalize=0[out]" if has_audio else "[out]"
    with tempfile.TemporaryDirectory(dir=video.parent) as tmp:
        mixed = Path(tmp)/"mix.mp4"
        sh(["ffmpeg","-v","error","-i",str(video),"-stream_loop","-1","-i",str(track),"-filter_complex",filt,
            "-map","0:v:0","-map","[out]","-t",str(d),"-c:v","copy","-c:a","aac","-b:a","192k",str(mixed)])
        mixed.replace(video)
