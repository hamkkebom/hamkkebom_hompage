import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import { GATHER, PEOPLE_RISE, PETALS, SHARDS } from "./storyData";
import { assertDwell, createStoryFeel, deviceTier, type Hit, type StoryFeel } from "./storyFeel";
import { reelPos } from "./velocity";

gsap.registerPlugin(ScrollTrigger, CustomEase);

let easesReady = false;
function ensureEases() {
  if (easesReady) return;
  CustomEase.create("hb.cam", "M0,0 C0.65,0 0.35,1 1,1"); // 카메라·브래킷·매치컷
  CustomEase.create("hb.reveal", "M0,0 C0.16,1 0.3,1 1,1"); // 마스크 드러내기
  CustomEase.create("hb.exit", "M0,0 C0.7,0 0.84,0 1,1"); // 퇴장
  // 창호 미닫이: 2.5% 안으로 조였다가 열린다 (spec §3.2)
  CustomEase.create("hb.door", "M0,0 C0.12,0 0.2,-0.03 0.3,-0.022 C0.46,-0.01 0.52,0.7 1,1");
  // 한 번 넘쳤다 자리 잡는 곡선 (숫자·초점 충격)
  CustomEase.create("hb.settle", "M0,0 C0.2,0.9 0.32,1.03 0.52,1.016 C0.7,1.004 0.84,1 1,1");
  easesReady = true;
}

/** 뷰파인더 무대(01·02)가 끝나는 시각. 승인된 벽(03)·봄(04)과 마무리는 예전 시각(무대 끝 = 3.1) + SHIFT 에 놓는다.
    무대 장면 간격(1.65)은 슬레이트 글이 다 오른 뒤(트윈 끝 기준) 0.85 unit(데스크톱 약 300px) 이상 멈춰 읽히도록 잡았다 —
    개발 빌드의 읽는 시간 검사(assertDwell, spec §5.3)가 지킨다 */
const HANDOFF = 12.1;
const SHIFT = HANDOFF - 3.1;
const o = (t: number) => t + SHIFT;
/** 03 벽 글귀(「비싸고, 느리고, 어려운 / 늘 하던 방식」)가 다 오른 뒤 금이 가기 전까지 멈춰 읽히는 시간 (spec §5.3) */
const WALL_HOLD = 0.55;
/** 벽이 깨진 뒤의 03 시각 — 벽 글귀가 읽힐 시간만큼 뒤로 민다 */
const o2 = (t: number) => o(t) + WALL_HOLD;
/** 03 AI 영상 제작: 고객 영상 장면(라벨)이 다 놓인 뒤 0.85u 이상 읽히도록 04 부터는 EXT 만큼 더 뒤로 민다 */
const EXT = 0.85 + WALL_HOLD;
const q = (t: number) => o(t) + EXT;

/** 타임라인 단위 시각 (1 unit ≈ 데스크톱 40vh 스크롤) */
export const T = {
  gate: 0,
  ch1: 1.0,
  /** 01 헐버트 프로젝트 · 장면 1 — 렌즈 앞에 모인 조선의 아이들 (문이 열리면 보이는 사람들) */
  s1: 1.75,
  /** 장면 2 — 장기판을 둘러싼 사람들 */
  s2: 3.4,
  /** 매치컷 → 장면 3 서촌 한옥 전시 액자 */
  cut: 5.05,
  /** 장면 3' — 액자가 옆으로 물러나고 헐버트(사람)가 주인공이 된다 (슬레이트 3은 그대로) */
  s3p: 6.05,
  /** 02 꿈꾸는 아리랑 · 장면 4 — 아리랑 전시 */
  s4: 7.05,
  /** 장면 5 — 꿈꾸는 아리랑 AI 영상 공모전 */
  s5: 8.7,
  /** 모여드는 인화 — 우리의 프로젝트 */
  sheet: 10.35,
  handoff: HANDOFF,
  /** 03 AI 영상 제작 — 벽이 거의 다 선 뒤에 글이 오른다 */
  wallText: o(3.7),
  shatter: o2(4.4),
  ch2Head: o2(4.6),
  /** 고객 영상 장면 */
  works: o2(5.1),
  /** 04 별님 · 매칭설명회 */
  ch3: q(6.1),
  people: q(6.3),
  /** 영상이 다 걷힌 뒤에 04 제목이 오른다 — 사람들은 그보다 조금 먼저 아래에서 솟기 시작해 제목·설명·일정과 함께 자리 잡는다 */
  ch3Head: q(6.62),
  finale: q(8.4),
  finalIn: q(8.9),
};

/** 먹벽: 셔터가 닫히는 그 자리(인화 묶음 한가운데)에서 곧바로 번진다 — 맺음말이 빠진 뒤 빈 종이만 남는 프레임이 없게.
    파편은 처음부터 불투명하게 나타나 자라기만 하고(반투명 벽이 글 위에 겹치는 순간 없음), 중심에서 먼 왼쪽 글 단에는
    맺음말이 다 빠진 뒤에야 닿는다. 마지막 파편이 다 자라는 시각이 WALL_DONE */
const WALL_AT = T.handoff + 0.2;
const SHARD_GROW = 0.25;
const WALL_DONE = WALL_AT + SHARD_GROW + Math.max(...SHARDS.map((s) => Math.max(s.rankD, s.rankM))) * 0.008;
/** 영상 재생 구간 — 벽이 깨지기 직전부터만 (벽 뒤에서 디코드하지 않는다) */
const PLAY_FROM = T.shatter - 0.15;
const PLAY_TO = q(6.3);
/** 헤더를 투명·흰 글씨로 바꾸는 어두운 구간 — 벽이 화면을 다 덮은 뒤부터 */
const DARK_FROM = WALL_DONE + 0.02;
/** 영상이 아래에서부터 걷히므로 맨 위(헤더 뒤)가 드러나는 무렵까지 어둡게 둔다 */
const DARK_TO = T.ch3 + 0.4;
/** 04 꽃잎 펄럭임(CSS)을 켜는 구간 — 이야기 무대가 고정돼 있는 동안만 */
const SPRING_FROM = T.ch3 - 0.2;
/** 파편이 다 흩어지는 시각 */
const SHATTER_END = T.shatter + 0.28 + 1.2;
/* 나가는 줄이 다 사라진 뒤(0.22 + 줄 4개 × 0.02 = 0.30)에 들어온다 — 두 슬레이트의 글이 반투명하게 포개지는 프레임이 없다 */
const HIDE_GAP = 0.32;
/** 손맛(storyFeel)이 쓰는 시각들 */
export const TX = { WALL_AT, WALL_DONE, SHATTER_END, HIDE_GAP };

/** 장 번호 (레일·미리 받기) */
const chapterOf = (t: number) => (t < T.s4 ? 1 : t < T.handoff + 0.4 ? 2 : t < T.ch3 ? 3 : 4);
/** 장마다 미리 받을 사진의 대기열 순서 범위 (ScrollStory 의 data-order) */
export const CHAPTER_ORDERS: Record<number, [number, number]> = { 2: [40, 150], 3: [150, 200], 4: [200, 300] };

/** 레일·포커스 이동 시 도착할 지점 */
const JUMPS: Record<string, number> = {
  ch1: 1.5,
  ch2: T.s4 + 0.95,
  ch3: T.works + 0.75,
  ch4: T.ch3Head + 0.75,
  final: T.finalIn + 1.1,
};

export type StoryOpts = {
  stacked: boolean;
  fine: boolean;
  classic: boolean;
  spacer: HTMLElement | null;
  /** ?feel=a — 예전 Lenis·scrub 값으로 나란히 비교 (spec §4.2) */
  feelA?: boolean;
  /** 예측 위치가 다음 장으로 넘어가면 — 그 장의 사진을 대기열 앞으로 */
  onPredict?: (chapter: number) => void;
};
export type StoryApi = { jump(id: string, immediate?: boolean): void; hold(ms: number): void; cleanup(): void };
type Rect = { L: number; T: number; W: number; H: number };

const VIDEO_POSTER = "/renewal/people-mosaic.webp";
const VIDEO_POSTER_M = "/renewal/people-mosaic-960.webp";

export function buildStory(
  el: HTMLElement,
  opts: StoryOpts,
  scrollTo: (y: number, immediate?: boolean, duration?: number) => void,
): StoryApi {
  ensureEases();
  const { stacked, fine, classic, spacer } = opts;
  /* 시작 등급: 약한 기기는 lite — 파편 3D 회전·미리 칠하기 수는 빌드 때 정한다 (spec §6.4) */
  const tier0 = deviceTier(stacked);
  const all = <E extends Element = HTMLElement>(sel: string, scope: ParentNode = el) => Array.from(scope.querySelectorAll<E>(sel));
  const one = (sel: string, scope: ParentNode = el) => scope.querySelector<HTMLElement>(sel)!;
  /* 글·사진은 100svh 상자(data-safe) 기준, 배경은 100lvh 무대 전체. 리프레시 때마다 다시 읽는다 */
  const safe = one("[data-safe]");
  const vw = (n: number) => (el.clientWidth / 100) * n;
  const vh = (n: number) => (safe.clientHeight / 100) * n;
  const shown = (n: HTMLElement) => n.offsetParent !== null;

  /** transform 을 무시한 무대 기준 사각형 (offset 체인) */
  const rectOf = (node: HTMLElement): Rect => {
    let L = 0,
      Tp = 0,
      n: HTMLElement | null = node;
    while (n && n !== el) {
      L += n.offsetLeft;
      Tp += n.offsetTop;
      n = n.offsetParent as HTMLElement | null;
    }
    return { L, T: Tp, W: node.offsetWidth, H: node.offsetHeight };
  };

  const plate = (id: string) => one(`[data-plate="${id}"]`);
  const sat = (id: string) => one(`[data-sat="${id}"]`);
  const imgOf = (fig: HTMLElement) => one("[data-img]", fig);
  const frameOf = (fig: HTMLElement) => one("[data-frame]", fig);
  const maskOf = (fig: HTMLElement) => one("[data-mask]", fig);
  const capOf = (fig: HTMLElement) => fig.querySelector<HTMLElement>("[data-cap]");

  const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });

  /* ── 헬퍼 ── */
  /* 미리 칠하기 (spec §6.3): 드러나기 0.4u 전에 거의 투명(0.001)하게 켜 둔다 — 첫 등장 프레임에 래스터가 몰리지 않게.
     한 번에 두 장(lite 한 장)까지만 */
  const warm: [number, number][] = [];
  function prewarm(fig: HTMLElement, t: number) {
    const from = Math.max(0, t - 0.4);
    if (warm.filter(([a, b]) => a < t && from < b).length >= (tier0 === "lite" ? 1 : 2)) return;
    warm.push([from, t]);
    tl.set(fig, { autoAlpha: 0.001 }, from);
  }
  function reveal(fig: HTMLElement, dir: string, t: number, d = 0.55) {
    if (!shown(fig)) return;
    tl.fromTo(fig, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.18 }, t);
    prewarm(fig, t);
    const prop = dir === "left" || dir === "right" ? "xPercent" : "yPercent";
    const sign = dir === "left" || dir === "top" ? -1 : 1;
    tl.fromTo(maskOf(fig), { [prop]: sign * 101 }, { [prop]: 0, duration: d, ease: "hb.reveal" }, t);
    tl.fromTo(imgOf(fig), { [prop]: -sign * 101 }, { [prop]: 0, duration: d, ease: "hb.reveal" }, t);
  }
  function kenBurns(fig: HTMLElement, from: number, to: number, t: number, d: number) {
    if (!shown(fig)) return;
    tl.fromTo(imgOf(fig), { scale: from }, { scale: to, duration: d, ease: "none" }, t);
  }
  /* 글자(라벨·슬레이트·장 제목)는 visibility 대신 opacity 로만 숨긴다 — 화면낭독기·키보드에서 사라지지 않게 */
  function capIn(fig: HTMLElement, t: number) {
    const c = capOf(fig);
    if (c && shown(c)) tl.fromTo(c, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35, ease: "hb.reveal" }, t);
  }
  function capOut(fig: HTMLElement, t: number) {
    const c = capOf(fig);
    if (c && shown(c)) tl.to(c, { opacity: 0, y: -6, duration: 0.25, ease: "hb.exit" }, t);
  }
  function out(fig: HTMLElement, t: number, vars: gsap.TweenVars = {}) {
    if (!shown(fig)) return;
    tl.to(fig, { autoAlpha: 0, scale: 0.96, duration: 0.3, ease: "hb.exit", ...vars }, t);
  }
  function satOut(fig: HTMLElement, t: number, rise: number) {
    capOut(fig, t);
    if (shown(fig)) tl.to(fig, { y: () => -vh(rise), autoAlpha: 0, duration: 0.4, ease: "hb.exit" }, t);
  }
  /* 글 줄은 마스크로 자르지 않는다 — 투명도와 짧은 상승(줄 높이의 36%)으로만 나타난다.
     스크롤이 어디서 멈춰도 획이 잘린 글자(「꿈꾸느」「별닌」 같은)가 보이지 않는다 */
  const linesOf = (box: HTMLElement) => all("[data-line]", box);
  const LINE_IN = { opacity: 0, yPercent: 36 };
  const lineIn = (d: number, stagger = 0) => ({ opacity: 1, yPercent: 0, duration: d, ease: "hb.reveal", stagger });
  const lineOut = (d: number, stagger = 0) => ({ opacity: 0, yPercent: -28, duration: d, ease: "power2.in", stagger });
  function showLines(box: HTMLElement, t: number, d = 0.4, stagger = 0.04) {
    tl.set(box, { opacity: 1 }, t);
    tl.fromTo(linesOf(box), LINE_IN, lineIn(d, stagger), t);
  }
  /** 나가는 글은 짧게 — 들어오는 글은 HIDE_GAP 뒤에 시작해 두 슬레이트의 줄이 겹치지 않는다 */
  const HIDE_D = 0.22;
  const HIDE_STAGGER = 0.02;
  function hideLines(box: HTMLElement, t: number) {
    const ls = linesOf(box);
    tl.to(ls, lineOut(HIDE_D, HIDE_STAGGER), t);
    tl.set(box, { opacity: 0 }, t + HIDE_D + HIDE_STAGGER * ls.length);
  }

  /* ── 뷰파인더 브래킷 ── */
  const corners = all("[data-corner]");
  const cross = one("[data-cross]");
  const vf = one("[data-vf]");
  const G = stacked ? 10 : 14;
  const ARM = stacked ? 18 : 26;
  const cornerX = (k: string, r: Rect) => {
    const x = k[1] === "l" ? r.L - G : r.L + r.W + G - ARM;
    // 세로형: 브래킷도 다른 요소처럼 화면 양옆 16px 여백 안쪽에 둔다
    return stacked ? Math.min(Math.max(x, 16), el.clientWidth - 16 - ARM) : x;
  };
  const cornerY = (k: string, r: Rect) => (k[0] === "t" ? r.T - G : r.T + r.H + G - ARM);
  function frameTo(to: () => Rect, t: number, d: number, ease = "hb.cam", from?: () => Rect) {
    corners.forEach((c) => {
      const k = c.dataset.corner!;
      const vars = { x: () => cornerX(k, to()), y: () => cornerY(k, to()), duration: d, ease };
      if (from) tl.fromTo(c, { x: () => cornerX(k, from()), y: () => cornerY(k, from()) }, vars, t);
      else tl.to(c, vars, t);
    });
    const cv = { x: () => to().L + to().W / 2 - 7, y: () => to().T + to().H / 2 - 7, duration: d, ease };
    if (from) tl.fromTo(cross, { x: () => from().L + from().W / 2 - 7, y: () => from().T + from().H / 2 - 7 }, cv, t);
    else tl.to(cross, cv, t);
  }
  /* 초점 맞춤: 십자선이 잠깐 켜졌다 꺼진다(스크럽 — 되감아도 같다).
     뷰파인더가 「착」 자리 잡는 것은 시간 기반 충격(AF lock)이다 — 앞으로 지날 때만, 320ms (spec §2.4) */
  const hits: Hit[] = [];
  const AF_FROM = stacked ? 1.025 : 1.035;
  function focusLock(t: number, center: () => Rect) {
    tl.to(cross, { autoAlpha: 0.9, duration: 0.06 }, t);
    tl.to(cross, { autoAlpha: 0, duration: 0.15 }, t + 0.1);
    let origin = "50% 50%";
    hits.push({
      at: t,
      kind: "af",
      skim: "skip",
      prep: () => {
        const r = center();
        origin = `${r.L + r.W / 2}px ${r.T + r.H / 2}px`;
      },
      fire: () =>
        gsap.fromTo(vf, { scale: AF_FROM, transformOrigin: origin }, { scale: 1, duration: 0.32, ease: "back.out(2.4)", overwrite: "auto" }),
    });
  }
  /* 도착: 사진 층이 살짝 가라앉았다 제자리 — 질량 스프링을 걷어찬다 (v0 8 → 정점 ≈ 0.36, spec §1.4 · §2.4).
     쓰는 것은 손맛(사진 층의 yPercent·scale)이다 — 타임라인은 사진 층을 움직이지 않는다 */
  function arrival(t: number, kick: number) {
    hits.push({ at: t, kind: "arrive", skim: "halve", fire: (k, _F, rig) => rig.kick("mass", kick * k) });
  }
  function travel(t: number) {
    tl.to(cross, { autoAlpha: 0.55, duration: 0.08 }, t);
  }

  /* ── 요소 ── */
  const H = { h1: plate("h1"), h2: plate("h2"), h3: plate("h3"), h3p: plate("h3p"), h4: plate("h4"), h5: plate("h5") };
  const S = {
    s3a: sat("s3a"),
    s4a: sat("s4a"),
    s5a: sat("s5a"),
    s5b: sat("s5b"),
  };
  const R = (n: HTMLElement) => () => rectOf(n);
  const driftOf = (fig: HTMLElement) => one("[data-drift]", fig);
  const drift = (fig: HTMLElement, from: number, to: number, t: number, d: number) => {
    if (shown(fig)) tl.fromTo(driftOf(fig), { y: () => vh(from) }, { y: () => vh(to), duration: d }, t);
  };

  const letters = all("[data-letter]");
  const [L0, L2] = letters;
  const letterPx = all("[data-letter-px]");
  const intro = one("[data-intro]");
  const introFoot = one("[data-intro-foot]");
  const ghost = one("[data-ghost]");
  const doors = one("[data-doors]");
  const spot = one("[data-spot]");
  const colHead = one('[data-col-head="1"]');
  const colHead2 = one('[data-col-head="2"]');
  /** 장 제목: 번호 → 제목 줄. 글자 단위로 쪼개지 않는다 */
  const headIn = (box: HTMLElement, t: number) => {
    tl.set(box, { opacity: 1 }, t);
    tl.fromTo(all("[data-num]", box), LINE_IN, lineIn(0.4), t);
    tl.fromTo(all("[data-line]", box), LINE_IN, lineIn(0.5), t + 0.05);
  };
  const headOut = (box: HTMLElement, t: number) => {
    tl.to([...all("[data-num]", box), ...all("[data-line]", box)], lineOut(0.25, 0.02), t);
    tl.set(box, { opacity: 0 }, t + 0.3);
  };
  const lead = one("[data-lead]");
  const slate = (id: string) => one(`[data-slate="${id}"]`);
  const odoLabels = all("[data-odo-label]");
  /* ── 숫자 릴 (spec §3.4): 위치 p 를 타임라인이 0→1 로 굴리고 sync() 가 그린다(같은 값이면 쓰지 않는다).
     같은 숫자가 데스크톱·휴대폰 본문에 둘 있을 수 있다 — 같은 상자로 함께 그린다 ── */
  type ReelBox = { p: number; drawn: number; cols: { strip: HTMLElement; k: number; n: number; from: number; to: number }[] };
  const reelBoxes = new Map<string, ReelBox>();
  all("[data-reel]").forEach((r) => {
    const id = r.dataset.reel!;
    const to = r.dataset.to!,
      from = r.dataset.from!;
    const box = reelBoxes.get(id) ?? { p: 1, drawn: 1, cols: [] };
    all("[data-strip]", r).forEach((strip, k) => box.cols.push({ strip, k, n: to.length, from: Number(from[k]), to: Number(to[k]) }));
    reelBoxes.set(id, box);
  });
  const paintReels = (force = false) => {
    reelBoxes.forEach((b) => {
      if (!force && b.p === b.drawn) return;
      b.drawn = b.p;
      b.cols.forEach((c) => {
        c.strip.style.transform = `translate3d(0,${(-(reelPos(b.p, c.k, c.n, c.from, c.to) / 11) * 100).toFixed(3)}%,0)`;
      });
    });
  };
  /** 릴 하나: at 부터 d 동안 굴러 정확한 값에 멈추고, 앞으로 지나갈 때만 한 번 「착」 (숫자 상자만 — 글은 움직이지 않는다) */
  function reel(id: string, at: number, d: number, lock: "settle" | "odo" = "settle") {
    const box = reelBoxes.get(id);
    if (!box) return;
    tl.fromTo(box, { p: 0 }, { p: 1, duration: d, ease: "none" }, at);
    const settle = all(`[data-settle="${id}"]`);
    hits.push({
      at: at + d,
      kind: `reel-${id}`,
      skim: "halve",
      fire: (k) =>
        lock === "odo"
          ? gsap
              .timeline()
              .fromTo(settle, { yPercent: 0 }, { yPercent: 6 * k, duration: 0.09, ease: "power2.out" })
              .to(settle, { yPercent: 0, duration: 0.2, ease: "hb.settle" })
          : gsap.fromTo(
              settle,
              { scale: 1 + 0.04 * k, transformOrigin: "50% 80%" },
              { scale: 1, duration: 0.3, ease: "hb.settle", overwrite: "auto" },
            ),
    });
  }
  const gather = one("[data-gather]");
  const prints = all("[data-print]").filter(shown);
  const rail = one("[data-rail]");
  const railFill = one("[data-rail-fill]");
  const railBar = one("[data-railbar-fill]");
  const railItems = all("[data-rail-item]");
  const skip = one("[data-skip]");
  /** 오른쪽 장 레일이 보이면(≥1280px 데스크톱) 사진은 레일 왼쪽까지만 — 레일이 사진 위에 겹치지 않게 */
  const railGutter = () => (shown(rail) ? 132 : 16);

  /* ════════════ 0. 관문 — 「함께」와 「봄」 사이에서 「보다」가 열린다 ════════════ */
  const wordRect = (): Rect => {
    const a = rectOf(L0),
      b = rectOf(L2);
    const pad = vw(1.4);
    const L = Math.min(a.L, b.L) - pad;
    const Tp = Math.min(a.T, b.T) + a.H * 0.04 - pad * 0.6;
    return { L, T: Tp, W: Math.max(a.L + a.W, b.L + b.W) + pad - L, H: Math.max(a.H, b.H) * 0.92 + pad * 1.2 };
  };
  const gapPx = () => (stacked ? 14 : vw(2.6));
  tl.addLabel("intro", 0);
  tl.fromTo(corners, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, 0.02);
  tl.fromTo(cross, { autoAlpha: 0 }, { autoAlpha: 0.6, duration: 0.25 }, 0.02);
  // 브래킷은 문이 다 놓이는 순간(0.95) 문 사각형에 닿는다
  frameTo(R(H.h1), 0.3, 0.65, "hb.cam", wordRect);
  // 안내 문구: CSS 페이드는 안쪽 span(introInner) 이, 스크롤 퇴장은 바깥 p 가 맡는다 — 같은 노드를 두고 다투지 않게.
  // 시작값을 명시해 두어 CSS 애니메이션 도중에 기록된 opacity 0 이 다시 쓰이지 않는다.
  tl.fromTo(intro, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: () => -vh(2), duration: 0.45, ease: "hb.exit", immediateRender: false }, 0.15);
  tl.fromTo(introFoot, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.3, ease: "hb.exit", immediateRender: false }, 0.1);
  // 첫 화면의 옅은 사람들은 문이 놓이기 전에 걷힌다 (같은 아이들이 문 뒤에서 다시 나온다)
  tl.fromTo(ghost, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.45, ease: "power1.in", immediateRender: false }, 0.1);
  // 글자는 문 바깥으로 벌어지되 화면 양끝 여백(16px) 안에 머문다 — 어떤 폭에서도 「봄」이 화면 밖으로 잘리지 않는다.
  // 데스크톱에서 문 옆 자리가 글자보다 좁으면(문이 오른쪽에 놓이는 좁은 노트북) 두 글자를 같은 비율로 줄여 자리에 맞춘다 —
  // 카메라가 한 걸음 물러나며 두 낱말 사이로 문이 들어오는 장면. 세로형은 글자가 먼저 흐려지므로 줄이지 않는다
  const EDGE = 16;
  const fitK = () => {
    if (stacked) return 1;
    const a = rectOf(L0),
      b = rectOf(L2),
      h = rectOf(H.h1),
      g = gapPx();
    const kL = (h.L - g - EDGE) / a.W;
    const kR = (el.clientWidth - EDGE - (h.L + h.W + g)) / b.W;
    return Math.max(0.5, Math.min(1, kL, kR));
  };
  const splitL = () => {
    const a = rectOf(L0);
    // 오른쪽 끝(문 쪽)을 기준으로 줄어든다 — 줄어든 왼쪽 끝도 여백 안
    return Math.max(EDGE + a.W * fitK() - (a.L + a.W), rectOf(H.h1).L - gapPx() - (a.L + a.W));
  };
  const splitR = () => {
    const b = rectOf(L2),
      h = rectOf(H.h1);
    return Math.min(el.clientWidth - EDGE - b.W * fitK() - b.L, h.L + h.W + gapPx() - b.L);
  };
  // 세로형은 아래 흐려짐 트윈이 크기를 맡는다 — 같은 속성을 두 트윈이 함께 쓰지 않게 여기서는 x 만
  const fitFrom = (o: string) => (stacked ? {} : { scale: 1, transformOrigin: o });
  const fitTo = stacked ? {} : { scale: fitK };
  // 0–0.06 죽은 구간(트랙패드 떨림 흡수) → 0.06–0.20 예비 동작: 두 낱말이 갈라지기 전에 서로 다가선다 (spec §3.2)
  const GATHER_X = () => vw(stacked ? 0.8 : 0.6);
  tl.fromTo(L0, { x: 0 }, { x: GATHER_X, duration: 0.14, ease: "power2.inOut" }, 0.06);
  tl.fromTo(L2, { x: 0 }, { x: () => -GATHER_X(), duration: 0.14, ease: "power2.inOut" }, 0.06);
  tl.fromTo(L0, { x: GATHER_X, ...fitFrom("100% 50%") }, { x: splitL, ...fitTo, duration: 0.75, ease: "hb.cam", immediateRender: false }, 0.2);
  tl.fromTo(L2, { x: () => -GATHER_X(), ...fitFrom("0% 50%") }, { x: splitR, ...fitTo, duration: 0.75, ease: "hb.cam", immediateRender: false }, 0.2);
  // 레일·건너뛰기는 글자가 흐려지기 시작한 뒤에 — 「봄」 위로 레일이 지나가지 않게
  tl.fromTo([rail, skip], { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.95);
  // 창호 미닫이: 글자가 벌어지는 틈에 닫힌 문이 놓이고, 문이 열리면 사람들이 있다.
  // 데스크톱은 글자가 흐려지기 시작할 때(0.7) 문이 놓인다 — 「봄」이 문짝 위에 겹쳐 보이지 않게
  if (stacked) tl.fromTo(doors, { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "hb.reveal" }, 0.55);
  else tl.fromTo(doors, { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.25, ease: "hb.reveal" }, 0.7);
  // 글자가 카메라를 스쳐 지나간다: 흐려지며 1.06 까지 다가온다 (크기는 안쪽 [data-letter-px] — 맞춤 배율과 다른 노드)
  if (stacked) {
    // 세로형: 글자가 화면 밖으로 밀려나며 가장자리에 조각이 남지 않도록 움직이는 동안 흐려진다
    tl.to(letters, { autoAlpha: 0, duration: 0.4, ease: "power2.in" }, 0.2);
    tl.fromTo(letterPx, { scale: 1 }, { scale: 1.06, duration: 0.4, ease: "power2.in" }, 0.2);
  } else {
    tl.to(letters, { autoAlpha: 0, duration: 0.3, ease: "power2.in" }, 0.7);
    tl.fromTo(letterPx, { scale: 1 }, { scale: 1.06, duration: 0.3, ease: "power2.in" }, 0.7);
  }
  tl.set(H.h1, { autoAlpha: 1 }, 0.85);
  kenBurns(H.h1, 1.14, 1.02, 0.85, T.s2 - 0.85);
  // 문틈 빛: 문이 놓이면 가운데에서 위아래로 빛줄이 선다 → 문이 안으로 조이며 빛줄이 가늘어진다 → 열리며 빛이 쏟아진다
  const seam = one("[data-seam]");
  const seamGlow = one("[data-seam-glow]");
  const SEAM_AT = stacked ? 0.55 : 0.7;
  tl.fromTo(seam, { scaleY: 0, scaleX: 1, opacity: 1 }, { scaleY: 1, duration: 0.15, ease: "power2.out" }, SEAM_AT);
  tl.fromTo(seamGlow, { opacity: 0, scaleX: 1 }, { opacity: 1, duration: 0.15, ease: "power2.out" }, SEAM_AT);
  tl.to(seam, { scaleX: 0.4, opacity: 0.5, duration: 0.17, ease: "power2.inOut" }, 0.95);
  tl.to(seam, { opacity: 0, duration: 0.18, ease: "power1.in" }, 1.12);
  tl.to(seamGlow, { scaleX: 9, opacity: 0, duration: 0.4, ease: "power2.out" }, 0.95);
  tl.fromTo(one('[data-door="l"]'), { xPercent: 0 }, { xPercent: -101, duration: 0.55, ease: "hb.door" }, 0.95);
  tl.fromTo(one('[data-door="r"]'), { xPercent: 0 }, { xPercent: 101, duration: 0.55, ease: "hb.door" }, 0.95);
  tl.set(doors, { autoAlpha: 0 }, 1.51);

  /* ════════════ 01. 헐버트 프로젝트 ════════════ */
  tl.addLabel("ch1", T.ch1);
  headIn(colHead, T.ch1);
  tl.fromTo(spot, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, 1.05);
  showLines(lead, 1.15, 0.5, 0.08);
  focusLock(1.5, R(H.h1));
  arrival(1.5, 8);
  capIn(H.h1, 1.55);

  /* 장면 1 — 렌즈 앞에 모인 조선의 아이들 */
  tl.addLabel("s1", T.s1);
  hideLines(lead, T.s1);
  showLines(slate("1"), T.s1 + HIDE_GAP);

  /* 장면 2 — 장기판 하나를 둘러싼 사람들 (조선 기록 사진) */
  tl.addLabel("s2", T.s2);
  hideLines(slate("1"), T.s2);
  capOut(H.h1, T.s2);
  reveal(H.h2, "bottom", T.s2, 0.5);
  kenBurns(H.h2, 1.12, 1.02, T.s2, T.cut - T.s2);
  travel(T.s2);
  frameTo(R(H.h2), T.s2, 0.5);
  out(H.h1, T.s2 + 0.15, { scale: 0.97 });
  showLines(slate("2"), T.s2 + HIDE_GAP);
  focusLock(T.s2 + 0.5, R(H.h2));
  capIn(H.h2, T.s2 + 0.4);

  /* 매치컷 — 장기 사진이 한옥 창살 앞 전시 액자 속 그 사진으로 들어간다.
     액자 사진 속 인화지 위치(실측): 중심 50.0% / 43.8%, 폭 30.3%, 높이 29.0% (종횡비 약 1.2).
     장기 사진(1.489)은 줄어드는 동안 좌우가 잘려 인화지와 같은 비율·같은 크롭이 된다 */
  const PRINT = { cx: 0.5, cy: 0.438, h: 0.29 };
  // 1.489 × (1 − 0.08 − 0.114) ≈ 1.2 · 서 있는 아이가 인화지에서와 같은 자리에 오도록 왼쪽을 덜 자른다
  const CLIP_L = 0.08,
    CLIP_R = 0.114;
  const cut = () => {
    const f2 = rectOf(H.h2),
      m2 = rectOf(maskOf(H.h2)),
      f3 = rectOf(H.h3),
      m3 = rectOf(maskOf(H.h3));
    const pcx = m3.L + PRINT.cx * m3.W,
      pcy = m3.T + PRINT.cy * m3.H;
    const s = (PRINT.h * m3.H) / m2.H;
    // 좌우를 비대칭으로 자르면 보이는 부분의 중심이 옮겨 가므로 그만큼 보정한다
    const clipShift = ((CLIP_R - CLIP_L) / 2) * f2.W * s;
    return { dx: pcx - (f2.L + f2.W / 2) + clipShift, dy: pcy - (f2.T + f2.H / 2), s, ox: pcx - f3.L, oy: pcy - f3.T };
  };
  const CUT_D = 0.8;
  tl.addLabel("s3", T.cut);
  // 큰 사진이 화면을 채우는 동안에는 스포트라이트(전체 화면 그라디언트)를 내려 합성 비용을 줄인다
  tl.to(spot, { autoAlpha: 0, duration: 0.1 }, T.cut);
  tl.to(spot, { autoAlpha: 1, duration: 0.3 }, T.cut + CUT_D);
  tl.fromTo(H.h2, { x: 0, y: 0, scale: 1 }, { x: () => cut().dx, y: () => cut().dy, scale: () => cut().s, duration: CUT_D, ease: "hb.cam" }, T.cut);
  tl.fromTo(
    frameOf(H.h2),
    { clipPath: "inset(0% 0% 0% 0%)" },
    { clipPath: `inset(0% ${CLIP_R * 100}% 0% ${CLIP_L * 100}%)`, duration: CUT_D, ease: "hb.cam" },
    T.cut,
  );
  tl.fromTo(
    H.h3,
    { x: () => -cut().dx, y: () => -cut().dy, scale: () => 1 / cut().s, transformOrigin: () => `${cut().ox}px ${cut().oy}px` },
    { x: 0, y: 0, scale: 1, duration: CUT_D, ease: "hb.cam", transformOrigin: () => `${cut().ox}px ${cut().oy}px` },
    T.cut,
  );
  // 액자 사진 원본은 600px 이다. 줌 앞부분(4–5배)에서는 보이지 않다가 배율이 약 2.2배 아래로 내려온 뒤에야
  // 천천히(power1.in) 나타나 약 1.4배에서 다 보인다 — 흐린 창살이 화면을 채우는 순간이 없다.
  // 장기 사진은 액자가 거의 제 크기(≤1.05배)가 된 뒤에 녹아 사라진다.
  tl.fromTo(H.h3, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.16, ease: "power1.in" }, T.cut + 0.46);
  tl.to(H.h2, { autoAlpha: 0, duration: 0.08 }, T.cut + 0.72);
  // 크게 확대된 액자가 왼쪽 글 단을 덮지 않도록 종이 가림막을 잠깐 올린다 (가림막은 사진 층 위, 글 층 아래)
  const scrim = one("[data-scrim]");
  tl.fromTo(scrim, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, T.cut + 0.05);
  tl.to(scrim, { autoAlpha: 0, duration: 0.25 }, T.cut + CUT_D - 0.1);
  capOut(H.h2, T.cut);
  hideLines(slate("2"), T.cut);
  travel(T.cut);
  frameTo(R(H.h3), T.cut, CUT_D);
  focusLock(T.cut + CUT_D, R(H.h3));
  arrival(T.cut + CUT_D, 6);
  showLines(slate("3"), T.cut + 0.3);
  // 1896 → 2026 — 슬레이트가 오르는 동안 다 굴러, 장면 3' 전에 「2026」이 멈춰 있다
  reel("n2026", T.cut + 0.35, 0.45, "odo");
  // 두 라벨은 같은 자리에 겹쳐 있다 — 앞 라벨이 완전히 빠진 뒤에 다음 라벨이 들어온다 (두 줄이 포개져 보이는 프레임 없음)
  tl.to(odoLabels[0], { opacity: 0, yPercent: -30, duration: 0.14, ease: "hb.exit" }, T.cut + 0.56);
  tl.fromTo(odoLabels[1], { opacity: 0, yPercent: 30 }, { opacity: 1, yPercent: 0, duration: 0.25, ease: "hb.reveal" }, T.cut + 0.72);
  capIn(H.h3, T.cut + 0.8);
  kenBurns(H.h3, 1, 1.04, T.cut + CUT_D, T.s4 - T.cut);

  /* 장면 3' — 액자는 초상의 오른쪽 위 모서리로 물러나 작은 인화가 되고, 사람(헐버트)이 주인공이 된다 */
  tl.addLabel("s3p", T.s3p);
  const COLLAGE_K = stacked ? 0.4 : 0.55;
  const collage = () => {
    const f3 = rectOf(H.h3),
      p = rectOf(H.h3p),
      c = cut();
    const w = f3.W * COLLAGE_K;
    const h = f3.H * COLLAGE_K;
    // 얼굴(가로 30–70%)은 가리지 않는다. 오른쪽 레일(보일 때)·화면 끝 안쪽으로 붙잡는다
    const maxCx = el.clientWidth - railGutter() - w / 2;
    const tx = Math.min(p.L + p.W + w * (stacked ? 0 : 0.05), maxCx);
    // 세로형: 위쪽 모서리에 두면 낮은 휴대폰에서 장 제목을 덮는다 — 오른쪽 아래(어깨) 모서리로.
    // 데스크톱: 위쪽 모서리이되 헤더(68px) 아래 16px 보다 위로 올라가지 않는다
    const ty = stacked ? p.T + p.H * 0.7 : Math.max(p.T + p.H * 0.08, 68 + 16 + h / 2 + 4);
    // 매치컷이 남긴 transform-origin(인화지 중심) 기준으로 줄어든 뒤의 중심이 (tx, ty) 에 오게
    const ox = f3.L + c.ox,
      oy = f3.T + c.oy;
    return { x: tx - (ox + COLLAGE_K * (f3.L + f3.W / 2 - ox)), y: ty - (oy + COLLAGE_K * (f3.T + f3.H / 2 - oy)) };
  };
  capOut(H.h3, T.s3p);
  tl.fromTo(
    H.h3,
    { x: 0, y: 0, scale: 1, rotation: 0 },
    { x: () => collage().x, y: () => collage().y, scale: COLLAGE_K, rotation: 2.5, duration: 0.6, ease: "hb.cam", immediateRender: false },
    T.s3p,
  );
  reveal(H.h3p, "bottom", T.s3p + 0.1, 0.55);
  kenBurns(H.h3p, 1.1, 1.02, T.s3p + 0.1, T.s4 - T.s3p);
  travel(T.s3p);
  frameTo(R(H.h3p), T.s3p, 0.6);
  focusLock(T.s3p + 0.6, R(H.h3p));
  capIn(H.h3p, T.s3p + 0.5);
  if (shown(S.s3a)) tl.fromTo(S.s3a, { autoAlpha: 0, y: () => -vh(4) }, { autoAlpha: 1, y: 0, duration: 0.55, ease: "hb.reveal" }, T.s3p + 0.3);
  drift(S.s3a, 2, -3, T.s3p + 0.3, T.s4 - T.s3p - 0.3);
  capIn(S.s3a, T.s3p + 0.6);

  /* ════════════ 02. 꿈꾸는 아리랑 ════════════ */
  /* 장면 4 — 아리랑 전시: 포스터와 AI꿈 키비주얼. 왼쪽 단의 제목이 01 → 02 로 바뀐다 */
  tl.addLabel("s4", T.s4);
  headOut(colHead, T.s4);
  // 01 제목이 다 빠진 뒤(0.27)에 02 제목이 들어온다 — 두 제목이 겹쳐 보이지 않게
  headIn(colHead2, T.s4 + 0.3);
  reveal(H.h4, "bottom", T.s4, 0.55);
  kenBurns(H.h4, 1.1, 1.02, T.s4, T.s5 - T.s4 + 0.2);
  travel(T.s4);
  frameTo(R(H.h4), T.s4, 0.6);
  focusLock(T.s4 + 0.6, R(H.h4));
  capOut(H.h3p, T.s4);
  capOut(S.s3a, T.s4);
  if (shown(S.s3a)) tl.to(S.s3a, { y: () => -vh(8), autoAlpha: 0, duration: 0.4, ease: "hb.exit" }, T.s4);
  hideLines(slate("3"), T.s4);
  out(H.h3p, T.s4 + 0.12);
  out(H.h3, T.s4 + 0.06, { scale: COLLAGE_K * 0.94 });
  showLines(slate("4"), T.s4 + HIDE_GAP);
  reel("n13", T.s4 + HIDE_GAP, 0.35); // 언론보도 13건
  capIn(H.h4, T.s4 + 0.45);
  reveal(S.s4a, "right", T.s4 + 0.3, 0.55);
  kenBurns(S.s4a, 1.12, 1, T.s4 + 0.3, 0.9);
  drift(S.s4a, 2, -3, T.s4 + 0.3, T.s5 - T.s4 - 0.3);
  capIn(S.s4a, T.s4 + 0.6);

  /* 장면 5 — 462편의 아리랑이 모이다 (꿈꾸는 아리랑 AI 영상 공모전) */
  tl.addLabel("s5", T.s5);
  reveal(H.h5, "bottom", T.s5, 0.55);
  kenBurns(H.h5, 1.15, 1.03, T.s5, T.sheet - T.s5 + 0.2);
  travel(T.s5);
  frameTo(R(H.h5), T.s5, 0.6);
  focusLock(T.s5 + 0.6, R(H.h5));
  capOut(H.h4, T.s5);
  satOut(S.s4a, T.s5 - 0.12, 8); // 공모전 화면이 오르기 전에 키비주얼 라벨이 먼저 빠진다
  hideLines(slate("4"), T.s5);
  out(H.h4, T.s5 + 0.12);
  showLines(slate("5"), T.s5 + HIDE_GAP);
  // 숫자는 슬레이트가 보이기 시작하는 순간 왼쪽부터 굴러(462 → 2,384) 본문이 읽히는 구간 전체에서 실제 값에 멈춰 있다
  // (마지막 릴이 멈춘 뒤 다음 장면까지 ≥0.85u — spec §5.3). 새로고침·회전으로 콜백 없이 건너뛰어도 sync() 가 상자 값에서 그린다
  reel("n462", T.s5 + HIDE_GAP, 0.32);
  reel("n2384", T.s5 + HIDE_GAP + 0.05, 0.32);
  reveal(S.s5a, "right", T.s5 + 0.25, 0.5);
  capIn(S.s5a, T.s5 + 0.5);
  reveal(S.s5b, "bottom", T.s5 + 0.35, 0.5);
  capIn(H.h5, T.s5 + 0.4);

  /* 당겨 보기 — 두 프로젝트의 사람들과 고객 영상이 고리를 이루며 모여든다 (우리의 프로젝트) */
  tl.addLabel("sheet", T.sheet);
  headOut(colHead2, T.sheet);
  out(H.h5, T.sheet, { scale: 0.92, duration: 0.4 });
  capOut(H.h5, T.sheet);
  satOut(S.s5a, T.sheet, 8);
  satOut(S.s5b, T.sheet, 12);
  hideLines(slate("5"), T.sheet);
  tl.to(spot, { autoAlpha: 0, duration: 0.4 }, T.sheet);
  tl.set(gather, { autoAlpha: 1 }, T.sheet);
  // 인화 사진은 모여드는 동안만 합성 레이어로 올린다 (그림자는 레이어에 한 번만 그려진다)
  tl.set(prints, { willChange: "transform" }, T.sheet - 0.01);
  tl.set(prints, { willChange: "auto" }, T.handoff + 0.45);
  const gRect = R(gather);
  prints.forEach((p) => {
    const g = GATHER[Number(p.dataset.i)];
    const dir = () => {
      const gr = gRect();
      const pr = rectOf(p);
      const dx = pr.L + pr.W / 2 - (gr.L + gr.W / 2);
      const dy = pr.T + pr.H / 2 - (gr.T + gr.H / 2);
      const len = Math.hypot(dx, dy) || 1;
      const reach = Math.hypot(el.clientWidth, safe.clientHeight) * 0.62;
      return { x: (dx / len) * reach, y: (dy / len) * reach };
    };
    tl.fromTo(
      p,
      { x: () => dir().x, y: () => dir().y, rotation: g.r0, autoAlpha: 0 },
      { x: 0, y: 0, rotation: g.r, autoAlpha: 1, duration: 0.7, ease: "expo.out" },
      T.sheet + 0.05 + g.rank * 0.025,
    );
  });
  travel(T.sheet + 0.1);
  frameTo(gRect, T.sheet + 0.1, 0.55);
  focusLock(T.sheet + 0.65, gRect);
  arrival(T.sheet + 0.75, 5);
  showLines(slate("stmt"), T.sheet + 0.35, 0.5, 0.07);

  /* ════════════ 무대 → 03: 셔터가 닫히고 먹벽이 그 자리에서 번진다 ════════════ */
  tl.addLabel("handoff", T.handoff);
  // 맺음말은 벽이 서기(WALL_AT) 전에 다 빠진다 (02 제목은 인화가 모일 때 이미 빠졌다)
  hideLines(slate("stmt"), T.handoff);
  const shut = (): Rect => {
    const g = gRect();
    return { L: g.L + g.W / 2, T: g.T + g.H / 2, W: 0, H: 0 };
  };
  frameTo(shut, T.handoff, 0.35, "hb.exit");
  tl.to(corners, { autoAlpha: 0, duration: 0.1 }, T.handoff + 0.3);
  tl.to(cross, { autoAlpha: 0.9, duration: 0.05 }, T.handoff + 0.25);
  tl.to(cross, { autoAlpha: 0, duration: 0.15 }, T.handoff + 0.32);
  // 인화 묶음은 제자리에 둔다 — 벽이 바로 그 한가운데에서 번져 덮는다. 다 덮인 뒤에 숨긴다
  tl.set(gather, { autoAlpha: 0 }, WALL_AT + 0.42);

  const shards = all("[data-shard]");
  if (classic) {
    tl.fromTo(shards, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, stagger: { each: 0.01, from: "random" } }, WALL_AT);
  } else {
    shards.forEach((s, i) => {
      const d = SHARDS[i];
      const at = WALL_AT + (stacked ? d.rankM : d.rankD) * 0.008;
      // 첫 프레임부터 불투명 — 반투명 회색 삼각형이 겹쳐 보이는 순간 없이 먹이 번지듯 자라기만 한다
      tl.set(s, { autoAlpha: 1 }, at);
      tl.fromTo(s, { scale: 0.6, transformOrigin: d.origin }, { scale: 1, duration: SHARD_GROW, ease: "power2.out", immediateRender: false }, at);
    });
  }
  // 파편은 벽이 서는 순간부터 다 흩어질 때까지만 합성 레이어로 올린다
  tl.set(shards, { willChange: "transform, opacity" }, WALL_AT - 0.01);
  tl.set(shards, { willChange: "auto" }, SHATTER_END);
  const videoLayer = one("[data-video]");
  tl.set(videoLayer, { autoAlpha: 1 }, WALL_DONE);
  tl.to([rail, skip], { color: "#fff", duration: 0.3 }, DARK_FROM - 0.1);

  /* ════════════ 03. AI 영상 제작 (승인된 벽 — 시각만 이동) ════════════ */
  const wallText = one("[data-wall-text]");
  tl.addLabel("ch2", T.wallText);
  showLines(wallText, T.wallText, 0.5, 0.12);
  if (!classic) {
    // 금이 가고, 「늘 하던 방식」에 봄빛 줄이 그어지고, 한 번 울린 뒤 부서진다
    all("[data-crack]").forEach((c, g) => {
      tl.fromTo(c, { opacity: 0 }, { opacity: 1, duration: 0.08 }, T.shatter - 0.25 + g * 0.035);
    });
    tl.fromTo(one("[data-strike]"), { scaleX: 0 }, { scaleX: 1, duration: 0.2, ease: "hb.cam" }, T.shatter - 0.2);
    tl.to(wallText, { scale: 1.03, duration: 0.12, ease: "power4.out" }, T.shatter - 0.15);
    tl.to(all("[data-crack]"), { opacity: 0, duration: 0.12 }, T.shatter + 0.02);
    tl.fromTo(one("[data-video-el]"), { scale: 1.12 }, { scale: 1, duration: 1.2, ease: "power2.out" }, T.shatter);
  }
  tl.to(wallText, { opacity: 0, scale: 1.08, duration: 0.3, ease: "power2.inOut" }, T.shatter);
  tl.addLabel("shatter", T.shatter);
  /* 벽이 깨지는 「손맛」 (spec §3.7): 승인된 금·파편 트윈은 그대로, 앞으로 지날 때만 벽(파편 층)과 영상이 한 번 울린다.
     세기는 진입 속도(최근 150ms 최대 에너지)로 — 빨리 밀어붙일수록 세게. 번쩍임·비네트 없음, 글은 벽 바깥에 있어 흔들리지 않는다 */
  const wall = one("[data-wall]");
  hits.push({
    at: T.shatter,
    kind: "wall",
    skim: "full",
    rearm: T.shatter - 0.3,
    fire: (_k, F, rig) => {
      const A = (stacked ? 2 + 2 * F : 3 + 3 * F) * (rig.tier === "full" ? 1 : 0.5);
      // 영상 감싸개는 손맛이 직접 쓴다 (울림 0.6배 + 당겨 들어감 스프링 — lite 는 당김 없음)
      rig.videoHit(0.6 * A, 0.5 + 0.5 * F);
      return gsap.to(wall, {
        keyframes: { y: [0, A, -0.55 * A, 0.25 * A, -0.1 * A, 0], x: [0, -0.35 * A, 0.2 * A, -0.08 * A, 0, 0] },
        duration: 0.34,
        ease: "power2.out",
        overwrite: "auto",
      });
    },
  });
  shards.forEach((s, i) => {
    const d = SHARDS[i];
    const [r1, r2, r3, r4, r5, r6] = d.c;
    const dx = () => (d.cx - 50) * (0.9 + r1) * vw(1);
    const dy = () => (d.cy - 50) * (0.9 + r2) * vh(1) + 20 * vh(1) * r3;
    if (classic) {
      tl.to(s, { x: dx, y: dy, rotate: (r4 - 0.5) * 140, scale: 0.6 + r5 * 0.3, autoAlpha: 0, transformOrigin: d.origin, duration: 1.1, ease: "power3.in" }, T.shatter + r6 * 0.25);
      return;
    }
    // 글자 중심에서 먼 파편일수록 늦게 — 깨짐이 바깥으로 번진다. x·회전은 감속, y는 가속(무게)
    const at = T.shatter + (d.dist / 70) * 0.28;
    const toward = d.e.toward;
    // 세로형(휴대폰)에서는 3D 회전 없이 평면 회전만 — 원근 합성 비용을 줄인다
    const spin3d = stacked || tier0 === "lite" ? {} : { rotationX: d.e.rx, rotationY: d.e.ry };
    tl.to(s, { x: dx, rotate: (r4 - 0.5) * 160, ...spin3d, duration: 1.1, ease: "power2.out", transformOrigin: d.origin }, at);
    tl.to(s, { y: () => dy() + vh(22), duration: 1.1, ease: "power2.in" }, at);
    tl.to(s, { scale: toward ? d.e.ts : 0.6 + r5 * 0.3, duration: 1.1, ease: "power2.out" }, at);
    tl.to(s, { autoAlpha: 0, duration: toward ? 0.55 : 1.1, ease: "power2.in" }, at);
  });
  const ch2 = one('[data-chapter="1"]');
  tl.set(ch2, { opacity: 1 }, T.ch2Head);
  tl.fromTo(all("[data-num]", ch2), LINE_IN, lineIn(0.4), T.ch2Head);
  tl.fromTo(all("[data-line]", ch2), LINE_IN, lineIn(0.55), T.ch2Head + 0.05);
  tl.fromTo(one("[data-desc]", ch2), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: "hb.reveal" }, T.ch2Head + 0.3);
  // 함께 만든 고객 영상의 장면 — 영상 위에 한 장씩 올라온다
  const works = one("[data-works]");
  const workItems = all("[data-work]");
  tl.set(works, { autoAlpha: 1 }, T.works);
  workItems.forEach((w, i) => {
    const at = T.works + i * 0.08;
    tl.fromTo(w, { autoAlpha: 0, y: () => vh(6) }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "hb.reveal" }, at);
    tl.fromTo(one("[data-mask]", w), { yPercent: 101 }, { yPercent: 0, duration: 0.5, ease: "hb.reveal" }, at);
    tl.fromTo(one("[data-img]", w), { yPercent: -101, scale: 1.12 }, { yPercent: 0, scale: 1, duration: 0.6, ease: "hb.reveal" }, at);
  });
  reel("n400", T.works + HIDE_GAP, 0.35); // 누적 제작 영상 400편 이상

  /* ════════════ 04. 별님 · 매칭설명회 (승인된 봄) ════════════ */
  tl.addLabel("ch3", T.ch3);
  // 03 제목(어두운 후광 포함)과 고객 영상은 영상이 걷히는 선이 닿기 전에 빠진다 — 봄빛 위에 검은 얼룩이 남지 않게
  tl.to(ch2, { opacity: 0, y: -30, duration: 0.22, ease: "hb.exit" }, T.ch3);
  tl.to(workItems, { autoAlpha: 0, y: () => -vh(4), duration: 0.25, ease: "hb.exit", stagger: 0.03 }, T.ch3 - 0.15);
  tl.set(works, { autoAlpha: 0 }, T.ch3 + 0.25);
  // 봄빛 바탕은 영상 뒤에서 먼저 다 깔리고, 영상은 투명해지는 대신 아래에서부터 걷힌다(새벽빛이 차오르는 방향) —
  // 반쯤 비친 회색 모자이크가 화면을 덮는 순간이 없다
  // (배경색 트윈 대신 봄빛 레이어를 겹쳐 띄운다 — 매 프레임 전체 다시 칠하기 없음)
  tl.fromTo(one("[data-bg-spring]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, T.ch3 - 0.15);
  const VIDEO_WIPE = 0.5;
  tl.fromTo(videoLayer, { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 100% 0%)", duration: VIDEO_WIPE, ease: "hb.cam" }, T.ch3);
  tl.set(videoLayer, { autoAlpha: 0 }, T.ch3 + VIDEO_WIPE);
  tl.to([rail, skip], { color: "#17140f", duration: 0.2 }, T.ch3 + 0.15);
  tl.fromTo(one("[data-dawn]"), { y: () => vh(18) }, { y: 0, duration: T.finale - q(6.2) }, q(6.2));
  all("[data-petal]").forEach((p) => {
    const c = PETALS[Number(p.dataset.i)];
    tl.fromTo(
      p,
      { autoAlpha: 0, y: () => vh(40) * c.travel, x: () => vw(c.x0), rotate: c.rot0 },
      { autoAlpha: c.opacity, y: () => -vh(60) * c.travel, x: () => vw(c.x0 + c.drift), rotate: c.rot0 + c.spin, duration: 2.6 },
      q(6.2) + c.at,
    );
  });
  // 봄바람 (spec §2.4): 바탕이 봄빛으로 데워지는 순간, 꽃잎 판들이 한 번 떠올랐다(중간 판 ≈ 2.5vh) 천천히 내려앉는다
  hits.push({ at: T.ch3 + 0.3, kind: "gust", skim: "halve", fire: (k, _F, rig) => rig.kick("wind", 6 * k) });
  const peopleBox = one("[data-people]");
  const persons = all("[data-person]");
  if (stacked) {
    // 세로형: 사람들 띠를 04 설명·일정 바로 아래로 끌어올린다 — 글과 사진 사이에 빈 띠가 남지 않게 (아래로는 내리지 않는다)
    const dates = one("[data-dates]");
    tl.set(
      peopleBox,
      {
        y: () => {
          const d = rectOf(dates),
            p = rectOf(peopleBox);
          return Math.min(0, d.T + d.H + vh(5) - p.T);
        },
      },
      T.people,
    );
  }
  persons.forEach((p, i) => {
    tl.set(p, { autoAlpha: 1 }, T.people);
    tl.fromTo(p, { y: () => vh(PEOPLE_RISE[i % PEOPLE_RISE.length]) }, { y: 0, duration: 1.2, ease: "hb.reveal" }, T.people);
    tl.fromTo(one("[data-mask]", p), { yPercent: 100 }, { yPercent: 0, duration: 0.9, ease: "hb.reveal" }, T.people + 0.1 + i * 0.06);
    tl.fromTo(one("[data-img]", p), { yPercent: -100, scale: 1.15 }, { yPercent: 0, scale: 1, duration: 1.1, ease: "hb.reveal" }, T.people + 0.1 + i * 0.06);
  });
  const peopleNote = one("[data-people-note]");
  tl.set(peopleNote, { opacity: 1 }, T.people + 0.8);
  tl.fromTo(all("[data-line]", peopleNote), LINE_IN, lineIn(0.45), T.people + 0.8);
  const ch3 = one('[data-chapter="2"]');
  tl.set(ch3, { opacity: 1 }, T.ch3Head);
  tl.fromTo(all("[data-num]", ch3), LINE_IN, lineIn(0.4), T.ch3Head);
  tl.fromTo(all("[data-line]", ch3), LINE_IN, lineIn(0.55), T.ch3Head + 0.05);
  // 설명·일정은 제목과 거의 함께 — 사람들이 솟기 전에 제목 아래가 비어 보이는 프레임이 없게
  tl.fromTo(one("[data-desc]", ch3), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, ease: "hb.reveal" }, T.ch3Head + 0.15);
  tl.fromTo(one("[data-dates]", ch3), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: "hb.reveal" }, T.ch3Head + 0.25);

  /* ════════════ 마무리 — 사람이 모이면, 봄이 됩니다 ════════════ */
  tl.addLabel("finale", T.finale);
  tl.to(ch3, { opacity: 0, y: -30, duration: 0.5, ease: "hb.exit" }, T.finale);
  tl.to(skip, { opacity: 0, duration: 0.3 }, T.finale);
  const finalBox = one("[data-final]");
  const ctas = one("[data-final-ctas]");
  /* 마무리 구도: 제목 · 버튼 · 사람들 띠가 한 덩어리로 화면 가운데에 놓인다.
     사람들 띠는 버튼 바로 아래로 내려와 모이고(남은 높이가 모자라면 그만큼만 줄인다 — 버튼과 겹치지 않는다),
     그래도 남는 높이는 위아래로 반씩 나눈다 — 고정이 풀릴 때 사람 띠 아래에 빈 봄빛 띠가 길게 남지 않게 */
  const finalFit = () => {
    const pr = rectOf(peopleBox),
      c = rectOf(ctas);
    const want = c.T + c.H + vh(stacked ? 4 : 5);
    const k = Math.max(0.6, Math.min(1, (vh(96) - want) / pr.H));
    const shift = Math.max(0, (vh(96) - (want + pr.H * k)) / 2);
    return { y: want + shift - pr.T, k, shift };
  };
  tl.set(finalBox, { y: () => finalFit().shift }, T.finale);
  tl.to(peopleBox, { y: () => finalFit().y, scale: () => finalFit().k, transformOrigin: "50% 0%", duration: 1, ease: "hb.cam" }, q(8.5));
  if (!stacked) {
    const mid = (persons.length - 1) / 2;
    persons.forEach((p, i) => tl.to(p, { x: () => (i - mid) * -vw(0.5), duration: 1, ease: "hb.cam" }, q(8.5)));
  }
  tl.set(finalBox, { opacity: 1, pointerEvents: "auto" }, T.finalIn);
  tl.fromTo(all("[data-eb]", finalBox), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35, ease: "hb.reveal", stagger: 0.12 }, T.finalIn);
  tl.fromTo(all("[data-line]", finalBox), LINE_IN, lineIn(0.6, 0.1), T.finalIn + 0.15);
  tl.fromTo(one("[data-swash]", finalBox), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "hb.cam" }, T.finalIn + 0.55);
  // 수미상관: 밑줄이 그어지는 순간, 첫 화면의 그 빛띠가 마지막 「봄」 위를 한 번 지나간다 (앞으로 지날 때만, 0.8초)
  const bomSweep = one("[data-bom-sweep]", finalBox);
  hits.push({
    at: T.finalIn + 0.55,
    kind: "bookend",
    skim: "full",
    fire: () =>
      gsap.fromTo(bomSweep, { backgroundPosition: "150% 0%" }, { backgroundPosition: "-50% 0%", duration: 0.8, ease: "power2.inOut", overwrite: "auto" }),
  });
  tl.fromTo(all("[data-cta]", finalBox), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "hb.reveal", stagger: 0.08 }, T.finalIn + 0.6);
  tl.to({}, { duration: 0.8 }, tl.duration());

  /* 진행 표시 — 전체 길이에 맞춰 채운다 */
  tl.fromTo(stacked ? railBar : railFill, stacked ? { scaleX: 0 } : { scaleY: 0 }, { ...(stacked ? { scaleX: 1 } : { scaleY: 1 }), duration: tl.duration() }, 0);
  Object.entries(JUMPS).forEach(([k, v]) => tl.addLabel(`jump-${k}`, v));

  /* ── 초기값: 숫자는 SSR 에 최종값, 연출 중에는 타임라인 위치대로 ── */
  paintReels(true);

  /* ── 영상·헤더·레일 상태 동기화 (타임라인이 그릴 때마다) ── */
  const video = one("[data-video-el]") as HTMLVideoElement;
  let videoStage = 0; // 0 아무것도 안 받음 · 1 메타데이터 · 2 전부
  let wantPlay = false;
  let storyState = "";
  let active = "";
  let pxPaused = false;
  const flag = (name: string, on: boolean) => {
    if (el.hasAttribute(name) !== on) el.toggleAttribute(name, on);
  };
  const setStory = (v: string) => {
    if (v === storyState) return;
    storyState = v;
    if (v) document.documentElement.dataset.story = v;
    else delete document.documentElement.dataset.story;
  };
  let st: ScrollTrigger | null = null;
  const sync = () => {
    const t = tl.time();
    paintReels();
    // 영상은 1장 후반에 메타데이터만, 1장 끝에서 나머지를 받는다 (포스터도 그때 붙인다)
    // 예측 위치(spec §6.3)로 미리 — 빨리 훑어 내려가도 포스터 없는 영상이 보이지 않는다
    const tp = Math.max(t, feel?.predict() ?? t);
    if (videoStage === 0 && tp >= T.s4 && t <= PLAY_TO) {
      videoStage = 1;
      video.poster = stacked ? VIDEO_POSTER_M : VIDEO_POSTER;
      video.preload = "metadata";
      video.load();
    }
    if (videoStage === 1 && tp >= T.sheet && t <= PLAY_TO) {
      videoStage = 2;
      video.preload = "auto";
    }
    const play = t >= PLAY_FROM && t <= PLAY_TO;
    if (play !== wantPlay) {
      wantPlay = play;
      if (play) {
        // 벽이 깨지는 순간에는 항상 고리의 처음(모자이크가 가장 넓게 보이는 장면)이 드러난다
        if (t < T.shatter + 0.3) {
          try {
            video.currentTime = 0;
          } catch {}
        }
        video.play().catch(() => {});
      } else video.pause();
    }
    if (st) setStory(st.isActive ? (t >= DARK_FROM && t < DARK_TO ? "dark" : "on") : "");
    const a = t < T.s4 ? "ch1" : t < T.handoff + 0.4 ? "ch2" : t < T.ch3 ? "ch3" : "ch4";
    if (a !== active) {
      active = a;
      railItems.forEach((b) => {
        const on = b.dataset.railItem === a;
        b.toggleAttribute("data-active", on);
        b.setAttribute("aria-current", on ? "step" : "false");
      });
    }
    flag("data-scrolled", t > 0.6);
    // 고정이 풀려 다음 구역으로 넘어가면 꽃잎 펄럭임도 멈춘다 (onToggle 이 sync 를 부른다)
    flag("data-spring", !!st?.isActive && t >= SPRING_FROM);
    setPx(t >= T.handoff);
  };

  /* ── 포인터 시차 (데스크톱·정밀 포인터만, 1장이 끝나면 멈춤) ── */
  const pxHero = one('[data-px="hero"]');
  const pxSat = one('[data-px="sat"]');
  const pxLayers: [HTMLElement, number][] = [
    [pxHero, 10],
    [one('[data-px="vf"]'), 10],
    [pxSat, 18],
    [one('[data-px="text"]'), -4],
  ];
  const quick = fine && !stacked ? pxLayers.map(([n, amt]) => ({ x: gsap.quickTo(n, "x", { duration: 0.9, ease: "power3" }), y: gsap.quickTo(n, "y", { duration: 0.9, ease: "power3" }), amt })) : [];
  function setPx(p: boolean) {
    if (p === pxPaused || !quick.length) return;
    pxPaused = p;
    if (p) quick.forEach((qq) => (qq.x(0), qq.y(0)));
  }
  const onMove = (e: PointerEvent) => {
    if (pxPaused) return;
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    quick.forEach((qq) => {
      qq.x(nx * qq.amt);
      qq.y(ny * qq.amt);
    });
  };
  if (quick.length) window.addEventListener("pointermove", onMove, { passive: true });

  tl.eventCallback("onUpdate", sync);

  const PER_UNIT = stacked ? 30 : 40; // vh / unit
  // spec §4.1: 데스크톱 0.5 (Lenis 1.2초와 함께 입력→그림 지연 약 0.2초 단축), 세로형 0.35 (손가락 아래에서 굼뜨지 않게).
  // ?feel=a 는 예전 값(0.6)으로 나란히 비교한다
  const SCRUB = stacked ? 0.35 : opts.feelA ? 0.6 : 0.5;
  let feel: StoryFeel | null = null;
  st = ScrollTrigger.create({
    trigger: el,
    start: "top top",
    end: () => `+=${Math.round(tl.duration() * PER_UNIT * safe.clientHeight) / 100}`,
    pin: true,
    // SSR 로 미리 둔 자리 — ScrollTrigger 가 섹션을 새 div 로 옮기지 않는다 (리프레시마다 CSS 애니메이션 재시작 방지)
    pinSpacer: spacer ?? undefined,
    scrub: SCRUB,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    animation: tl,
    onToggle: () => sync(),
    onRefresh: () => {
      sync();
      feel?.refresh();
    },
  });

  /* 손맛: 첫 스크롤 반응 · 시간 기반 충격 (spec §1.5 · §2.4 · §3.2 · §3.7) — 움직임 허용일 때만 존재한다 */
  feel = createStoryFeel({
    el,
    tl,
    st,
    T,
    TX,
    stacked,
    fine,
    tier: tier0,
    perUnit: PER_UNIT,
    hits,
    vhPx: () => safe.clientHeight,
    chapterOf,
    onPredict: opts.onPredict,
  });
  feel.refresh();

  if (process.env.NODE_ENV !== "production") {
    (window as unknown as { __story?: unknown }).__story = { tl, st, T, TX, hits, feel };
    /* 읽는 시간 검사 (spec §5.3): 글이 다 나타난 뒤 첫 퇴장까지 — 속도는 이 구간을 줄이지 못한다(scrub·길이 불변) */
    const reelEnd = (id: string) => {
      const box = reelBoxes.get(id);
      const tw = box ? (tl.getTweensOf(box)[0] as gsap.core.Tween | undefined) : undefined;
      return tw ? tw.startTime() + tw.duration() : undefined;
    };
    assertDwell(tl, [
      { name: "slate1", el: slate("1"), min: 0.85 },
      { name: "slate2", el: slate("2"), min: 0.85 },
      { name: "slate3", el: slate("3"), min: 0.85, extraEnd: reelEnd("n2026") },
      { name: "slate4", el: slate("4"), min: 0.85, extraEnd: reelEnd("n13") },
      { name: "slate5", el: slate("5"), min: 0.85, extraEnd: Math.max(reelEnd("n462") ?? 0, reelEnd("n2384") ?? 0) },
      { name: "statement", el: slate("stmt"), min: 0.6 },
      { name: "wallText", el: wallText, min: 0.35, until: T.shatter - 0.25 },
      { name: "ch03", el: ch2, min: 0.85, extraEnd: reelEnd("n400") },
      { name: "works", el: works, min: 0.85 },
      { name: "ch04", el: ch3, min: 1.0 },
    ]);
  }

  return {
    jump(id: string, immediate = false) {
      if (!st) return;
      // 키보드 포커스로 마무리 버튼에 왔을 때: 이미 보이고 있으면 움직이지 않는다
      if (id === "final" && tl.time() >= T.finalIn + 0.6) return;
      const to = JUMPS[id];
      // 이동 거리에 맞춘 시간 (0.6–1.6초) — 이동 중에는 속도 반응·충격 없음
      const duration = Math.min(1.6, Math.max(0.6, 0.6 + 0.25 * Math.abs(to - tl.time())));
      feel?.hold(immediate ? 400 : (duration + SCRUB + 0.25) * 1000);
      scrollTo(st.labelToScroll(`jump-${id}`), immediate, duration);
    },
    hold(ms: number) {
      feel?.hold(ms);
    },
    cleanup() {
      feel?.destroy();
      if (quick.length) window.removeEventListener("pointermove", onMove);
      gsap.set(
        pxLayers.map(([n]) => n),
        { clearProps: "transform" },
      );
      // 충격이 쓰던 채널을 비운다 (속도·충격은 움직임 허용에서만 존재한다)
      // (영상 감싸개·꽃잎 판·워드마크 감싸개는 feel.destroy() 가 "" 로 비운다 — GSAP 와 섞어 쓰지 않는다)
      gsap.killTweensOf([vf, wall, bomSweep, ...all('[data-fx="settle"]')]);
      gsap.set([vf, wall, ...all('[data-fx="settle"]')], { clearProps: "transform" });
      gsap.set(bomSweep, { clearProps: "backgroundPosition" });
      reelBoxes.forEach((b) => (b.p = 1));
      paintReels(true);
      if (!video.paused) video.pause();
      // 다음 빌드(세로형 ↔ 가로형)가 자기 화면에 맞는 소스·포스터로 다시 받도록 처음 상태로 돌린다
      video.removeAttribute("poster");
      video.preload = "none";
      setStory("");
      flag("data-scrolled", false);
      flag("data-spring", false);
      railItems.forEach((b) => {
        b.removeAttribute("data-active");
        b.removeAttribute("aria-current");
      });
    },
  };
}
