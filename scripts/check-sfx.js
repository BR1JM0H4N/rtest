// Verifies every sound used in src/sfx.json exists in public/<dir>/
const fs = require("fs");
const path = require("path");
const cfg = JSON.parse(fs.readFileSync("src/sfx.json", "utf8"));
const pub = "public";
if (!fs.existsSync(path.join(pub, cfg.dir))) {
  const found = fs.existsSync(pub) ? fs.readdirSync(pub).find((d) => d.toLowerCase() === cfg.dir.toLowerCase()) : null;
  if (found) console.error(`Your folder is "public/${found}" but src/sfx.json says "${cfg.dir}". Change "dir" in src/sfx.json (case matters on GitHub).`);
  else console.error(`Folder public/${cfg.dir} not found. Put your sound folder there.`);
  process.exit(1);
}
const files = [...new Set(cfg.items.map((i) => i.file))];
const missing = files.filter((f) => !fs.existsSync(path.join(pub, cfg.dir, f)));
if (missing.length) {
  console.error("Missing SFX files:\n" + missing.join("\n"));
  process.exit(1);
}
console.log("SFX OK:", files.length, "files");
