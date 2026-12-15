import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getLenis } from "@/components/SmoothScroll";
import type { T as StoryT } from "./storyTimeline";
import { SIGNAL, createSignal, kickFor, sstep, spring, springAtRest, stepSpring, type Signal, type Spring } from "./velocity";

/* 손맛 — spec §1 · §2 · §5 · §6
   위치는 언제나 스크롤이 정한다(scrub — 속도는 타임라인의 길이·시각·scrub 을 바꾸지 않는다).
   여기서는 그 위에 「더해지는」 것만 다룬다:
   - 속도 신호: 보이는 재생 위치(tl.time())의 미분. 읽는 속도에서는 정확히 0 (죽은 구간)
   - 스프링: 사진 층의 무게(mass) · 뷰파인더의 풀림(reticle) · 꽃잎 바람(wind) · 워드마크 들숨(inhale) · ③ 영상 당겨 들어감(punch)
   - 충격: 앞으로 지나갈 때만, 이동(앵커·레일·건너뛰기) 중에는 울리지 않는다
   - 글(제목·슬레이트·날짜·버튼·캡션)은 어떤 속도·스프링·충격의 대상도 아니다 — 숫자의 바깥 상자(data-fx="settle")만 예외(시간 기반)
   멈추면 모든 채널이 항등값으로 돌아가 화면은 타임라인이 그린 그대로다 (I3). */

export type Tier = "full" | "lite" | "minimal";

/** 충격이 손맛 장치에 닿는 손잡이 */
export type Rig = {
  readonly tier: Tier;
  /** 스프링을 걷어찬다 (v 는 정규화 속도 — 정점 ≈ 0.49·v/ω, spec §1.4) */
  kick(name: "mass" | "wind", v: number): void;
  /** ③ 영상 감싸개: 울림 진폭 A(px)와 당겨 들어감 정점(0..1, 1 = 최대 배율) */
  videoHit(A: number, punchPeak: number): void;
};

export type Hit = {
  /** 타임라인 시각 — 앞으로 지나갈 때 울린다 */
  at: number;
  kind: string;
  /** 훑는 속도(E > 0.85)일 때: 세기를 반으로(halve) · 건너뜀(skip) · 그대로(full) */
  skim: "halve" | "skip" | "full";
  /** 이 시각보다 아래로 내려가야 다시 울릴 수 있다 (없으면 at) */
  rearm?: number;
  /** ScrollTrigger refresh 때 한 번 — 원점·크기를 미리 잰다 (틱 안에서는 레이아웃을 읽지 않는다) */
  prep?: () => void;
  /** k = 세기 배율(0.5 | 1), F = 진입 속도 래치 0..1 */
  fire: (k: number, F: number, rig: Rig) => gsap.core.Animation | void;
};

export type StoryFeel = {
  readonly signal: Readonly<Signal>;
  readonly tier: Tier;
  /** 속도 반응·충격을 ms 동안 끈다 (프로그램 이동) */
  hold(ms: number): void;
  /** 크기·높이를 다시 잰다 (ScrollTrigger refresh 에서) */
  refresh(): void;
  /** 예측 위치 tPred = t + max(0, vU)·1.5 (미리 받기용) */
  predict(): number;
  destroy(): void;
};

type Opts = {
  el: HTMLElement;
  tl: gsap.core.Timeline;
  st: ScrollTrigger;
  T: typeof StoryT;
  TX: { WALL_AT: number; WALL_DONE: number; SHATTER_END: number; HIDE_GAP: number };
  stacked: boolean;
  fine: boolean;
  /** 기기 단서로 정한 시작 등급 (spec §6.4) */
  tier: "full" | "lite";
  perUnit: number;
  hits: Hit[];
  /** 글·사진 상자(100svh)의 높이(px) — refresh 때만 읽는다 */
  vhPx: () => number;
  /** 장 번호 1..4 */
  chapterOf: (t: number) => number;
  /** 예측 위치의 장이 지금 장보다 앞서게 되면 (그 장의 사진을 먼저 받도록) */
  onPredict?: (chapter: number) => void;
};

const INTRO_DONE_MS = 2400;
const IMPATIENCE = 2.5;
const MAX_LIVE = 3;
const EPS = 1e-3;

/** 기기 단서로 정하는 시작 등급 — 런타임 관리자는 내리기만 한다 (spec §6.4) */
export function deviceTier(stacked: boolean): "full" | "lite" {
  if (typeof navigator === "undefined") return "full";
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const cores = nav.hardwareConcurrency ?? 8;
  const mem = nav.deviceMemory ?? 8;
  if (nav.connection?.saveData) return "lite";
  if (cores <= 4 && (stacked || mem <= 4)) return "lite";
  return "full";
}

/* quickSetter 는 "scale" 줄임말을 받지 않는다(조용히 무시) — scaleX·scaleY 를 함께 쓴다 */
function scaleSetter(n: HTMLElement) {
  const sx = gsap.quickSetter(n, "scaleX") as (v: number) => void;
  const sy = gsap.quickSetter(n, "scaleY") as (v: number) => void;
  return (v: number) => {
    sx(v);
    sy(v);
  };
}

/* 쓰기 채널: 같은 값이면 쓰지 않는다 (0.01px · 1e-4 배율 단위). 항등값(rest)은 차이가 작아도 반드시 정확히 쓴다 —
   멈춘 화면은 타임라인이 그린 그대로여야 한다 (I3) */
type Chan = { last: number; set: (v: number) => void; eps: number; rest: number };
function chan(set: (v: number) => void, eps: number, rest: number): Chan {
  return { last: rest, set, eps, rest };
}
function put(c: Chan, v: number) {
  if (v === c.last) return 0;
  if (v !== c.rest && Math.abs(v - c.last) < c.eps) return 0;
  c.last = v;
  c.set(v);
  return 1;
}

export function createStoryFeel(o: Opts): StoryFeel {
  const { el, tl, st, T, TX, stacked, fine, hits } = o;
  const params = stacked || !fine ? SIGNAL.coarse : SIGNAL.fine;
  const sig = createSignal({ perUnit: o.perUnit, ...params });
  const now = () => performance.now();
  const dev = process.env.NODE_ENV !== "production";
  let tier: Tier = o.tier;
  let holdUntil = 0;
  let skip = 0;
  let tPrev = tl.time();
  const lastKind = new Map<string, number>();
  const armed = new Map<Hit, boolean>();
  hits.forEach((h) => armed.set(h, tPrev < h.at));
  const live = new Set<gsap.core.Animation>();

  /* ── 크기 (refresh 때만 읽는다 — 틱 안에서는 레이아웃을 읽지 않는다) ── */
  let vhPx = 1,
    vwPx = 1,
    amp = 1,
    spread = 12,
    liftVh = 6,
    depthScale = 1;
  const ARM = stacked ? 18 : 26;
  const measure = () => {
    vhPx = o.vhPx() || 1;
    vwPx = el.clientWidth || 1;
    const short = vhPx < 640;
    // 가로로 눕힌 휴대폰: 굵은 포인터 · 세로형 아님 · 낮은 화면
    const landscapePhone = !fine && !stacked && vhPx < 500;
    amp = stacked || short || landscapePhone ? 0.6 : 1;
    spread = stacked || short || landscapePhone ? 8 : 12;
    liftVh = stacked || short ? 4 : 6;
    depthScale = landscapePhone ? 0 : amp;
  };
  measure();

  /* ── 노드 ── */
  const q1 = (s: string) => el.querySelector<HTMLElement>(s);
  const wm = q1('[data-fx="wm"]');
  const hero = q1('[data-px="hero"]');
  const sat = q1('[data-px="sat"]');
  const corners = Array.from(el.querySelectorAll<HTMLElement>("[data-corner]"));
  const videoFx = q1('[data-fx="video"]');
  const planes = (["near", "mid", "far"] as const).map((k) => q1(`[data-fx="petals-${k}"]`));
  const wall = q1("[data-wall]");
  const vf = q1("[data-vf]");

  let writes = 0;

  /* 사진 층의 무게 — 앞으로 빨리 내리면 사진 세계가 아래로 살짝 끌리고, 멈추면 한 번 넘쳤다 제자리 (spec §2.5).
     움직이는 것은 사진(액자 [data-frame])과 문짝 감싸개뿐이다 — 캡션(figcaption)은 액자의 형제라 속도에 흔들리지 않는다 (I2 · §5.1).
     모여드는 인화(필름 번호가 붙은 카드)는 이 스프링을 받지 않는다. 거리는 예전 층 기준(층 높이의 0.85% · 1.6%)과 같은 px 로 쓴다 */
  const mass = spring(10.95, 0.62);
  /* gate: 보이는지 가늠할 상자(사진은 figure, 문짝은 자기 자신). off: 이 화면 꼴에서 그리지 않는 상자(display:none) */
  type FrameCh = { y: Chan; s: Chan | null; k: number; ks: number; gate: HTMLElement; off: boolean };
  const frameChans = (scope: HTMLElement | null, k: number, ks: number, sel: string, gateSel?: string): FrameCh[] =>
    scope
      ? Array.from(scope.querySelectorAll<HTMLElement>(sel)).map((n) => ({
          y: chan(gsap.quickSetter(n, "y", "px") as (v: number) => void, 0.02, 0),
          s: chan(scaleSetter(n), 1e-4, 1),
          k,
          ks,
          gate: (gateSel && n.closest<HTMLElement>(gateSel)) || n,
          off: false,
        }))
      : [];
  const massFrames: FrameCh[] = [
    ...frameChans(hero, 0.85, 0.006, "[data-plate] [data-frame]", "[data-plate]"),
    // 문짝(사진 위를 덮는 판)도 사진과 함께 — 문 가장자리 밖으로 사진이 비어져 나오지 않게
    ...frameChans(hero, 0.85, 0.006, "[data-doors]"),
    ...frameChans(sat, 1.6, 0.012, "[data-sat] [data-frame]", "[data-sat]"),
  ];
  /** 그리지 않는 상자는 빼 둔다 — 레이아웃을 읽으므로 빌드·리프레시 때만 (세로형 ↔ 가로형은 다시 빌드한다) */
  const markOff = () => massFrames.forEach((f) => (f.off = f.gate.offsetParent === null));
  markOff();
  const CAP = 1.08; // 정규화 상한 (≈8% 넘침까지)
  const clampN = (x: number) => Math.max(-CAP, Math.min(CAP, x));
  const writeMass = (x: number) => {
    const n = clampN(x);
    const sc = tier === "full" ? depthScale : 0;
    for (const f of massFrames) {
      if (f.off) continue;
      /* 지금 숨은 사진(autoAlpha 0 → 인라인 visibility:hidden)에는 쓰지 않는다 — 제자리로 한 번만 돌려 두고 쉰다.
         한 무대에 사진은 두세 장만 보이는데 스무 장 남짓에 매 틱 transform 을 써서 스타일 재계산이 몰렸다 (NEW-perf-2) */
      const idle = f.gate.style.visibility === "hidden";
      writes += put(f.y, idle ? 0 : (n * f.k * amp * vhPx) / 100);
      if (f.s) writes += put(f.s, idle ? 1 : 1 + Math.abs(n) * f.ks * sc);
    }
  };

  /* 뷰파인더: 빨리 움직이면 모서리가 살짝 풀렸다가, 멈추면 착 조여진다 (자동 초점처럼 — 조준선 아님) */
  const reticle = spring(16, 0.55);
  const cornerCh = corners.map((c) => {
    const k = c.dataset.corner ?? "tl";
    return {
      sx: k[1] === "l" ? -1 : 1,
      sy: k[0] === "t" ? -1 : 1,
      xp: chan(gsap.quickSetter(c, "xPercent") as (v: number) => void, 0.01, 0),
      yp: chan(gsap.quickSetter(c, "yPercent") as (v: number) => void, 0.01, 0),
    };
  });
  const writeReticle = (x: number) => {
    const s = (Math.max(0, Math.min(CAP, x)) * spread * 100) / ARM;
    cornerCh.forEach((c) => {
      writes += put(c.xp, c.sx * s);
      writes += put(c.yp, c.sy * s);
    });
  };

  /* 꽃잎 바람: 세 깊이의 판(가까움 1.3 · 중간 1.0 ·멂 0.7). 세로형은 중간 판이 먼 판과 같이, lite 는 한 판처럼 움직인다 */
  const wind = spring(7.75, 0.5);
  const KAPPA = [1.3, 1.0, 0.7];
  const planeLast = ["", "", ""];
  const writeWind = (x: number) => {
    planes.forEach((p, i) => {
      if (!p) return;
      const k = tier !== "full" ? 1 : stacked && i === 1 ? KAPPA[2] : KAPPA[i];
      const n = clampN(x);
      const y = (-n * liftVh * vhPx * k) / 100;
      const xx = (n * 1.5 * vwPx * k) / 100;
      const v = Math.abs(y) < 0.01 && Math.abs(xx) < 0.01 ? "" : `translate3d(${xx.toFixed(2)}px,${y.toFixed(2)}px,0)`;
      if (v === planeLast[i]) return;
      planeLast[i] = v;
      p.style.transform = v;
      writes++;
    });
  };

  /* ③ 영상: 벽이 깨질 때 한 번 울리고(시간 기반) 한 번 당겨 들어간다(punch 스프링). 감싸개는 손맛만 쓴다 */
  const punch = spring(11.8, 0.45);
  const vshake = { x: 0, y: 0 };
  let vshakeTw: gsap.core.Tween | null = null;
  let videoOn = false;
  let videoLast = "";
  const P = stacked ? 0.015 : 0.025;
  const writeVideo = () => {
    if (!videoFx) return;
    const s = 1 + Math.max(-1, Math.min(1, punch.x)) * P;
    const still = Math.abs(vshake.x) < 0.01 && Math.abs(vshake.y) < 0.01 && Math.abs(s - 1) < 1e-4;
    const v = still ? "" : `translate3d(${vshake.x.toFixed(2)}px,${vshake.y.toFixed(2)}px,0) scale(${s.toFixed(5)})`;
    if (v === videoLast) return;
    videoLast = v;
    videoFx.style.transform = v;
    writes++;
  };

  /* 워드마크 들숨 (데스크톱 휠만, t < 0.30u) */
  const inhale = spring(13.4, 0.7);
  let inhaleOn = false;
  let wmLast = "";
  const writeWm = (x: number) => {
    if (!wm) return;
    const v = Math.abs(x) < 1e-4 ? "" : `scale(${(1 - 0.012 * x).toFixed(5)})`;
    if (v === wmLast) return;
    wmLast = v;
    wm.style.transform = v;
    writes++;
  };

  /* ── 장면 창 (spec §2.3): 창 안에서만 계산·쓰기, 나갈 때 항등값 한 번 ── */
  type Group = { s: Spring; on: boolean; inWin: (t: number) => boolean; write: (x: number) => void };
  const groups: Record<"mass" | "reticle" | "wind", Group> = {
    mass: { s: mass, on: false, inWin: (t) => t >= T.ch1 - 0.3 && t <= TX.WALL_AT, write: writeMass },
    reticle: { s: reticle, on: false, inWin: (t) => t >= T.ch1 && t <= T.handoff + 0.35, write: writeReticle },
    wind: { s: wind, on: false, inWin: (t) => t >= T.ch3 - 0.3, write: writeWind },
  };
  const groupList = Object.values(groups);
  const rest = (g: Group) => {
    g.s.x = g.s.v = 0;
    g.write(0);
    g.on = false;
  };
  const stopVideo = () => {
    vshakeTw?.kill();
    vshakeTw = null;
    vshake.x = vshake.y = 0;
    punch.x = punch.v = 0;
    writeVideo();
    videoOn = false;
  };
  const identity = () => {
    groupList.forEach(rest);
    stopVideo();
    inhale.x = inhale.v = 0;
    writeWm(0);
    inhaleOn = false;
  };

  /* will-change 는 지금 창의 감싸개에만 — 바뀔 때만 루트에 쓴다 (한 번 훑는 동안 6번 안팎) */
  let win = "";
  const setWin = (w: string) => {
    if (w === win) return;
    win = w;
    if (w) el.setAttribute("data-feel-win", w);
    else el.removeAttribute("data-feel-win");
  };
  const winOf = (t: number) => {
    if (tier === "minimal") return "";
    if (t >= T.ch3 - 0.3) return "ch4";
    if (t >= TX.WALL_DONE && t <= TX.SHATTER_END) return "ch3";
    if (t >= T.ch1 - 0.3 && t <= Math.max(TX.WALL_AT, T.handoff + 0.35)) return "ch12";
    return "";
  };

  /* ── 잠: 에너지 0 · 모든 스프링이 10프레임 연속 멈춰 있으면 항등값 한 번 쓰고 쉰다 ── */
  let awake = false;
  let restFrames = 0;
  const wake = () => {
    awake = true;
    restFrames = 0;
  };

  const rig: Rig = {
    get tier() {
      return tier;
    },
    kick(name, v) {
      if (tier === "minimal") return;
      groups[name].s.v += v;
      wake();
    },
    videoHit(A, punchPeak) {
      if (!videoFx || tier === "minimal") return;
      vshakeTw?.kill();
      vshake.x = vshake.y = 0;
      vshakeTw = gsap.to(vshake, {
        keyframes: { y: [0, A, -0.55 * A, 0.25 * A, -0.1 * A, 0], x: [0, -0.35 * A, 0.2 * A, -0.08 * A, 0, 0] },
        duration: 0.34,
        ease: "power2.out",
      });
      if (punchPeak > 0 && tier === "full") punch.v += kickFor(punchPeak, punch.w, punch.z);
      videoOn = true;
      wake();
    },
  };

  /* ── 첫 스크롤(engage): 숨쉬기를 멈추고, 남은 첫 화면 연출은 2.5배로 (건너뛰지 않는다 — 봄은 언제나 내려앉는다) ── */
  const hint = q1("[data-hint]");
  const hintFill = q1("[data-hint-fill]");
  let engaged = false;
  let hintShown = true;
  let lowSince = 0;
  const hideHint = () => {
    if (!hintShown || !hint) return;
    hintShown = false;
    if (hintFill) gsap.to(hintFill, { scaleY: 1, duration: 0.3, ease: "power2.out", overwrite: "auto" });
    gsap.to(hint, { y: 10, autoAlpha: 0, duration: 0.3, ease: "power2.in", overwrite: "auto" });
  };
  const showHint = () => {
    if (hintShown || !hint) return;
    hintShown = true;
    if (hintFill) gsap.to(hintFill, { scaleY: 0, duration: 0.4, ease: "power2.out", overwrite: "auto" });
    gsap.to(hint, { y: 0, autoAlpha: 1, duration: 0.4, ease: "power2.out", overwrite: "auto" });
  };
  const engage = () => {
    if (engaged) return;
    engaged = true;
    el.setAttribute("data-engaged", "");
    el.querySelectorAll<HTMLElement>("[data-intro-anim]").forEach((n) =>
      n.getAnimations().forEach((a) => {
        if (a.playState === "finished") return;
        if (typeof a.updatePlaybackRate === "function") a.updatePlaybackRate(IMPATIENCE);
        else a.playbackRate = IMPATIENCE;
      }),
    );
    hideHint();
  };
  const onWheel = (e: WheelEvent) => {
    if (e.deltaY !== 0) engage();
  };
  const onScroll = () => {
    if (window.scrollY > 0) engage();
  };
  window.addEventListener("wheel", onWheel, { passive: true });
  window.addEventListener("touchmove", engage, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  if (window.scrollY > 0) engage();

  /* ── 첫 화면 연출이 끝나면 will-change 를 내린다 ── */
  const introTimer = window.setTimeout(() => el.setAttribute("data-intro-done", ""), Math.max(0, INTRO_DONE_MS - now()));

  /* ── 이동 표시: 앵커·뒤로 가기·레일 이동 중에는 속도 반응·충격 없음 (spec §1.5) ── */
  const hold = (ms: number) => {
    holdUntil = Math.max(holdUntil, now() + ms);
  };
  const onAnchorClick = (e: MouseEvent) => {
    const a = (e.target as Element | null)?.closest?.('a[href*="#"]');
    if (a) hold(1800);
  };
  const onRestore = () => hold(600);
  const onVisible = () => {
    if (!document.hidden) sig.reset(tl.time());
  };
  const onRefreshInit = () => {
    sig.reset(tl.time());
    skip = 2;
  };
  document.addEventListener("click", onAnchorClick, { capture: true, passive: true });
  window.addEventListener("pageshow", onRestore);
  window.addEventListener("popstate", onRestore);
  document.addEventListener("visibilitychange", onVisible);
  ScrollTrigger.addEventListener("refreshInit", onRefreshInit);

  const refresh = () => {
    measure();
    markOff();
    sig.reset(tl.time());
    tPrev = tl.time();
    skip = 2;
    hits.forEach((h) => {
      h.prep?.();
      armed.set(h, tPrev < h.at);
    });
    // 크기가 바뀌었으니 다음 쓰기에서 다시 그리도록 — 지금은 항등값으로 둔다
    if (awake) identity();
    awake = false;
  };

  /* ── 품질 관리자 (spec §6.4): 움직이는 동안 최근 120프레임 dt 의 p90 — 내리기만 한다 ── */
  const DT_N = 120;
  const dts = new Float32Array(DT_N);
  let dtCount = 0;
  const governor = (dtMs: number) => {
    if (tier === "minimal") return;
    dts[dtCount % DT_N] = dtMs;
    dtCount++;
    if (dtCount < DT_N || dtCount % 30) return;
    const sorted = Array.from(dts).sort((a, b) => a - b);
    const p90 = sorted[Math.floor(0.9 * (DT_N - 1))];
    if (tier === "full" && p90 > 24) {
      tier = "lite";
      dtCount = 0;
      if (dev) console.info("[feel] governor → lite (p90 %sms)", p90.toFixed(1));
    } else if (tier === "lite" && p90 > 30) {
      tier = "minimal";
      dtCount = 0;
      identity();
      awake = false;
      setWin("");
      if (dev) console.info("[feel] governor → minimal (p90 %sms)", p90.toFixed(1));
    }
  };

  /* ── 미리 받기 예측 (spec §6.3) ── */
  let tPred = tl.time();
  let predCh = o.chapterOf(tPred);

  /* ── 디버그 (?feel=debug, 개발 빌드만) ── */
  const stats = { p95Ms: 0, writes: 0 };
  const rigMs = new Float32Array(120);
  let rigN = 0;
  let overlay: HTMLElement | null = null;
  if (dev && new URLSearchParams(window.location.search).get("feel") === "debug") {
    overlay = document.createElement("pre");
    overlay.setAttribute("aria-hidden", "true");
    overlay.style.cssText =
      "position:fixed;left:8px;bottom:8px;z-index:2147483647;margin:0;padding:8px 10px;background:rgba(0,0,0,.78);color:#9f9;font:11px/1.35 ui-monospace,monospace;pointer-events:none;white-space:pre";
    document.body.appendChild(overlay);
  }
  const debugWin = window as unknown as { __feel?: unknown };
  if (dev) debugWin.__feel = { stats, signal: sig.state, get tier() { return tier; }, springs: { mass, reticle, wind, punch, inhale } };

  const tick = (_time: number, deltaMs: number) => {
    const t0 = dev ? now() : 0;
    writes = 0;
    const t = tl.time();
    const nowMs = now();
    if (document.hidden || !st.isActive) {
      // 무대 밖: 항등값 한 번 쓰고 쉰다. 다음에 들어올 때 순간 이동으로 세지 않게 기준만 옮긴다
      if (awake || inhaleOn || videoOn) identity();
      awake = false;
      setWin("");
      sig.reset(t);
      tPrev = t;
      hits.forEach((h) => t < (h.rearm ?? h.at) && armed.set(h, true));
      return;
    }
    const lenis = getLenis();
    const nav = lenis?.userData?.nav === true || nowMs < holdUntil;
    const envelope = 1 - sstep(T.finale, T.finalIn, t);
    const ok = sig.update(t, deltaMs / 1000, nowMs, nav, envelope);
    const s = sig.state;
    const dt = Math.min(Math.max(deltaMs / 1000, 0), 1 / 20);

    /* 들숨 */
    if (tier !== "minimal" && wm && fine && !stacked && t < 0.3 && lenis && !lenis.isTouching) {
      let target = 0;
      if (Math.abs(s.vU) < (0.25 * 100) / o.perUnit) {
        const I = (lenis.targetScroll - lenis.animatedScroll) / vhPx;
        target = sstep(0.04, 0.35, Math.abs(I));
      }
      stepSpring(inhale, target, dt);
      inhaleOn = !springAtRest(inhale) || target > 0;
      writeWm(inhaleOn ? inhale.x : 0);
    } else if (inhaleOn) {
      inhale.x = inhale.v = 0;
      writeWm(0);
      inhaleOn = false;
    }

    /* 안내선: 맨 위로 돌아와 잠시 머물면 다시 보인다 */
    if (engaged) {
      if (t >= 0.05) {
        lowSince = 0;
        hideHint();
      } else if (!hintShown) {
        if (!lowSince) lowSince = nowMs;
        else if (nowMs - lowSince > 450) showHint();
      }
    }

    /* 꽃잎은 마무리에서도 0.3 바닥을 둔다 (글 뒤 z 6 < 9) */
    const raw = sstep(params.D, params.S, Math.abs(s.s));
    const windE = Math.sign(s.s) * raw * sig.navGain * Math.max(envelope, 0.3);
    const moving = s.E > EPS || (groups.wind.inWin(t) && Math.abs(windE) > EPS);

    /* 스프링 · 쓰기 (창 안에서만) */
    if (tier !== "minimal" && ok) {
      if (moving) wake();
      if (awake) {
        let still = !moving;
        for (const key of ["mass", "reticle", "wind"] as const) {
          const g = groups[key];
          if (!g.inWin(t)) {
            if (g.on) rest(g);
            continue;
          }
          const target = key === "mass" ? s.Es : key === "reticle" ? s.E : windE;
          stepSpring(g.s, target, dt);
          g.on = true;
          g.write(g.s.x);
          if (!springAtRest(g.s)) still = false;
        }
        if (videoOn) {
          stepSpring(punch, 0, dt);
          writeVideo();
          if (vshakeTw?.isActive() || !springAtRest(punch)) still = false;
          else stopVideo();
        }
        if (still && ++restFrames >= 10) {
          identity();
          awake = false;
        } else if (!still) restFrames = 0;
      }
      setWin(winOf(t));
      if (moving) governor(deltaMs);
    }

    /* 예측 위치: 다음 장으로 넘어갈 듯하면 그 장의 사진을 먼저 */
    tPred = t + Math.max(0, s.vU) * 1.5;
    const pc = o.chapterOf(tPred);
    if (pc !== predCh) {
      predCh = pc;
      if (pc > o.chapterOf(t)) o.onPredict?.(pc);
    }

    /* 충격: 앞으로 지나갈 때만 */
    if (skip > 0) skip--;
    const forward = ok && skip === 0 && t > tPrev && t - tPrev < 0.8 && !nav && sig.navGain > 0.5;
    for (const h of hits) {
      if (t < (h.rearm ?? h.at)) armed.set(h, true);
      if (!forward || !armed.get(h) || !(tPrev < h.at && h.at <= t)) continue;
      armed.set(h, false);
      const last = lastKind.get(h.kind) ?? -1e9;
      if (nowMs - last < 280 || live.size >= MAX_LIVE) continue;
      const skim = s.E > 0.85;
      if (skim && h.skim === "skip") continue;
      lastKind.set(h.kind, nowMs);
      const anim = h.fire(skim && h.skim === "halve" ? 0.5 : 1, sstep(0.2, 0.95, s.peak), rig);
      if (anim) {
        live.add(anim);
        anim.eventCallback("onComplete", () => {
          live.delete(anim);
        });
      }
    }
    tPrev = t;

    if (dev) {
      const ms = now() - t0;
      rigMs[rigN % 120] = ms;
      rigN++;
      stats.writes = writes;
      if (overlay && rigN % 8 === 0) {
        const sorted = Array.from(rigMs.subarray(0, Math.min(rigN, 120))).sort((a, b) => a - b);
        stats.p95Ms = sorted[Math.floor(0.95 * (sorted.length - 1))];
        overlay.textContent =
          `t ${t.toFixed(2)}  tPred ${tPred.toFixed(2)}  win ${win || "-"}  tier ${tier}\n` +
          `s ${s.s.toFixed(2)}  E ${s.E.toFixed(2)}  peak ${s.peak.toFixed(2)}  gain ${s.gain.toFixed(2)}${nav ? "  NAV" : ""}\n` +
          `mass ${mass.x.toFixed(3)}  ret ${reticle.x.toFixed(3)}  wind ${wind.x.toFixed(3)}  punch ${punch.x.toFixed(3)}\n` +
          `${awake ? "awake" : "asleep"}  writes ${writes}  rig p95 ${stats.p95Ms.toFixed(3)}ms`;
      }
    }
  };
  gsap.ticker.add(tick);

  if (dev) assertOwnership(tl);

  return {
    signal: sig.state,
    get tier() {
      return tier;
    },
    hold,
    refresh,
    predict: () => tPred,
    destroy() {
      gsap.ticker.remove(tick);
      window.clearTimeout(introTimer);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchmove", engage);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onAnchorClick, { capture: true });
      window.removeEventListener("pageshow", onRestore);
      window.removeEventListener("popstate", onRestore);
      document.removeEventListener("visibilitychange", onVisible);
      ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
      live.forEach((a) => a.kill());
      live.clear();
      vshakeTw?.kill();
      // 감싸개는 "" · 자유 채널은 GSAP 캐시에서 지운다 (spec §7.4)
      [wm, videoFx, ...planes].forEach((n) => n && (n.style.transform = ""));
      if (massFrames.length) gsap.set(Array.from(el.querySelectorAll("[data-plate] [data-frame],[data-doors],[data-sat] [data-frame]")), { clearProps: "y,scaleX,scaleY" });
      if (corners.length) gsap.set(corners, { clearProps: "xPercent,yPercent" });
      if (vf) gsap.set(vf, { clearProps: "scale" });
      if (wall) {
        gsap.killTweensOf(wall);
        gsap.set(wall, { clearProps: "x,y" });
      }
      if (hint) gsap.set(hint, { clearProps: "transform,opacity,visibility" });
      if (hintFill) gsap.set(hintFill, { clearProps: "transform" });
      el.removeAttribute("data-engaged");
      el.removeAttribute("data-feel-win");
      overlay?.remove();
      if (dev && debugWin.__feel) delete debugWin.__feel;
    },
  };
}

/* ── 개발용 검사 ── */

/** 소유권 (spec §2.6): 타임라인은 손맛 감싸개([data-fx])와 손맛 채널을 건드리지 않는다 */
export function assertOwnership(tl: gsap.core.Timeline) {
  const FREE: Array<[string, string[]]> = [
    ["[data-plate] [data-frame],[data-sat] [data-frame],[data-doors]", ["y", "scale", "scaleX", "scaleY"]],
    ["[data-corner]", ["xPercent", "yPercent"]],
    ["[data-vf]", ["scale"]],
    ["[data-wall]", ["x", "y"]],
  ];
  tl.getChildren(true, true, false).forEach((tw) => {
    const t = tw as gsap.core.Tween;
    const vars = t.vars as Record<string, unknown>;
    const from = (vars.startAt ?? {}) as Record<string, unknown>;
    t.targets().forEach((n: unknown) => {
      if (!(n instanceof Element)) return;
      if (n.closest("[data-fx]") === n) console.error("[feel] timeline targets rig wrapper", n, vars);
      FREE.forEach(
        ([sel, keys]) =>
          n.matches(sel) &&
          keys.some((k) => k in vars || k in from) &&
          console.error("[feel] timeline tweens rig channel", sel, keys, vars),
      );
    });
  });
}

/** 읽는 시간 (spec §5.3): 글 상자가 다 나타난 뒤 첫 퇴장까지의 안정 구간이 최소값 이상인지.
    상자 안에서 일어나는 손바꿈(예: 오도미터 라벨 0 → 1)은 마지막 리빌이 시작되기 전의 퇴장이므로 세지 않는다 */
export type DwellBox = {
  name: string;
  el: HTMLElement;
  min: number;
  /** 상자 밖 대상으로 끝나는 리빌 (숫자 릴의 위치 p 등) */
  extraEnd?: number;
  /** 퇴장 대신 이 시각까지 (예: ③ 첫 금이 가는 시각) */
  until?: number;
};
export function assertDwell(tl: gsap.core.Timeline, boxes: DwellBox[]) {
  const kids = tl.getChildren(false, true, false) as gsap.core.Tween[];
  const alpha = (v: Record<string, unknown>) => (v.opacity ?? v.autoAlpha) as number | undefined;
  const bad: string[] = [];
  boxes.forEach((b) => {
    const mine = kids
      .filter((tw) => tw.targets().some((n: unknown) => n instanceof Element && (n === b.el || b.el.contains(n))))
      .map((tw) => ({ a: alpha(tw.vars as Record<string, unknown>), s: tw.startTime(), e: tw.startTime() + tw.totalDuration() }))
      .filter((x) => x.a !== undefined);
    const ins = mine.filter((x) => (x.a as number) > 0.5);
    if (!ins.length) return;
    const revealStart = Math.max(...ins.map((x) => x.s));
    const revealEnd = Math.max(b.extraEnd ?? -Infinity, ...ins.map((x) => x.e));
    const exits = mine.filter((x) => (x.a as number) <= 0.5 && x.s >= revealStart).map((x) => x.s);
    const exitStart = Math.min(b.until ?? Infinity, ...exits);
    const gap = exitStart - revealEnd;
    if (!(gap >= b.min - 1e-6)) bad.push(`${b.name} ${gap.toFixed(3)}u < ${b.min}u`);
  });
  if (bad.length) console.error("[feel] dwell too short:", bad.join(" · "));
  return bad;
}
