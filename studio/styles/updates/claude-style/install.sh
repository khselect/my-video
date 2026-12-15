#!/bin/sh
# 클로드 스타일 화면 연출 카드 설치 (rev.3.1 · 2026-12-14). my-video 폴더에서: sh studio/styles/updates/claude-style/install.sh
# 참고 영상 측정(source/measure.md) + 스크린샷 분석(source/style-memo.md)을 합친 카드. 기존 카드는 건드리지 않는다.
set -e
cd "$(dirname "$0")/../../../.."
U=studio/styles/updates/claude-style
K=video-skills/claude-style
mkdir -p "$K/reference" "$K/fonts" "$K/source"
cp "$U/SKILL.md" "$K/SKILL.md"
cp "$U/reference/"*.png "$U/reference/"*.html "$U/reference/claude.css" "$U/reference/iso.js" "$U/reference/kit.js" "$U/reference/kit.css" "$U/reference/KIT.md" "$K/reference/"
cp "$U/source/"*.md "$K/source/"
cp studio/thumb/fonts/Pretendard-*.woff2 studio/thumb/fonts/README.md "$K/fonts/"
mkdir -p "$K/reference/fonts" && cp studio/thumb/fonts/Pretendard-*.woff2 "$K/reference/fonts/"   # 견본 HTML 을 브라우저로 열 때
cp "$U/claude-style.json" studio/styles/claude-style.json
echo "설치 완료: 카드 '클로드 스타일 화면 연출'. Studio 를 다시 시작하면 5단계 강의 동영상에 보입니다."
