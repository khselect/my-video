#!/bin/sh
# 심플 블랙 대비 화면 연출 rev.3.1 설치 (2026-12-05). my-video 폴더에서: sh studio/styles/updates/simple-black-v3/install.sh
# 기존 '심플 블랙'·'심플 블랙 (rev.2)' 카드는 그대로 둔다. 그린 rev.3.1 구조 + 초록(구조·진행)/주황(핵심) 이원화 + 규칙과 맞는 견본 3장.
set -e
cd "$(dirname "$0")/../../../.."
U=studio/styles/updates/simple-black-v3
K=video-skills/simple-black-v3
mkdir -p "$K/reference" "$K/fonts"
cp "$U/SKILL.md" "$K/SKILL.md"
cp "$U/reference/scene-A.png" "$U/reference/scene-B.png" "$U/reference/scene-C.png" "$U/reference/subway-train.svg" "$U/reference/dot-track.js" "$K/reference/"
cp "$U/reference/scene-A.html" "$U/reference/scene-B.html" "$U/reference/scene-C.html" "$K/reference/"
cp studio/thumb/fonts/Pretendard-*.woff2 studio/thumb/fonts/README.md "$K/fonts/"
cp "$U/simple-black-v3.json" studio/styles/simple-black-v3.json
echo "설치 완료: 카드 '심플 블랙 대비 화면 연출 (rev.3.1)'. Studio 를 다시 시작하면 5단계 강의 동영상에 보입니다."
echo "기존 '심플 블랙'·rev.2 카드는 보존했습니다. 이미 rev.2 로 만든 강의는 5단계에서 rev.3 카드를 고르고 다시 제작합니다."
