#!/bin/sh
# 심플 블랙 대비 화면 연출 rev.2 설치 (2026-12-02).
# my-video 폴더에서: sh studio/styles/updates/simple-black-v2/install.sh
set -e
cd "$(dirname "$0")/../../../.."
U=studio/styles/updates/simple-black-v2
K=video-skills/simple-black-v2

mkdir -p "$K/reference"
cp "$U/SKILL.md" "$K/SKILL.md"
cp "$U/reference/scene-A.png" "$K/reference/scene-A.png"
cp "$U/simple-black-v2.json" studio/styles/simple-black-v2.json

echo "설치 완료: 카드 '심플 블랙 대비 화면 연출 (rev.2)'."
echo "기존 카드 '심플 블랙 대비 화면 연출'은 보존했습니다. Studio를 다시 시작하면 신규 카드가 보입니다."
echo "rev.2 기본값은 자막 없음이며, 자막 공간까지 화면 요소를 확장합니다."
