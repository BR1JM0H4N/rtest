// public/script.srt -> src/subtitles.ts (merges cues that are almost back-to-back)
const fs = require("fs");
const raw = fs.readFileSync("public/script.srt", "utf8").replace(/\r/g, "");
const toSec = (t) => {
  const [h, m, rest] = t.trim().split(":");
  const [s, ms] = rest.split(",");
  return +h * 3600 + +m * 60 + +s + +ms / 1000;
};
const parsed = raw.trim().split(/\n\s*\n/).map((block) => {
  const lines = block.split("\n");
  const [a, b] = lines[1].split("-->");
  return { start: toSec(a), end: toSec(b), text: lines.slice(2).join(" ").trim() };
});
const cues = [];
for (const c of parsed) {
  const last = cues[cues.length - 1];
  if (last && c.start - last.end < 0.15) {
    last.end = c.end;
    last.text += " " + c.text;
  } else cues.push({ ...c });
}
fs.writeFileSync(
  "src/subtitles.ts",
  "export type Cue = { start: number; end: number; text: string };\nexport const cues: Cue[] = " +
    JSON.stringify(cues, null, 2) + ";\n"
);
console.log("Wrote", cues.length, "cues");
