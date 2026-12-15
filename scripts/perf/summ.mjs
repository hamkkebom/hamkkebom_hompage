// node summ.mjs trace.json → one line: main busy, gpu busy, style-mutation count, per-phase ms
import fs from "node:fs";
const raw = JSON.parse(fs.readFileSync(process.argv[2], "utf8")); const ev = Array.isArray(raw) ? raw : raw.traceEvents;
const tname = new Map(), pname = new Map();
for (const e of ev) { if (e.ph === "M" && e.name === "thread_name") tname.set(`${e.pid}:${e.tid}`, e.args.name); if (e.ph === "M" && e.name === "process_name") pname.set(e.pid, e.args.name); }
const mk = ev.filter((e) => typeof e.name === "string" && e.name.startsWith("slow|"));
const rpid = mk[0]?.pid ?? ev.find((e) => tname.get(`${e.pid}:${e.tid}`) === "CrRendererMain" && e.name === "FireAnimationFrame")?.pid;
const main = ev.filter((e) => e.ph === "X" && e.dur && e.pid === rpid && tname.get(`${e.pid}:${e.tid}`) === "CrRendererMain");
const gpu = ev.filter((e) => e.ph === "X" && e.dur && /GPU/i.test(pname.get(e.pid) || "") && /CrGpuMain/.test(tname.get(`${e.pid}:${e.tid}`) || ""));
const busy = (list) => { list = [...list].sort((a, b) => a.ts - b.ts); let tot = 0, end = -1; for (const e of list) { const s = Math.max(e.ts, end), en = e.ts + e.dur; if (en > s) { tot += en - s; end = en; } } return tot / 1000; };
const ph = (n) => main.filter((e) => e.name === n).reduce((s, e) => s + e.dur / 1000, 0);
const muts = ev.filter((e) => e.pid === rpid && e.name === "StyleRecalcInvalidationTracking" && (e.args?.data?.reason || "").startsWith("Inline CSS")).length;
console.log(JSON.stringify({ main: Math.round(busy(main)), gpu: Math.round(busy(gpu)), muts, style: Math.round(ph("UpdateLayoutTree")), paint: Math.round(ph("Paint")), layerize: Math.round(ph("Layerize")), commit: Math.round(ph("Commit")), raf: Math.round(ph("FireAnimationFrame")), scrollEv: Math.round(ph("EventDispatch")) }));
