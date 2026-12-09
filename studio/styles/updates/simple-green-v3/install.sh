#!/bin/sh
# 심플 그린 화면 연출 rev.3.1 으로 교체 (2026-12-05). my-video 폴더에서: sh studio/styles/updates/simple-green-v3/install.sh
# rev.1 화면(왼쪽 큰 수치·두 줄 제목·태그) + 하단 자막 기본 끔 + 글자 잘림 방지. 지금 규칙·견본은 video-skills/simple-green/before-v3/ 에 남긴다.
set -e
cd "$(dirname "$0")/../../../.."
U=studio/styles/updates/simple-green-v3
K=video-skills/simple-green
[ -d "$K" ] || { echo "스킬 폴더가 없습니다: $K (심플 그린 카드가 이 PC에 있어야 합니다)"; exit 1; }
mkdir -p "$K/before-v3"
if [ ! -f "$K/before-v3/SKILL.md" ]; then
  [ -f "$K/SKILL.md" ] && cp "$K/SKILL.md" "$K/before-v3/SKILL.md"
  for f in scene-A.png scene-B.png scene-A.html scene-B.html; do [ -f "$K/reference/$f" ] && cp "$K/reference/$f" "$K/before-v3/$f"; done
  echo "이전 규칙·견본 백업: $K/before-v3/"
fi
cp "$U/SKILL.md" "$K/SKILL.md"
cp "$U/simple-green.json" studio/styles/simple-green.json
mkdir -p "$K/reference"
cp "$U/reference/scene-A.png" "$U/reference/scene-B.png" "$K/reference/"
rm -f "$K/reference/scene-A.html" "$K/reference/scene-B.html"   # rev.2 견본 HTML(그림 한 판)과 섞이지 않게
echo "교체 완료: 카드 '심플 그린 화면 연출 (rev.3.1)'. Studio 를 다시 시작하세요. 이 카드를 쓰는 강의는 5단계 장면 제작부터 다시 진행합니다."
