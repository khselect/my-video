"""Measure a YouTube video with the same frame analysis used for uploads."""
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.parse import parse_qs, urlsplit


def video_url(value):
    url = urlsplit(value.strip())
    host = url.hostname
    parts = url.path.strip("/").split("/")
    video = ""
    if url.scheme in ("https", "http"):
        if host == "youtu.be" and len(parts) == 1:
            video = parts[0]
        elif host in ("youtube.com", "www.youtube.com", "m.youtube.com"):
            if parts == ["watch"]:
                video = parse_qs(url.query).get("v", [""])[0]
            elif len(parts) == 2 and parts[0] in ("shorts", "embed", "live"):
                video = parts[1]
    if not re.fullmatch(r"[\w-]{11}", video, re.ASCII):
        raise ValueError("YouTube 동영상 링크를 입력하세요.")
    return "https://www.youtube.com/watch?v=" + video


def download_and_measure(url, interval, output):
    from ref_measure import measure

    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run([sys.executable, "-m", "yt_dlp", "--ignore-config", "--js-runtimes", "node", "--no-playlist",
                        "--match-filter", "!is_live", "--max-filesize", "200M",
                        "-f", "bestvideo[height<=720]/best[height<=720]", "--write-info-json",
                        "-o", str(Path(tmp) / "video.%(ext)s"), "--", video_url(url)], check=True)
        files = [f for f in Path(tmp).glob("video.*") if not f.name.endswith(".json")]
        if len(files) != 1 or files[0].stat().st_size > 200 << 20:
            raise ValueError("200MB 이하의 공개 영상 파일이 필요합니다.")
        measure(files[0], interval or None, Path(output))
        write_meta(Path(tmp) / "video.info.json", Path(output) / "meta.json")


def write_meta(info_path, out):
    """Title·channel·description·chapters for the analysis step, so neither Claude nor Codex needs web access."""
    try:
        info = json.loads(info_path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return
    keep = {"title": info.get("title", ""), "channel": info.get("channel") or info.get("uploader", ""),
            "duration": info.get("duration"), "upload_date": info.get("upload_date", ""),
            "description": (info.get("description") or "")[:2000],
            "chapters": [{"t": c.get("start_time"), "title": c.get("title")} for c in info.get("chapters") or []][:40],
            "tags": (info.get("tags") or [])[:20], "url": info.get("webpage_url", "")}
    out.write_text(json.dumps(keep, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    download_and_measure(*sys.argv[1:])
