// node analyze.mjs trace.json  — where does the time go during slow frames?
import fs from "node:fs";
const raw = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const ev = Array.isArray(raw) ? raw : raw.traceEvents;
const tname = new Map(), pname = new Map();
for (const e of ev) {
  if (e.ph === "M" && e.name === "thread_name") tname.set(`${e.pid}:${e.tid}`, e.args.name);
  if (e.ph === "M" && e.name === "process_name") pname.set(e.pid, e.args.name);
}
// the page's renderer = the process that owns the slow marks
const marks = ev.filter((e) => e.cat && e.cat.includes("blink.user_timing") && typeof e.name === "string" && e.name.startsWith("slow|") && (e.ph === "R" || e.ph === "I" || e.ph === "n" || e.ph === "b" || e.ph === "e" || e.ph === "X"));
const seen = new Set(); const slow = [];
for (const m of marks) { if (seen.has(m.name + m.ts)) continue; seen.add(m.name + m.ts); const [, fr, dt] = m.name.split("|"); slow.push({ ts: m.ts, fr: +fr, dt: +dt, pid: m.pid }); }
const rpid = slow[0]?.pid;
const group = (e) => {
  const tn = tname.get(`${e.pid}:${e.tid}`) || "?";
  const pn = pname.get(e.pid) || "?";
  if (e.pid === rpid && tn === "CrRendererMain") return "main";
  if (e.pid === rpid && tn === "Compositor") return "compositor";
  if (e.pid === rpid && /TileWorker|Raster/i.test(tn)) return "raster";
  if (/GPU/i.test(pn) && /CrGpuMain/.test(tn)) return "gpu";
  if (/VizCompositor/.test(tn)) return "viz";
  return null;
};
const X = ev.filter((e) => e.ph === "X" && e.dur > 0).map((e) => ({ ...e, g: group(e) })).filter((e) => e.g);
const byG = {}; for (const e of X) (byG[e.g] ||= []).push(e);
for (const g in byG) byG[g].sort((a, b) => a.ts - b.ts);
const busy = (g, a, b) => {
  const list = byG[g] || []; let tot = 0, cur = -1;
  for (const e of list) { const s = Math.max(e.ts, a), en = Math.min(e.ts + e.dur, b); if (en <= s) continue; if (en <= cur) continue; tot += en - Math.max(s, cur); cur = Math.max(cur, en); }
  return tot / 1000;
};
const LEAF = /^(FunctionCall|FireAnimationFrame|UpdateLayoutTree|Layout|PrePaint|Paint|Layerize|UpdateLayer|Commit|HitTest|EventDispatch|TimerFire|MinorGC|MajorGC|V8\.GC.*|ParseAuthorStyleSheet|ScheduleStyleRecalculation|InvalidateLayout|IntersectionObserverController::computeIntersections|RasterTask|ImageDecodeTask|DecodeImage|PaintImage|Decode Image|ProxyMain::BeginMainFrame|LayerTreeHostImpl::PrepareToDraw|Graphics\.Pipeline.*|DrawFrame|ScheduleDraw|GpuChannel::ExecuteDeferredRequest|CommandBufferStub::OnAsyncFlush|SkiaOutputSurfaceImplOnGpu::SwapBuffers|DisplayScheduler::DrawAndSwap|Display::DrawAndSwap|SkiaRenderer::.*|DirectRenderer::DrawFrame)$/;
const names = {};
const buckets = {};
for (const s of slow) {
  const a = s.ts - s.dt * 1000, b = s.ts;
  const k = (Math.floor(s.fr * 20) / 20).toFixed(2);
  const bk = (buckets[k] ||= { n: 0, dt: 0, main: 0, compositor: 0, raster: 0, gpu: 0, viz: 0 });
  bk.n++; bk.dt += s.dt;
  for (const g of ["main", "compositor", "raster", "gpu", "viz"]) bk[g] += busy(g, a, b);
  for (const g of ["main", "raster", "gpu", "viz"]) for (const e of byG[g] || []) {
    if (e.ts + e.dur < a || e.ts > b || !LEAF.test(e.name)) continue;
    const ov = (Math.min(e.ts + e.dur, b) - Math.max(e.ts, a)) / 1000;
    names[g + ":" + e.name] = (names[g + ":" + e.name] || 0) + ov;
  }
}
console.log(`slow frames: ${slow.length}  renderer pid ${rpid}`);
console.log("bucket  n   avgFrame  main  comp  raster  gpu  viz   (avg busy ms per slow frame)");
for (const [k, v] of Object.entries(buckets).sort()) console.log(k, String(v.n).padStart(3), ...["dt", "main", "compositor", "raster", "gpu", "viz"].map((f) => (v[f] / v.n).toFixed(1).padStart(6)));
console.log("\ntop events during slow frames (total ms, nested events counted inside parents):");
for (const [n, t] of Object.entries(names).sort((a, b) => b[1] - a[1]).slice(0, 28)) console.log(t.toFixed(0).padStart(7), n);
