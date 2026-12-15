// 홈 스크롤 이야기 성능 측정 — 헤드리스 Chrome 을 CDP 로 직접 몬다 (설치할 패키지 없음, Node 22+).
// node scripts/perf/bench.mjs <desktop|laptop|small|phone|phoneSm|WxH[@dpr][m]> <url> <outDir> [옵션]
//   --runs n          고정 구간을 처음부터 끝까지 n 번 스크롤하며 프레임 간격(p50/p95/p99, 33ms·21ms 초과 비율)을 잰다
//   --speed px/s      스크롤 속도 (데스크톱 1470 · 휴대폰 1000)
//   --throttle x      CPU 늦추기 배수 (phone 기본 4 = 저사양 폰)
//   --shots f1,f2     고정 구간 비율(0~1)마다 스크린샷. 1 보다 크면 고정이 풀린 뒤 (f-1)×화면높이 아래
//   --after           스크린샷을 스크롤 측정 뒤에 찍는다(사진이 다 받아진 상태)
//   --post            scrollTo 를 rAF 안이 아니라 그린 뒤의 작업에서 — 실제 손가락 스크롤에 더 가깝다
//   --trace file.json 마지막 회차를 성능 트레이스로 저장 → summ.mjs / whole.mjs / analyze.mjs 로 본다
//   --profile f.cpuprofile  마지막 회차 JS CPU 프로파일 → prof.mjs
//   --port p          원격 디버깅 포트 (동시에 여러 개 돌릴 때 서로 다르게)
//   (--gesture 는 헤드리스에서 터치 스크롤이 움직이지 않아 쓸모없다)
// Chrome 경로: 환경변수 CHROME_PATH (없으면 Windows 기본 설치 경로)
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const argv = process.argv.slice(2);
const [modeArg, url, outDir] = argv;
const opt = (k, d) => { const i = argv.indexOf("--" + k); return i > 0 ? argv[i + 1] : d; };
const PRESETS = {
  desktop: { w: 1440, h: 900, dpr: 1, mobile: false, throttle: 1, speed: 1470 },
  laptop: { w: 1280, h: 720, dpr: 1, mobile: false, throttle: 1, speed: 1470 },
  small: { w: 1024, h: 768, dpr: 1, mobile: false, throttle: 1, speed: 1470 },
  phone: { w: 375, h: 812, dpr: 3, mobile: true, throttle: 4, speed: 1000 },
  phoneSm: { w: 375, h: 667, dpr: 2, mobile: true, throttle: 4, speed: 1000 },
};
let M = PRESETS[modeArg];
if (!M) {
  const m = /^(\d+)x(\d+)(?:@(\d+))?(m)?$/.exec(modeArg);
  M = { w: +m[1], h: +m[2], dpr: +(m[3] || 1), mobile: !!m[4], throttle: m[4] ? 4 : 1, speed: m[4] ? 1000 : 1470 };
}
const speed = +opt("speed", M.speed);
const runs = +opt("runs", 0);
const throttle = +opt("throttle", M.throttle);
const shots = opt("shots", "").split(",").filter(Boolean).map(Number);
const port = +opt("port", 9400 + Math.floor(Math.random() * 400));
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const udd = path.resolve(outDir, `.chrome-${port}`);
const chrome = spawn(process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe", [
  "--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${udd}`,
  "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--hide-scrollbars", "--mute-audio",
  "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows",
  `--window-size=${M.w},${M.h}`, "about:blank",
], { stdio: "ignore" });

let ws, seq = 0;
const pending = new Map();
async function connect() {
  for (let i = 0; i < 400; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const pg = list.find((t) => t.type === "page");
      if (pg) { ws = new WebSocket(pg.webSocketDebuggerUrl); break; }
    } catch {}
    await sleep(150);
  }
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.j(new Error(JSON.stringify(m.error))) : p.r(m.result); }
  };
}
const send = (method, params = {}) => new Promise((r, j) => { const id = ++seq; pending.set(id, { r, j }); ws.send(JSON.stringify({ id, method, params })); });
const evaluate = async (expr) => {
  const res = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true, timeout: 600000 });
  if (res.exceptionDetails) throw new Error(JSON.stringify(res.exceptionDetails).slice(0, 800));
  return res.result.value;
};

try {
  await connect();
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: M.w, height: M.h, deviceScaleFactor: M.dpr, mobile: M.mobile });
  if (M.mobile) {
    await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await send("Emulation.setUserAgentOverride", { userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36" });
  }
  const errors = [];
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description?.slice(0, 300) || m.params.exceptionDetails.text);
    if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errors.push("console: " + m.params.args.map((a) => a.value ?? a.description).join(" ").slice(0, 300));
  });
  // warm the server/cache once, then the real load
  await send("Page.navigate", { url });
  await sleep(4000);
  await send("Page.navigate", { url });
  await sleep(1000);
  await evaluate(`new Promise(r => document.readyState === "complete" ? r() : addEventListener("load", r))`);
  await sleep(3500); // cold open + idle warm-up
  if (throttle > 1) await send("Emulation.setCPUThrottlingRate", { rate: throttle });

  const pin = await evaluate(`(() => {
    const sp = document.querySelector(".pin-spacer");
    if (!sp) return null;
    const top = sp.getBoundingClientRect().top + scrollY;
    return { start: Math.round(top), end: Math.round(top + sp.offsetHeight - innerHeight), docH: document.documentElement.scrollHeight, iw: innerWidth, ih: innerHeight };
  })()`);
  const out = { mode: modeArg, M, speed, throttle, pin, runs: [], shots: [], errors };

  // screenshots at story fractions (fraction of the pin)
  const takeShots = async (tag) => {
    for (const f of shots) {
      await evaluate(`(() => { const y = ${pin.start} + ${f} * (${pin.end} - ${pin.start}); window.scrollTo(0, ${f} > 1 ? ${pin.end} + (${f} - 1) * innerHeight : y); })()`);
      await sleep(1800 * Math.max(1, throttle / 2));
      await evaluate(`new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
      const shot = await send("Page.captureScreenshot", { format: "png" });
      const file = path.join(outDir, `${modeArg}${tag}-${String(f).replace(".", "_")}.png`);
      fs.writeFileSync(file, Buffer.from(shot.data, "base64"));
      out.shots.push(file);
    }
  };
  const after = argv.includes("--after");
  if (!after) await takeShots("");

  // scroll runs: time-based scroll through the pin at `speed` px/s, frame deltas from rAF
  const traceFile = opt("trace", "");
  const startTrace = () => send("Tracing.start", { transferMode: "ReturnAsStream", traceConfig: { includedCategories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "disabled-by-default-devtools.timeline.frame", "blink", "cc", "viz", "gpu", "benchmark", "toplevel", "v8.execute", "blink.user_timing", "disabled-by-default-devtools.timeline.invalidationTracking", "disabled-by-default-devtools.timeline.stack", "disabled-by-default-v8.cpu_profiler"], excludedCategories: ["*"] } });
  const endTrace = async (file) => {
    const done = new Promise((r) => { const h = (e) => { const m = JSON.parse(e.data); if (m.method === "Tracing.tracingComplete") { ws.removeEventListener("message", h); r(m.params.stream); } }; ws.addEventListener("message", h); });
    await send("Tracing.end");
    const handle = await done;
    const fd = fs.openSync(file, "w");
    for (;;) { const c = await send("IO.read", { handle, size: 1 << 20 }); fs.writeSync(fd, c.base64Encoded ? Buffer.from(c.data, "base64") : c.data); if (c.eof) break; }
    fs.closeSync(fd); await send("IO.close", { handle });
  };
  for (let i = 0; i < runs; i++) {
    await evaluate(`window.scrollTo(0, ${pin.start} - 40)`);
    await sleep(1500);
    const tracing = traceFile && i === runs - 1;
    if (tracing) await startTrace();
    const profFile = opt("profile", "");
    const profiling = profFile && i === runs - 1;
    if (profiling) { await send("Profiler.enable"); await send("Profiler.setSamplingInterval", { interval: 200 }); await send("Profiler.start"); }
    const gesture = argv.includes("--gesture");
    let gestureDone = null;
    if (gesture) {
      // 실제 휴대폰처럼: 합성 스레드가 스크롤하고 메인 스레드는 scroll 이벤트만 받는다 (rAF 안 scrollTo 없음)
      gestureDone = send("Input.synthesizeScrollGesture", { x: Math.round(M.w / 2), y: Math.round(M.h * 0.75), yDistance: -Math.round(pin.end - pin.start + 40), speed: speed, gestureSourceType: M.mobile ? "touch" : "mouse", preventFling: true });
    }
    const r = gesture ? await evaluate(`new Promise(resolve => {
      const S = ${pin.start}, E = ${pin.end};
      const longs = []; let po;
      try { po = new PerformanceObserver(l => l.getEntries().forEach(e => longs.push([Math.round(e.duration), +((scrollY - S) / (E - S)).toFixed(3)]))); po.observe({ type: "longtask", buffered: false }); } catch {}
      const frames = []; let last = null; const t0 = performance.now(); let still = 0, lastY = -1;
      function step(ts) {
        const fr = +((Math.min(scrollY, E) - S) / (E - S)).toFixed(3);
        if (last !== null && fr > 0.002 && fr < 0.999) { frames.push([+(ts - last).toFixed(1), fr]); if (ts - last > 33.4) performance.mark("slow|" + fr + "|" + Math.round(ts - last)); }
        last = ts;
        still = scrollY === lastY ? still + 1 : 0; lastY = scrollY;
        if (scrollY < E - 2 && performance.now() - t0 < 40000 && !(still > 90 && fr > 0.002)) requestAnimationFrame(step); else setTimeout(() => { po && po.disconnect(); resolve({ frames, longs, endY: scrollY }); }, 300);
      }
      requestAnimationFrame(step);
    })`) : await evaluate(`new Promise(resolve => {
      const S = ${pin.start}, E = ${pin.end}, V = ${speed};
      const longs = []; let po;
      try { po = new PerformanceObserver(l => l.getEntries().forEach(e => longs.push([Math.round(e.duration), +((scrollY - S) / (E - S)).toFixed(3)]))); po.observe({ type: "longtask", buffered: false }); } catch {}
      const frames = []; let t0 = null, last = null; const mc = new MessageChannel();
      function step(ts) {
        if (t0 === null) { t0 = ts; last = ts; }
        const y = S + (ts - t0) / 1000 * V;
        if (last !== ts) { const fr = +((Math.min(y, E) - S) / (E - S)).toFixed(3); frames.push([+(ts - last).toFixed(1), fr]); if (ts - last > 33.4) performance.mark("slow|" + fr + "|" + Math.round(ts - last)); }
        last = ts;
        if (${argv.includes("--post")}) { const yy = Math.min(y, E); mc.port2.onmessage = () => window.scrollTo(0, yy); mc.port1.postMessage(0); }
        else window.scrollTo(0, Math.min(y, E));
        if (y < E) requestAnimationFrame(step); else setTimeout(() => { po && po.disconnect(); resolve({ frames, longs }); }, 300);
      }
      requestAnimationFrame(step);
    })`);
    if (gestureDone) { await gestureDone; out.endY = r.endY; }
    if (tracing) await endTrace(traceFile);
    if (profiling) { const p = await send("Profiler.stop"); fs.writeFileSync(profFile, JSON.stringify(p.profile)); }
    const d = r.frames.map((f) => f[0]).sort((a, b) => a - b);
    const q = (p) => d[Math.min(d.length - 1, Math.floor(d.length * p))];
    const buckets = {};
    for (const [dt, fr] of r.frames) { const b = (Math.floor(fr * 20) / 20).toFixed(2); (buckets[b] ||= []).push(dt); }
    const worst = Object.entries(buckets).map(([b, a]) => { a.sort((x, y) => x - y); return [b, +a[Math.floor(a.length * 0.95)].toFixed(0), Math.round(a[a.length - 1])]; }).sort((a, b) => b[1] - a[1]).slice(0, 6);
    out.runs.push({ n: d.length, p50: q(0.5), p95: q(0.95), p99: q(0.99), max: d[d.length - 1], over33: +(100 * d.filter((x) => x > 33.4).length / d.length).toFixed(1), over21: +(100 * d.filter((x) => x > 20.9).length / d.length).toFixed(1), longs: r.longs.length, longMs: r.longs.reduce((s, l) => s + l[0], 0), worst });
  }
  if (after) {
    await send("Emulation.setCPUThrottlingRate", { rate: 1 });
    await takeShots("-after");
  }
  out.imgs = await evaluate(`[...document.querySelectorAll("img")].filter(i => { const r = i.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 40; }).map(i => ({ src: (i.currentSrc || i.src || "").slice(-60), done: i.complete, nw: i.naturalWidth, op: getComputedStyle(i).opacity, vis: getComputedStyle(i).visibility }))`);
  fs.writeFileSync(path.join(outDir, `${modeArg}.json`), JSON.stringify(out, null, 1));
  console.log("IMGS_IN_VIEW", JSON.stringify(out.imgs));
  console.log(JSON.stringify({ mode: modeArg, pin, runs: out.runs.map(({ worst, ...x }) => x), worst: out.runs.map((r) => r.worst.map((w) => w.join(":")).join(" ")), shots: out.shots.length, errors }, null, 0));
} finally {
  try { ws && ws.close(); } catch {}
  chrome.kill();
  await sleep(500);
  try { fs.rmSync(udd, { recursive: true, force: true }); } catch {}
}
