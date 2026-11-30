"""Measure a YouTube video with the same frame analysis used for uploads."""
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
                        "-f", "bestvideo[height<=720]/best[height<=720]",
                        "-o", str(Path(tmp) / "video.%(ext)s"), "--", video_url(url)], check=True)
        files = list(Path(tmp).glob("video.*"))
        if len(files) != 1 or files[0].stat().st_size > 200 << 20:
            raise ValueError("200MB 이하의 공개 영상 파일이 필요합니다.")
        measure(files[0], interval or None, Path(output))


if __name__ == "__main__":
    download_and_measure(*sys.argv[1:])
