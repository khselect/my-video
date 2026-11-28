// 전사 결과 훑어보기: node tools/peek.mjs s24 s25
import fs from "node:fs";
import path from "node:path";
const here = path.dirname(new URL(import.meta.url).pathname);
for (const s of process.argv.slice(2)) {
  const w = JSON.parse(fs.readFileSync(path.join(here, "..", "transcripts", s, "transcript.json"), "utf8"));
  console.log(s, w.map((x) => `${x.text}@${x.start}`).join(" "));
}
