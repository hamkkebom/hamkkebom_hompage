// node whole.mjs trace.json — whole-run busy time by phase on the page's main thread + GPU, plus paint/style details
import fs from "node:fs";
const raw = JSON.parse(fs.readFileSync(process.argv[2], "utf8")); const ev = Array.isArray(raw) ? raw : raw.traceEvents;
const tname = new Map(), pname = new Map();
for (const e of ev) { if (e.ph === "M" && e.name === "thread_name") tname.set(`${e.pid}:${e.tid}`, e.args.name); if (e.ph === "M" && e.name === "process_name") pname.set(e.pid, e.args.name); }
const mark = ev.find((e) => typeof e.name === "string" && e.name.startsWith("slow|"));
const rpid = mark ? mark.pid : null;
const main = ev.filter((e) => e.ph === "X" && e.dur && e.pid === rpid && tname.get(`${e.pid}:${e.tid}`) === "CrRendererMain");
const gpu = ev.filter((e) => e.ph === "X" && e.dur && /GPU/i.test(pname.get(e.pid) || "") && /CrGpuMain/.test(tname.get(`${e.pid}:${e.tid}`) || ""));
const t0 = Math.min(...main.map((e) => e.ts)), t1 = Math.max(...main.map((e) => e.ts + e.dur));
const top = (list) => { list = [...list].sort((a, b) => a.ts - b.ts); let tot = 0, end = -1; for (const e of list) { if (e.ts >= end) { tot += e.dur; end = e.ts + e.dur; } else if (e.ts + e.dur > end) { tot += e.ts + e.dur - end; end = e.ts + e.dur; } } return tot / 1000; };
console.log(`span ${(t1 - t0) / 1000 | 0}ms  main busy ${top(main) | 0}ms  gpu busy ${top(gpu) | 0}ms`);
const P = ["FireAnimationFrame", "FunctionCall", "EventDispatch", "UpdateLayoutTree", "Layout", "PrePaint", "Paint", "Layerize", "Commit", "HitTest", "IntersectionObserverController::computeIntersections", "MinorGC", "MajorGC", "PaintImage", "Decode Image", "ImageDecodeTask"];
const sum = {}; const cnt = {};
for (const e of main) if (P.includes(e.name)) { sum[e.name] = (sum[e.name] || 0) + e.dur / 1000; cnt[e.name] = (cnt[e.name] || 0) + 1; }
for (const n of P) if (sum[n]) console.log(sum[n].toFixed(0).padStart(7), String(cnt[n]).padStart(5), n);
// biggest individual style recalcs / paints with args
const big = (name, k = 6) => main.filter((e) => e.name === name).sort((a, b) => b.dur - a.dur).slice(0, k).map((e) => `${(e.dur / 1000).toFixed(1)}ms ${JSON.stringify(e.args).slice(0, 220)}`);
console.log("\nUpdateLayoutTree top:\n " + big("UpdateLayoutTree").join("\n "));
console.log("\nPaint top:\n " + big("Paint").join("\n "));
console.log("\nLayout top:\n " + big("Layout", 4).join("\n "));
// style invalidation reasons
const inv = {}; for (const e of ev) if (e.pid === rpid && (e.name === "StyleRecalcInvalidationTracking" || e.name === "StyleInvalidatorInvalidationTracking" || e.name === "ScheduleStyleInvalidationTracking")) { const d = e.args?.data || {}; const k = `${e.name}|${d.reason || d.changedAttribute || d.changedClass || d.changedPseudo || ""}|${d.nodeName || ""}`; inv[k] = (inv[k] || 0) + 1; }
console.log("\nstyle invalidations:"); for (const [k, v] of Object.entries(inv).sort((a, b) => b[1] - a[1]).slice(0, 18)) console.log(String(v).padStart(6), k);
