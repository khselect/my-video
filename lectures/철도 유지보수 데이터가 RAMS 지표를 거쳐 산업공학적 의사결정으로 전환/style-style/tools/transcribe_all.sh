#!/bin/sh
# 장면별 나레이션 단어 시각 → transcripts/<id>/transcript.json
cd "$(dirname "$0")/.." || exit 1
for n in 02 03 04 05 06 07 08 09 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 35 36 37 38 39 40 41 42 43 44 45 46 47 48; do
  id="s$n"
  if [ -f "transcripts/$id/transcript.json" ]; then echo "$id skip"; continue; fi
  mkdir -p "transcripts/$id"
  npx hyperframes transcribe "../build/audio/$id.wav" --language ko -m small -d "transcripts/$id" > "transcripts/$id.log" 2>&1
  echo "$id $?"
done
