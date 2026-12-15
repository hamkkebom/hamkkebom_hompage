// node feelcheck.mjs url port — wheel-scroll fast, sample frame transforms of visible vs hidden photos mid-motion
import { spawn } from "node:child_process"; import path from "node:path"; import fs from "node:fs";
const [url, port] = [process.argv[2], +process.argv[3]];
const udd = path.resolve(`.fc-${port}`);
const c = spawn(process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${udd}`, "--no-first-run", "--window-size=1280,800", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pg; for (let i = 0; i < 300; i++) { try { pg = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page"); if (pg) break; } catch {} await sleep(150); }
const ws = new WebSocket(pg.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const send = (m, p = {}) => new Promise((r) => { const i = ++id; const h = (e) => { const d = JSON.parse(e.data); if (d.id === i) { ws.removeEventListener("message", h); r(d.result); } }; ws.addEventListener("message", h); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async (x) => (await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true })).result.value;
await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await send("Page.enable"); await send("Page.navigate", { url }); await sleep(5000);
const errs = []; await send("Runtime.enable"); ws.addEventListener("message", (e) => { const d = JSON.parse(e.data); if (d.method === "Runtime.exceptionThrown") errs.push(d.params.exceptionDetails.text); });
const sample = `(() => { const out = { vis: [], hid: [] }; document.querySelectorAll("[data-plate],[data-sat]").forEach((f) => { const fr = f.querySelector("[data-frame]"); if (!fr) return; const hidden = f.style.visibility === "hidden"; (hidden ? out.hid : out.vis).push((f.dataset.plate || f.dataset.sat) + ":" + (fr.style.transform || "-")); }); return out; })()`;
let maxVisMoved = 0, hidMoved = 0, samples = 0;
for (let k = 0; k < 40; k++) {
  await send("Input.dispatchMouseEvent", { type: "mouseWheel", x: 640, y: 400, deltaX: 0, deltaY: 260 });
  await sleep(45);
  if (k % 4 === 3) {
    const s = await ev(sample); samples++;
    const moved = (a) => a.filter((x) => !/:-$|translate\(0px, 0px\)|translate3d\(0px, 0px, 0px\)/.test(x.split(":").slice(1).join(":")) && !/translate\(0px, 0px\) scale\(1, 1\)/.test(x));
    maxVisMoved = Math.max(maxVisMoved, moved(s.vis).length); hidMoved += moved(s.hid).length; if (moved(s.hid).length) console.log("k", k, "hidden-moving", moved(s.hid).join(" "), "| visible", s.vis.join(" "));
    if (k === 15) console.log("sample", JSON.stringify(s).slice(0, 700));
  }
}
await sleep(2500);
const rest = await ev(sample);
console.log(JSON.stringify({ samples, maxVisibleFramesMoving: maxVisMoved, hiddenFramesMovingSum: hidMoved, scrollY: await ev("scrollY"), atRest: rest.vis.join(" "), errs }));
ws.close(); c.kill(); await sleep(500); try { fs.rmSync(udd, { recursive: true, force: true }); } catch {}
