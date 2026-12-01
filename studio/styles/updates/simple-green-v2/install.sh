#!/bin/sh
# 심플 그린 화면 연출 v.2 로 교체 (2026-12-01). my-video 폴더에서: sh studio/styles/updates/simple-green-v2/install.sh
# 지금 카드·규칙·장면 견본은 video-skills/simple-green/v1-backup/ 에 남긴다(되돌리기: 그 파일을 원래 자리로 복사).
set -e
cd "$(dirname "$0")/../../../.."
U=studio/styles/updates/simple-green-v2
K=video-skills/simple-green
[ -f "$K/SKILL.md" ] || { echo "스킬 폴더가 없습니다: $K (먼저 v.1 카드가 이 PC에 있어야 합니다)"; exit 1; }
mkdir -p "$K/v1-backup"
[ -f "$K/v1-backup/SKILL.md" ] || {
  cp "$K/SKILL.md" "$K/v1-backup/SKILL.md"
  [ -f studio/styles/simple-green.json ] && cp studio/styles/simple-green.json "$K/v1-backup/simple-green.json"
  for f in scene-A.png scene-B.png scene-A.html scene-B.html; do [ -f "$K/reference/$f" ] && cp "$K/reference/$f" "$K/v1-backup/$f"; done
  echo "v.1 백업: $K/v1-backup/"
}
cp "$U/SKILL.md" "$K/SKILL.md"
cp "$U/simple-green.json" studio/styles/simple-green.json
mkdir -p "$K/reference"
cp "$U"/reference/scene-A.png "$U"/reference/scene-B.png "$U"/reference/scene-A.html "$U"/reference/scene-B.html "$K/reference/"
echo "교체 완료: 카드 '심플 그린 화면 연출 (v.2)'. Studio 를 다시 시작하세요. 이 카드를 쓰는 강의는 5단계부터 다시 승인합니다."
