// node prof.mjs file.cpuprofile [baseUrl]  — self/total time by function, with minified-source context
import fs from "node:fs";
const p = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const base = process.argv[3] || "http://localhost:3010";
const byId = new Map(p.nodes.map((n) => [n.id, n]));
const parent = new Map(); for (const n of p.nodes) for (const c of n.children || []) parent.set(c, n.id);
const dt = new Map(); // id -> self us
for (let i = 0; i < p.samples.length; i++) dt.set(p.samples[i], (dt.get(p.samples[i]) || 0) + (p.timeDeltas[i + 1] ?? 0));
const key = (cf) => `${cf.functionName || "(anon)"} @${(cf.url || "").split("/").pop()}:${cf.lineNumber}:${cf.columnNumber}`;
const self = {}, total = {};
for (const [id, us] of dt) {
  const n = byId.get(id); const k = key(n.callFrame);
  self[k] = (self[k] || 0) + us;
  const seen = new Set();
  for (let cur = id; cur != null; cur = parent.get(cur)) { const kk = key(byId.get(cur).callFrame); if (seen.has(kk)) continue; seen.add(kk); total[kk] = (total[kk] || 0) + us; }
}
const all = [...dt.values()].reduce((a, b) => a + b, 0);
console.log("profile ms", (all / 1000).toFixed(0));
console.log("\n== self ==");
for (const [k, v] of Object.entries(self).sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log((v / 1000).toFixed(0).padStart(6), k);
console.log("\n== total (inclusive) ==");
for (const [k, v] of Object.entries(total).sort((a, b) => b[1] - a[1]).slice(0, 40)) console.log((v / 1000).toFixed(0).padStart(6), k);
// source context for top user-ish frames
const ctxN = +(process.argv[4] || 0);
if (ctxN) {
  const top = Object.entries(total).sort((a, b) => b[1] - a[1]).filter(([k]) => k.includes(".js:")).slice(0, ctxN);
  const cache = {};
  for (const [k] of top) {
    const m = /@(.+\.js):(\d+):(\d+)$/.exec(k); if (!m) continue;
    const url = `${base}/_next/static/chunks/${m[1]}`;
    cache[url] ||= await (await fetch(url)).text();
    const lines = cache[url].split("\n"); const line = lines[+m[2]] || ""; const col = +m[3];
    console.log(`\n-- ${k}\n   ${line.slice(Math.max(0, col - 60), col + 240)}`);
  }
}
