import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import { GATHER, PEOPLE_RISE, PETALS, SHARDS, SHARDS_M } from "./storyData";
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

/* 합성 레이어는 CSS(will-change, 구간 단위)만 정한다. GSAP 기본값(force3D "auto")은 트윈 진행 중에는 translate3d,
   끝나면 translate 로 써서 요소가 트윈마다 레이어로 올랐다 내렸다 했다 — 한 번 훑는 동안 레이어 390개가 생겼다 사라지며
   부모 층·문서 층을 다시 래스터했다 (story.module.css 「합성 레이어는 CSS 가」).
   전역 설정이므로 이야기가 살아 있는 동안만 끈다 — 다른 쪽으로 옮겨 간 뒤의 GSAP 애니메이션은 기본값(auto)으로 돌아간다 (NEW-code-1) */
let force3DHolds = 0;
let force3DPrev: gsap.GSAPConfig["force3D"] = "auto";
function holdForce3D() {
  if (force3DHolds++ === 0) {
    force3DPrev = gsap.config().force3D ?? "auto";
    gsap.config({ force3D: false });
  }
}
function releaseForce3D() {
  if (force3DHolds > 0 && --force3DHolds === 0) gsap.config({ force3D: force3DPrev });
}

/** 뷰파인더 무대(01 문화사업 · 02 공모전사업)가 끝나는 시각. 승인된 벽(03)·봄(04)과 마무리는 예전 시각(무대 끝 = 3.1) + SHIFT 에 놓는다.
    02 의 첫 장면(키비주얼)이 들어오며 무대가 한 장면(1.65) 길어졌다. 무대 장면 간격(1.65)은 슬레이트 글이 다 오른 뒤(트윈 끝 기준) 0.85 unit(데스크톱 약 300px) 이상 멈춰 읽히도록 잡았다 —
    개발 빌드의 읽는 시간 검사(assertDwell, spec §5.3)가 지킨다 */
const HANDOFF = 13.75;
const SHIFT = HANDOFF - 3.1;
const o = (t: number) => t + SHIFT;
/** 03 벽 글귀(「비싸고, 느리고, 어려운 / 늘 하던 방식」)가 다 오른 뒤 금이 가기 전까지 멈춰 읽히는 시간 (spec §5.3) */
const WALL_HOLD = 0.55;
/** 벽이 깨진 뒤의 03 시각 — 벽 글귀가 읽힐 시간만큼 뒤로 민다 */
const o2 = (t: number) => o(t) + WALL_HOLD;
/** 03 AI 콘텐츠사업: 고객 영상 장면(라벨)이 다 놓인 뒤 0.85u 이상 읽히도록 04 부터는 EXT 만큼 더 뒤로 민다 */
const EXT = 0.85 + WALL_HOLD;
const q = (t: number) => o(t) + EXT;

/** 타임라인 단위 시각 (1 unit ≈ 데스크톱 40vh 스크롤) */
export const T = {
  gate: 0,
  ch1: 1.0,
  /** 01 문화사업 · 장면 1 — 렌즈 앞에 모인 조선의 아이들 (문이 열리면 보이는 사람들) */
  s1: 1.75,
  /** 장면 2 — 장기판을 둘러싼 사람들 */
  s2: 3.4,
  /** 매치컷 → 장면 3 서촌 한옥 전시 액자 */
  cut: 5.05,
  /** 장면 3' — 액자가 옆으로 물러나고 헐버트(사람)가 주인공이 된다 (슬레이트 3은 그대로) */
  s3p: 6.05,
  /** 장면 4 — 아리랑 전시 (01 문화사업의 마지막 장면: 언론보도 13건은 모두 이 전시의 기사) */
  s4: 7.05,
  /** 02 공모전사업 · 첫 장면 — AI꿈 플랫폼의 꿈꾸는 아리랑 키비주얼. 왼쪽 단의 제목이 01 → 02 로 바뀐다 */
  kv: 8.7,
  /** 장면 5 — 꿈꾸는 아리랑 AI 영상 공모전 */
  s5: 10.35,
  /** 모여드는 인화 — 사람이 모이는 곳 */
  sheet: 12.0,
  handoff: HANDOFF,
  /** 03 AI 콘텐츠사업 — 벽이 거의 다 선 뒤에 글이 오른다 */
  wallText: o(3.7),
  shatter: o2(4.4),
  ch2Head: o2(4.6),
  /** 고객 영상 장면 */
  works: o2(5.1),
  /** 04 일자리창출사업 */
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

/** 장 번호 (레일·미리 받기) — 아리랑 전시(장면 4)까지가 01 문화사업, 키비주얼부터 02 공모전사업 */
const chapterOf = (t: number) => (t < T.kv ? 1 : t < T.handoff + 0.4 ? 2 : t < T.ch3 ? 3 : 4);
/** 장마다 미리 받을 사진의 대기열 순서 범위 (ScrollStory 의 data-order = HEROES 순번 × 10 …).
    02 는 키비주얼(hk, 50)부터 — 아리랑 포스터(h4, 40)는 01 의 사진이다 */
export const CHAPTER_ORDERS: Record<number, [number, number]> = { 2: [50, 150], 3: [150, 200], 4: [200, 300] };

/** 레일·포커스 이동 시 도착할 지점 */
const JUMPS: Record<string, number> = {
  ch1: 1.5,
  ch2: T.kv + 0.95,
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
export type StoryApi = {
  jump(id: string, immediate?: boolean): void;
  hold(ms: number): void;
  /** 지난번에 잰 뒤로 레이아웃이 바뀌었는지 (글꼴을 다 받은 뒤 등) — 바뀌었을 때만 리프레시하면 된다 */
  stale(): boolean;
  /** 글꼴을 다 받은 뒤: 글 상자 크기만 바뀌었으면 그 값에 기대는 트윈 몇 개만 다시 재고, 무대가 바뀌었으면 전체 리프레시 */
  settleFonts(): void;
  cleanup(): void;
};
type Rect = { L: number; T: number; W: number; H: number };

const VIDEO_POSTER = "/renewal/people-mosaic.webp";
const VIDEO_POSTER_M = "/renewal/people-mosaic-960.webp";

export function buildStory(
  el: HTMLElement,
  opts: StoryOpts,
  scrollTo: (y: number, immediate?: boolean, duration?: number) => void,
): StoryApi {
  ensureEases();
  holdForce3D();
  const { stacked, fine, classic, spacer } = opts;
  /* 시작 등급: 약한 기기는 lite — 파편 3D 회전·미리 칠하기 수는 빌드 때 정한다 (spec §6.4) */
  const tier0 = deviceTier(stacked);
  const all = <E extends Element = HTMLElement>(sel: string, scope: ParentNode = el) => Array.from(scope.querySelectorAll<E>(sel));
  const one = (sel: string, scope: ParentNode = el) => scope.querySelector<HTMLElement>(sel)!;
  /* 글·사진은 100svh 상자(data-safe) 기준, 배경은 100lvh 무대 전체.
     ── 잰 값 캐시 (storyFeel 계약: 틱 안에서는 레이아웃을 읽지 않는다) ──
     크기·위치는 빌드 때와 ScrollTrigger 리프레시 직전(refreshInit)에 「읽기만 하는」 한 번의 패스로 잰다.
     함수형 트윈 값(브래킷 · 매치컷 · 콜라주 · 마무리 구도 …)은 이 캐시만 읽는다 — 트윈 초기화(쓰기) 사이에 레이아웃을 읽어
     강제 레이아웃이 줄줄이 일어나는 일(리프레시 1.4초 · 첫 스크롤 멈춤)이 없다.
     offset 체인은 transform·투명도·visibility 를 무시하므로 타임라인이 그리는 동안 값이 바뀌지 않는다 */
  const safe = one("[data-safe]");
  let measured = false;
  let stageW = 1,
    stageH = 1;
  const rects = new Map<HTMLElement, Rect>();
  const showns = new Map<HTMLElement, boolean>();
  const size = () => {
    if (measured) return;
    measured = true;
    stageW = el.clientWidth || 1;
    stageH = safe.clientHeight || 1;
  };
  const vw = (n: number) => (size(), (stageW / 100) * n);
  const vh = (n: number) => (size(), (stageH / 100) * n);
  const shown = (n: HTMLElement) => {
    let v = showns.get(n);
    if (v === undefined) {
      v = n.offsetParent !== null;
      showns.set(n, v);
    }
    return v;
  };
  /** transform 을 무시한 무대 기준 사각형 (offset 체인) — 레이아웃에서 바로 읽는다 (캐시 없이) */
  const rawRect = (node: HTMLElement): Rect => {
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
  const rectOf = (node: HTMLElement): Rect => {
    let r = rects.get(node);
    if (!r) {
      r = rawRect(node);
      rects.set(node, r);
    }
    return r;
  };
  /** 함수형 값이 읽는 모든 노드를 한 번에 잰다 — 레이아웃 계산은 첫 읽기에서 한 번뿐이다 */
  const MEASURED = "[data-plate],[data-plate] [data-mask],[data-plate] [data-cap],[data-sat],[data-letter],[data-gather],[data-print],[data-dates],[data-people],[data-final-ctas]";
  const SHOWN = "[data-plate],[data-sat],[data-cap],[data-print],[data-rail],[data-doors]";
  /** 잰 값의 지문 — 레이아웃에서 바로 읽는다 */
  /* 지문은 둘로 나눈다: 무대(크기·사진·인화 자리 — 글꼴과 무관)와 글 상자(날짜 줄·버튼·사람 띠 — 글꼴을 받으면 달라질 수 있다) */
  const TEXT_BOXES = "[data-dates],[data-final-ctas],[data-people]";
  const keyOf = (nodes: HTMLElement[]) => nodes.map((n) => Object.values(rawRect(n)).join(",")).join("|");
  const coreKey = () => `${el.clientWidth}x${safe.clientHeight}|${keyOf(all(MEASURED).filter((n) => !n.matches(TEXT_BOXES)))}`;
  const textKey = () => keyOf(all(TEXT_BOXES));
  const layoutKey = () => `${coreKey()}#${textKey()}`;
  let keyAt = "";
  const remeasure = () => {
    measured = false;
    rects.clear();
    showns.clear();
    size();
    all(MEASURED).forEach(rectOf);
    all(SHOWN).forEach(shown);
    keyAt = layoutKey();
  };
  remeasure();
  /* 리프레시: ScrollTrigger 는 핀을 둔 트리거를 만들 때 · load · 크기 바뀜 때마다 전체 리프레시를 한다.
     invalidateOnRefresh 를 쓰면 그때마다 타임라인 전체를 되돌리고 수백 개 트윈을 다시 초기화한다(데스크톱 0.8초 · 휴대폰 4배 감속 수 초).
     그래서 레이아웃이 실제로 바뀌었을 때(잰 값의 지문이 달라졌을 때)만 ScrollTrigger 와 같은 방법으로 되돌리고 다시 초기화한다 —
     만들자마자 오는 리프레시·load 리프레시는 위치만 다시 계산하고 트윈은 건드리지 않는다 */
  /* ── transform 캐시 미리 채우기 (NEW-perf-2 · NEW-perf-8) ──
     GSAP 은 요소의 transform 을 처음 다룰 때 계산 스타일을 읽어 캐시한다. 트윈 초기화(쓰기) 사이사이에 읽으면 읽을 때마다
     스타일 재계산이 일어난다(빌드 · 첫 스크롤 · 장 사이 이음매에서 수백 ms). 쓰기 전에 한 번에 다 읽어 두면 재계산은 처음 한 번뿐이다.
     화면에 놓인(offsetParent 가 있는) 요소만 읽는다 — 숨은 요소는 GSAP 이 문서 끝으로 옮겨 재므로 건드리지 않는다 */
  const PRIME =
    "[data-line],[data-num],[data-corner],[data-cross],[data-vf],[data-letter],[data-letter-px],[data-intro],[data-intro-foot],[data-ghost]," +
    "[data-doors],[data-door-fx],[data-door],[data-seam],[data-seam-glow],[data-plate],[data-sat],[data-mask],[data-img],[data-frame],[data-drift]," +
    "[data-cap],[data-odo-label],[data-settle],[data-gather],[data-print],[data-shard],[data-wall],[data-wall-text],[data-strike],[data-video-el]," +
    "[data-chapter],[data-desc],[data-dates],[data-works],[data-work],[data-dawn],[data-petal],[data-people],[data-person],[data-people-note]," +
    "[data-final],[data-eb],[data-swash],[data-cta],[data-rail-fill],[data-railbar-fill],[data-px]";
  const primeTransforms = () => {
    for (const n of all(PRIME)) if (n.offsetParent !== null) gsap.getProperty(n, "x");
  };
  primeTransforms();
  let reinit = false;
  const onRefreshInit = () => {
    if (layoutKey() === keyAt) return;
    remeasure();
    tl.revert({ kill: false }).invalidate();
    primeTransforms();
    tl.getChildren(true, true, false).forEach((c) => (c.vars as gsap.TweenVars).immediateRender && c.render(0, true, true));
    reinit = true;
  };
  ScrollTrigger.addEventListener("refreshInit", onRefreshInit);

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
  /** 세로형 빌드에서는 세로형 CSS 가 숨긴(display:none) 글 줄을 건드리지 않는다 — GSAP 은 숨은 요소의 transform 을 재려고
      요소를 문서 끝으로 옮겼다 되돌린다(강제 레이아웃 · 휴대폰 빌드 수백 ms, NEW-perf-2). 세로형 ↔ 가로형이 바뀌면 다시 빌드한다 */
  const live = <E extends HTMLElement>(nodes: E[]) => (stacked ? nodes.filter(shown) : nodes);
  const linesOf = (box: HTMLElement) => live(all("[data-line]", box));
  const LINE_IN = { opacity: 0, yPercent: 36 };
  const lineIn = (d: number, stagger = 0) => ({ opacity: 1, yPercent: 0, duration: d, ease: "hb.reveal", stagger });
  const lineOut = (d: number, stagger = 0) => ({ opacity: 0, yPercent: -28, duration: d, ease: "power2.in", stagger });
  function showLines(box: HTMLElement, t: number, d = 0.4, stagger = 0.04) {
    tl.set(box, { opacity: 1 }, t);
    const ls = linesOf(box);
    if (ls.length) tl.fromTo(ls, LINE_IN, lineIn(d, stagger), t);
  }
  /** 나가는 글은 짧게 — 들어오는 글은 HIDE_GAP 뒤에 시작해 두 슬레이트의 줄이 겹치지 않는다 */
  const HIDE_D = 0.22;
  const HIDE_STAGGER = 0.02;
  function hideLines(box: HTMLElement, t: number) {
    const ls = linesOf(box);
    if (ls.length) tl.to(ls, lineOut(HIDE_D, HIDE_STAGGER), t);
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
    return stacked ? Math.min(Math.max(x, 16), vw(100) - 16 - ARM) : x;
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
  const H = { h1: plate("h1"), h2: plate("h2"), h3: plate("h3"), h3p: plate("h3p"), h4: plate("h4"), hk: plate("hk"), h5: plate("h5") };
  const S = {
    s3a: sat("s3a"),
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
    const nums = live(all("[data-num]", box)),
      ls = linesOf(box);
    if (nums.length) tl.fromTo(nums, LINE_IN, lineIn(0.4), t);
    if (ls.length) tl.fromTo(ls, LINE_IN, lineIn(0.5), t + 0.05);
  };
  const headOut = (box: HTMLElement, t: number) => {
    const ls = [...live(all("[data-num]", box)), ...linesOf(box)];
    if (ls.length) tl.to(ls, lineOut(0.25, 0.02), t);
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
  /* ── 숫자는 시간으로 굴린다 (스크롤로 문지르지 않는다) ──
     타임라인이 트리거 시각(at)을 앞으로 지나면 그 자리에서 시간 기반 트윈이 짧게 굴려 정확한 값에 멈추고(앞으로 다 굴렀을 때만 숫자 상자가
     한 번 「착」), 뒤로 지나면 빠르게 처음 값으로 돌아간다. 스크롤을 어디서 멈춰도 숫자가 반쯤 굴러 잘리거나 실제보다 작은 값(「000편」)에
     머물러 있지 않다 — 멈춘 화면의 숫자는 늘 시작 값이거나(글이 아직 오르기 전) 최종 값이다 (B2 · B1/B3).
     처음(빌드·새로고침 위치)이나 멀리서 건너왔을 때(레일 이동)는 굴리지 않고 그 상태로 바로 놓는다 */
  type Timed = { at: number; on: boolean | null; tw: gsap.core.Animation };
  const timed: Timed[] = [];
  const settleHit = (settle: HTMLElement[], kind: "settle" | "odo") => () => {
    // 그 숫자가 이 화면에서 숨어 있으면(낮은 휴대폰의 오도미터 줄 등) 울릴 것이 없다
    if (!settle.length) return;
    if (kind === "odo") {
      gsap
        .timeline()
        .fromTo(settle, { yPercent: 0 }, { yPercent: 6, duration: 0.09, ease: "power2.out" })
        .to(settle, { yPercent: 0, duration: 0.2, ease: "hb.settle" });
    } else {
      // 기준점(50% 80%)은 CSS 에 고정 — 충격마다 계산 스타일을 읽지 않는다
      gsap.fromTo(settle, { scale: 1.04 }, { scale: 1, duration: 0.3, ease: "hb.settle", overwrite: "auto" });
    }
  };
  /** 릴 하나: 트리거 at(타임라인 시각)을 지나면 sec 초 동안 굴러 최종 값에 멈춘다 */
  function reel(id: string, at: number, sec = 0.6) {
    const box = reelBoxes.get(id);
    if (!box) return;
    box.p = 0;
    const tw = gsap.fromTo(
      box,
      { p: 0 },
      { p: 1, duration: sec, ease: "power2.out", paused: true, onUpdate: () => paintReels(), onComplete: settleHit(all(`[data-settle="${id}"]`).filter(shown), "settle") },
    );
    timed.push({ at, on: null, tw });
  }
  const timedSync = (t: number) => {
    for (const r of timed) {
      const on = t >= r.at;
      if (on === r.on) continue;
      const jump = r.on === null || Math.abs(t - r.at) > 1.2;
      r.on = on;
      if (jump) {
        r.tw.pause().progress(on ? 1 : 0, true);
        paintReels();
      } else if (on) r.tw.timeScale(1).play();
      else r.tw.timeScale(3).reverse();
    }
  };
  /* 1896 → 2026 오도미터: 장면 3 의 슬레이트가 오른 뒤 「1896 · 악보 라벨」에서 「2026 · 사진전 라벨」로 약 1초 동안 굴러 멈춘다.
     숫자와 라벨이 한 트윈에 묶여 있어 늘 짝이 맞는다 (두 라벨이 포개져 보이는 프레임 없음 — 앞 라벨이 다 빠진 뒤 다음 라벨) */
  const odoBox = reelBoxes.get("n2026");
  const odoTl = gsap.timeline({ paused: true, onUpdate: () => paintReels() });
  if (odoBox && odoLabels.length === 2) {
    odoBox.p = 0;
    // 세로형은 앞 라벨(1896 쪽)을 CSS 가 숨긴다 — 숨은 라벨은 건드리지 않는다
    if (live([odoLabels[0]]).length) odoTl.to(odoLabels[0], { opacity: 0, yPercent: -30, duration: 0.18, ease: "hb.exit" }, 0.15);
    odoTl
      .fromTo(odoBox, { p: 0 }, { p: 1, duration: 0.8, ease: "power3.inOut" }, 0.2)
      .fromTo(odoLabels[1], { opacity: 0, yPercent: 30 }, { opacity: 1, yPercent: 0, duration: 0.3, ease: "hb.reveal" }, 0.8);
    odoTl.eventCallback("onComplete", settleHit(all('[data-settle="n2026"]').filter(shown), "odo"));
    timed.push({ at: T.cut + 0.45, on: null, tw: odoTl });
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
  /* 「봄」이 오른쪽 끝에 닿아 잘리던 원인 (A4): ① 글자 감싸개(wmDolly)는 CSS 숨쉬기로 무대 가운데 기준 최대 1.022배까지 커져
     잰 값(offset — transform 무시)보다 바깥으로 밀려난다. ② [data-letter-px] 가 흐려지며 1.06배까지 다가온다.
     ③ 비대칭 transform-origin("0% 50%")은 스크럽을 되감을 때 GSAP 가 계산값(50%)으로 되돌려 놓아 x 계산과 어긋났다.
     그래서 크기 변화는 기본값(가운데) 기준으로만 쓰고, 두 배율을 모두 넣어 보이는 끝이 화면 양끝 24px 안쪽에 오게 잡는다 */
  const EDGE = 24;
  const BREATH = 1.025; // CSS --breath(1.022) 에 반올림 여유
  const PX_GROW = 0.06; // [data-letter-px] 1 → 1.06
  /** 숨쉬기 배율을 되돌린 「잰 값 기준」 안전 구간 [왼쪽 끝, 오른쪽 끝] — 감싸개 가운데(두 낱말 사이)를 기준으로 줄인다 */
  const safeSpan = () => {
    const a = rectOf(L0),
      b = rectOf(L2);
    const C = (a.L + b.L + b.W) / 2;
    return { lo: C - (C - EDGE) / BREATH, hi: C + (vw(100) - EDGE - C) / BREATH };
  };
  const fitK = () => {
    if (stacked) return 1;
    const a = rectOf(L0),
      b = rectOf(L2),
      h = rectOf(H.h1),
      g = gapPx(),
      s = safeSpan();
    const grow = 1 + PX_GROW / 2;
    const kL = (h.L - g - s.lo) / (a.W * grow);
    const kR = (s.hi - (h.L + h.W + g)) / (b.W * grow);
    // 문이 오른쪽에 치우친 좁은 노트북(1024)에서는 「봄」 쪽 자리가 좁다 — 문틀과 겹치지도, 화면 끝에 잘리지도 않도록 0.36 까지 줄인다
    return Math.max(0.36, Math.min(1, kL, kR));
  };
  /** 가운데 기준으로 줄어든 글자의 문 쪽 끝이 문 옆 틈에 오게 — 화면 쪽 끝은 안전 구간을 넘지 않는다 */
  // 세로형(크기 그대로, 움직이는 동안 흐려짐)은 예전 그대로: 화면 끝 16px 과 문 옆 틈 사이
  const splitL = () => {
    const a = rectOf(L0),
      h = rectOf(H.h1);
    if (stacked) return Math.max(16 - a.L, h.L - gapPx() - (a.L + a.W));
    const w = a.W * fitK();
    const right = Math.max(h.L - gapPx(), safeSpan().lo + w * (1 + PX_GROW / 2));
    return right - w / 2 - (a.L + a.W / 2);
  };
  const splitR = () => {
    const b = rectOf(L2),
      h = rectOf(H.h1);
    if (stacked) return Math.min(vw(100) - 16 - b.W - b.L, h.L + h.W + gapPx() - b.L);
    const w = b.W * fitK();
    const left = Math.min(h.L + h.W + gapPx(), safeSpan().hi - w * (1 + PX_GROW / 2));
    return left + w / 2 - (b.L + b.W / 2);
  };
  // 세로형은 아래 흐려짐 트윈이 크기를 맡는다 — 같은 속성을 두 트윈이 함께 쓰지 않게 여기서는 x 만
  const fitFrom = () => (stacked ? {} : { scale: 1 });
  const fitTo = stacked ? {} : { scale: fitK };
  // 0–0.06 죽은 구간(트랙패드 떨림 흡수) → 0.06–0.20 예비 동작: 두 낱말이 갈라지기 전에 서로 다가선다 (spec §3.2)
  const GATHER_X = () => vw(stacked ? 0.8 : 0.6);
  tl.fromTo(L0, { x: 0 }, { x: GATHER_X, duration: 0.14, ease: "power2.inOut" }, 0.06);
  tl.fromTo(L2, { x: 0 }, { x: () => -GATHER_X(), duration: 0.14, ease: "power2.inOut" }, 0.06);
  tl.fromTo(L0, { x: GATHER_X, ...fitFrom() }, { x: splitL, ...fitTo, duration: 0.75, ease: "hb.cam", immediateRender: false }, 0.2);
  tl.fromTo(L2, { x: () => -GATHER_X(), ...fitFrom() }, { x: splitR, ...fitTo, duration: 0.75, ease: "hb.cam", immediateRender: false }, 0.2);
  // 레일·건너뛰기는 글자가 흐려지기 시작한 뒤에 — 「봄」 위로 레일이 지나가지 않게
  tl.fromTo([rail, skip], { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.95);
  // 창호 미닫이: 글자가 벌어지는 틈에 닫힌 문이 놓이고, 문이 열리면 사람들이 있다.
  // 데스크톱은 글자가 흐려지기 시작할 때(0.7) 문이 놓인다 — 「봄」이 문짝 위에 겹쳐 보이지 않게
  // 투명도는 문 판(doors)이, 크기는 안쪽 감싸개가 — 문 판의 transform 은 손맛(무게 스프링)이 쓴다
  const doorFx = one("[data-door-fx]");
  const DOOR_AT = stacked ? 0.55 : 0.7;
  const DOOR_D = stacked ? 0.3 : 0.25;
  tl.fromTo(doors, { autoAlpha: 0 }, { autoAlpha: 1, duration: DOOR_D, ease: "hb.reveal" }, DOOR_AT);
  tl.fromTo(doorFx, { scale: 0.94 }, { scale: 1, duration: DOOR_D, ease: "hb.reveal" }, DOOR_AT);
  // 글자가 카메라를 스쳐 지나간다: 흐려지며 1.06 까지 다가온다 (크기는 안쪽 [data-letter-px] — 맞춤 배율과 다른 노드)
  if (stacked) {
    // 세로형: 글자가 화면 밖으로 밀려나며 가장자리에 조각이 남지 않도록 움직이는 동안 흐려진다
    tl.fromTo(letters, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.4, ease: "power2.in", immediateRender: false }, 0.2);
    tl.fromTo(letterPx, { scale: 1 }, { scale: 1.06, duration: 0.4, ease: "power2.in" }, 0.2);
  } else {
    tl.fromTo(letters, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.3, ease: "power2.in", immediateRender: false }, 0.7);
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

  /* ════════════ 01. 문화사업 — 헐버트 프로젝트 · 서촌 한옥 ════════════ */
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
  // 1896 → 2026 은 시간으로 굴린다 (아래 odo) — 스크롤이 어디서 멈춰도 반쯤 굴러 잘린 숫자가 남지 않는다
  capIn(H.h3, T.cut + 0.8);
  kenBurns(H.h3, 1, 1.04, T.cut + CUT_D, T.s4 - T.cut);

  /* 장면 3' — 액자는 초상의 오른쪽 위 모서리로 물러나 작은 인화가 되고, 사람(헐버트)이 주인공이 된다 */
  tl.addLabel("s3p", T.s3p);
  const COLLAGE_K = stacked ? 0.4 : 0.55;
  /** 얼굴 자리: 초상의 가로 28–72% · 위 55% (NEW-2 — 좁은 데스크톱에서 액자가 레일에 밀려 들어와 눈·코를 덮었다) */
  const FACE = { l: 0.28, r: 0.72, b: 0.55 };
  const collage = () => {
    const f3 = rectOf(H.h3),
      p = rectOf(H.h3p),
      c = cut();
    let k = COLLAGE_K;
    let w = f3.W * k;
    let h = f3.H * k;
    // 오른쪽 레일(보일 때)·화면 끝 안쪽으로 붙잡는다
    const maxCx = () => vw(100) - railGutter() - w / 2;
    let tx = Math.min(p.L + p.W + w * (stacked ? 0 : 0.05), maxCx());
    // 세로형: 위쪽 모서리에 두면 낮은 휴대폰에서 장 제목을 덮는다 — 오른쪽 아래(어깨) 모서리로.
    // 데스크톱: 위쪽 모서리이되 헤더(68px) 아래 16px 보다 위로 올라가지 않는다
    let ty = stacked ? p.T + p.H * 0.7 : Math.max(p.T + p.H * 0.08, 68 + 16 + h / 2 + 4);
    if (!stacked && tx - w / 2 < p.L + p.W * FACE.r) {
      // 오른쪽 위에 둘 자리가 없다(레일에 밀려 얼굴 위로 들어온다): 오른쪽 아래(어깨·옷) 모서리로 내려 얼굴 자리 아래에 둔다.
      // 초상 캡션(「호머 B. 헐버트 …」) 위 · 화면 아래(건너뛰기 줄 56px) 위에 놓이고, 자리가 모자라면 그만큼 작게
      const pc = capOf(H.h3p);
      const top = p.T + p.H * FACE.b + 6;
      const bottom = Math.min(vh(100) - 56, pc && shown(pc) ? rectOf(pc).T - 10 : Infinity);
      k = Math.max(0.3, Math.min(COLLAGE_K, (bottom - top) / f3.H));
      w = f3.W * k;
      h = f3.H * k;
      tx = Math.min(p.L + p.W + w * 0.05, maxCx());
      ty = Math.min(Math.max(top + h / 2, p.T + p.H - h * 0.35), bottom - h / 2);
    }
    // 매치컷이 남긴 transform-origin(인화지 중심) 기준으로 줄어든 뒤의 중심이 (tx, ty) 에 오게
    const ox = f3.L + c.ox,
      oy = f3.T + c.oy;
    return { k, x: tx - (ox + k * (f3.L + f3.W / 2 - ox)), y: ty - (oy + k * (f3.T + f3.H / 2 - oy)) };
  };
  capOut(H.h3, T.s3p);
  // 액자는 초상이 다 드러나기(T.s3p + 0.65) 전에 제자리에 닿는다 — 0.6 이던 때는 마지막 움직임이 막 드러난 수염 위를 지나갔다 (NEW-2)
  tl.fromTo(
    H.h3,
    { x: 0, y: 0, scale: 1, rotation: 0 },
    { x: () => collage().x, y: () => collage().y, scale: () => collage().k, rotation: 2.5, duration: 0.5, ease: "hb.cam", immediateRender: false },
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

  /* 장면 4 — 아리랑 전시 포스터 (지난 전시 · 언론보도 13건). 제목은 아직 01 문화사업이다 */
  tl.addLabel("s4", T.s4);
  reveal(H.h4, "bottom", T.s4, 0.55);
  kenBurns(H.h4, 1.1, 1.02, T.s4, T.kv - T.s4 + 0.2);
  travel(T.s4);
  frameTo(R(H.h4), T.s4, 0.6);
  focusLock(T.s4 + 0.6, R(H.h4));
  capOut(H.h3p, T.s4);
  capOut(S.s3a, T.s4);
  if (shown(S.s3a)) tl.to(S.s3a, { y: () => -vh(8), autoAlpha: 0, duration: 0.4, ease: "hb.exit" }, T.s4);
  hideLines(slate("3"), T.s4);
  out(H.h3p, T.s4 + 0.12);
  out(H.h3, T.s4 + 0.06, { scale: () => collage().k * 0.94 });
  showLines(slate("4"), T.s4 + HIDE_GAP);
  reel("n13", T.s4 + HIDE_GAP); // 언론보도 13건 — 슬레이트 줄이 오르기 시작하는 순간(아직 투명)에 굴러 시작
  capIn(H.h4, T.s4 + 0.45);

  /* ════════════ 02. 공모전사업 — 꿈꾸는 아리랑 AI 영상 공모전 · AI꿈 플랫폼 ════════════ */
  /* 첫 장면 — 키비주얼: 「헐버트의 아리랑을, 이번엔 AI로」. 왼쪽 단의 제목이 01 → 02 로 바뀐다 */
  tl.addLabel("kv", T.kv);
  headOut(colHead, T.kv);
  // 01 제목이 다 빠진 뒤(0.27)에 02 제목이 들어온다 — 두 제목이 겹쳐 보이지 않게
  headIn(colHead2, T.kv + 0.3);
  reveal(H.hk, "right", T.kv, 0.55);
  kenBurns(H.hk, 1.12, 1.02, T.kv, T.s5 - T.kv + 0.2);
  travel(T.kv);
  frameTo(R(H.hk), T.kv, 0.6);
  focusLock(T.kv + 0.6, R(H.hk));
  // 새 장의 착지 — 사진 층이 한 번 가라앉았다 제자리
  arrival(T.kv + 0.6, 5);
  capOut(H.h4, T.kv);
  hideLines(slate("4"), T.kv);
  out(H.h4, T.kv + 0.12);
  showLines(slate("kv"), T.kv + HIDE_GAP);
  capIn(H.hk, T.kv + 0.45);

  /* 장면 5 — 462편의 아리랑이 모이다 (꿈꾸는 아리랑 AI 영상 공모전) */
  tl.addLabel("s5", T.s5);
  reveal(H.h5, "bottom", T.s5, 0.55);
  kenBurns(H.h5, 1.15, 1.03, T.s5, T.sheet - T.s5 + 0.2);
  travel(T.s5);
  frameTo(R(H.h5), T.s5, 0.6);
  focusLock(T.s5 + 0.6, R(H.h5));
  capOut(H.hk, T.s5);
  hideLines(slate("kv"), T.s5);
  out(H.hk, T.s5 + 0.12);
  showLines(slate("5"), T.s5 + HIDE_GAP);
  // 숫자는 슬레이트가 오르기 시작하는 순간부터 시간으로 굴러(462 0.6초 · 2,384 0.75초) 본문이 읽히는 구간 전체에서 실제 값에 멈춰 있다.
  // 새로고침·회전·레일 이동으로 건너뛰면 굴리지 않고 그 상태(최종 값)로 바로 놓는다
  reel("n462", T.s5 + HIDE_GAP);
  reel("n2384", T.s5 + HIDE_GAP, 0.75);
  reveal(S.s5a, "right", T.s5 + 0.25, 0.5);
  capIn(S.s5a, T.s5 + 0.5);
  reveal(S.s5b, "bottom", T.s5 + 0.35, 0.5);
  capIn(H.h5, T.s5 + 0.4);

  /* 당겨 보기 — 두 사업의 사람들과 고객 영상이 고리를 이루며 모여든다 (사람이 모이는 곳) */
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
      const reach = Math.hypot(vw(100), vh(100)) * 0.62;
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

  /* 보이는 벽 한 벌만 — 가로형 삼각형 48 · 세로형 사각형 24 (세로형 ↔ 가로형이 바뀌면 다시 빌드한다).
     세로형 벽은 조각이 절반이라 같은 시간에 다 번지도록 순번 간격을 늘린다 */
  const shards = all("[data-shard]").filter(shown);
  const shardData = (s: HTMLElement) => (s.dataset.shard === "m" ? SHARDS_M : SHARDS)[Number(s.dataset.i)];
  const RANK_STEP = stacked ? (0.008 * (SHARDS.length - 1)) / (SHARDS_M.length - 1) : 0.008;
  if (classic) {
    tl.fromTo(shards, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, stagger: { each: 0.01, from: "random" } }, WALL_AT);
  } else {
    shards.forEach((s) => {
      const d = shardData(s);
      const at = WALL_AT + (stacked ? d.rankM : d.rankD) * RANK_STEP;
      // 첫 프레임부터 불투명 — 반투명 회색 삼각형이 겹쳐 보이는 순간 없이 먹이 번지듯 자라기만 한다
      tl.set(s, { autoAlpha: 1 }, at);
      // 기준점(파편 중심)은 SSR 인라인 스타일에 고정 — 벽이 서는 순간 파편마다 계산 스타일을 읽지 않는다
      tl.fromTo(s, { scale: 0.6 }, { scale: 1, duration: SHARD_GROW, ease: "power2.out", immediateRender: false }, at);
    });
  }
  /* 서 있는 벽은 한 장이다: 파편들은 합성 레이어로 올리지 않고 벽 한 층에 함께 그려진다 (자라는 0.6u 동안만 다시 칠한다).
     부서지는 순간(T.shatter 직전)에만 각 파편을 레이어로 올리고, 다 사라진 파편은 곧바로 내린다 (아래 흩어짐 루프) —
     예전처럼 벽이 서 있는 내내 48장 + 3D 정렬용 레이어 49장이 떠 있지 않다 (NEW-perf-1) */
  if (!classic) tl.set(shards, { willChange: "transform" }, T.shatter - 0.02);
  const videoLayer = one("[data-video]");
  tl.set(videoLayer, { autoAlpha: 1 }, WALL_DONE);
  tl.fromTo([rail, skip], { color: "#17140f" }, { color: "#fff", duration: 0.3, immediateRender: false }, DARK_FROM - 0.1);

  /* ════════════ 03. AI 콘텐츠사업 — AI 영상 제작 (승인된 벽 — 시각만 이동) ════════════ */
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
    // 다 사라진 금(전체 화면 SVG)은 그리지 않는다 — 부서지는 동안 영상 위에 빈 전체 화면 층이 남지 않게 (sync 의 gate 가 맡는다)
    tl.fromTo(one("[data-video-el]"), { scale: 1.12 }, { scale: 1, duration: 1.2, ease: "power2.out" }, T.shatter);
  }
  tl.to(wallText, { opacity: 0, scale: 1.08, duration: 0.3, ease: "power2.inOut" }, T.shatter);
  // 사라진 벽 글귀(전체 화면 층)도 그리지 않는다 — sync 의 gate 가 글귀 층(부모)을 숨긴다. 글귀 자체에는 visibility 를 쓰지 않는다:
  // 되감을 때 GSAP 이 계산값(visible)을 인라인으로 되돌려 써서 부모를 숨겨도 글귀 층이 계속 그려졌다 (화면낭독기용 문장은 따로 있다 — 이 층은 aria-hidden)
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
  shards.forEach((s) => {
    const d = shardData(s);
    const [r1, r2, r3, r4, r5, r6] = d.c;
    const dx = () => (d.cx - 50) * (0.9 + r1) * vw(1);
    const dy = () => (d.cy - 50) * (0.9 + r2) * vh(1) + 20 * vh(1) * r3;
    if (classic) {
      tl.to(s, { x: dx, y: dy, rotate: (r4 - 0.5) * 140, scale: 0.6 + r5 * 0.3, autoAlpha: 0, duration: 1.1, ease: "power3.in" }, T.shatter + r6 * 0.25);
      return;
    }
    // 글자 중심에서 먼 파편일수록 늦게 — 깨짐이 바깥으로 번진다. x·회전은 감속, y는 가속(무게)
    const at = T.shatter + (d.dist / 70) * 0.28;
    const toward = d.e.toward;
    /* 뒤집히며 날아가는 느낌은 평면 변환으로: 3D 회전(rotationX/Y)을 정사영하면 세로·가로 배율이 cos 만큼 줄어든다.
       원근(perspective)·3D 맥락이 없으니 파편마다 3D 정렬 레이어가 생기지 않는다 (승인된 궤적·시각·곡선은 그대로) */
    const k = toward ? d.e.ts : 0.6 + r5 * 0.3;
    const flip = stacked || tier0 === "lite" ? { x: 1, y: 1 } : { x: Math.cos((d.e.ry * Math.PI) / 180), y: Math.cos((d.e.rx * Math.PI) / 180) };
    const fade = toward ? 0.55 : 1.1;
    // x · 회전 · 크기는 같은 곡선(감속)·같은 길이 — 한 트윈으로 묶어 프레임마다 transform 쓰기를 한 번 줄인다 (승인된 궤적 그대로)
    tl.to(s, { x: dx, rotate: (r4 - 0.5) * 160, scaleX: k * flip.x, scaleY: k * flip.y, duration: 1.1, ease: "power2.out" }, at);
    tl.to(s, { y: () => dy() + vh(22), duration: 1.1, ease: "power2.in" }, at);
    tl.to(s, { autoAlpha: 0, duration: fade, ease: "power2.in" }, at);
    // 다 사라진 파편은 곧바로 레이어에서 내린다
    tl.set(s, { willChange: "auto" }, at + fade);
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
  // 누적 제작 영상 400편 이상: 설명이 오르기 시작할 때 시간으로 굴러 0.6초 안에 멈춘다 —
  // 예전처럼 설명이 다 읽히는 동안 「000편」에 멈춰 있는 구간이 없다 (B2)
  reel("n400", T.ch2Head + 0.3);

  /* ════════════ 04. 일자리창출사업 — AI 영상 크리에이터 · 별님 매칭설명회 (승인된 봄) ════════════ */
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
  live(all("[data-petal]")).forEach((p) => {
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
    // 남는 높이는 위에 더(0.7) 준다 — 고정이 풀려 다음 구역(비전)으로 넘어갈 때 사람 띠 아래 빈 봄빛 띠가 짧게 (E3)
    const shift = Math.max(0, (vh(96) - (want + pr.H * k)) * 0.7);
    return { y: want + shift - pr.T, k, shift };
  };
  tl.set(finalBox, { y: () => finalFit().shift }, T.finale);
  // 기준점(50% 0%)은 CSS(.people)에 고정
  tl.to(peopleBox, { y: () => finalFit().y, scale: () => finalFit().k, duration: 1, ease: "hb.cam" }, q(8.5));
  if (!stacked) {
    const mid = (persons.length - 1) / 2;
    persons.forEach((p, i) => tl.to(p, { x: () => (i - mid) * -vw(0.5), duration: 1, ease: "hb.cam" }, q(8.5)));
  }
  tl.set(finalBox, { opacity: 1, pointerEvents: "auto" }, T.finalIn);
  // 세로형(휴대폰): 사업 이름 줄이 하나씩 오르는 동안 제목이 비어 있는 멈춤 화면이 길지 않게 — 짧게 차례로, 제목도 거의 함께 (NEW-5)
  const ebs = live(all("[data-eb]", finalBox));
  if (ebs.length) tl.fromTo(ebs, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35, ease: "hb.reveal", stagger: stacked ? 0.04 : 0.12 }, T.finalIn);
  tl.fromTo(all("[data-line]", finalBox), LINE_IN, lineIn(0.6, 0.1), T.finalIn + (stacked ? 0.04 : 0.15));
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
  const TAIL = 0.8;
  const tailAt = tl.duration();
  tl.to({}, { duration: TAIL }, tailAt);
  // 고정이 풀리기 전에 장 레일(데스크톱)·진행 막대(세로형)는 걷힌다 — 무대와 함께 위로 밀려 올라가며 「04 일자리창출」 조각만 남지 않게 (E3)
  const railBarBox = railBar.parentElement!;
  tl.to([rail, railBarBox], { opacity: 0, duration: 0.25, ease: "hb.exit" }, tailAt + 0.15);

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
  /* 상태 표시는 그 표시를 쓰는 요소에만 단다 (NEW-perf-2): 이야기 섹션이나 <html> 같은 뿌리에 속성을 바꾸면
     그 아래 전체가 스타일 무효화 대상이 된다 */
  const flagOn = (n: HTMLElement, name: string, on: boolean) => {
    if (n.hasAttribute(name) !== on) n.toggleAttribute(name, on);
  };
  const flag = (name: string, on: boolean) => flagOn(el, name, on);
  /** 구간 밖에서는 그리지 않는 전체 화면 층 (visibility) — 보이는 동안만 합성된다. GSAP 은 이 층들의 visibility 를 쓰지 않는다 */
  const gate = (n: HTMLElement | null, on: boolean) => {
    if (!n) return;
    const v = on ? "" : "hidden";
    if (n.style.visibility !== v) n.style.visibility = v;
  };
  // 헤더(이야기 바깥)의 모습: 고정 중 "on" · 03 어두운 구간 "dark" · 고정이 풀린 뒤 무대가 헤더 밑을 지나가는 동안 "end"(불투명)
  const header = document.querySelector<HTMLElement>("[data-site-header]");
  const grain = one("[data-grain]");
  const darkMarks = [rail, skip, grain];
  const setStory = (v: string) => {
    if (v === storyState) return;
    storyState = v;
    if (header) {
      if (v) header.dataset.story = v;
      else delete header.dataset.story;
    }
    darkMarks.forEach((n) => flagOn(n, "data-dark", v === "dark"));
  };
  /** 고정이 풀린 뒤 이야기 무대가 아직 헤더 밑에 있는지 (아래 tailSt) */
  let tail = false;
  const headerState = (t: number) => (st?.isActive ? (t >= DARK_FROM && t < DARK_TO ? "dark" : "on") : tail ? "end" : "");
  const wallTextLayer = wallText.parentElement;
  const cracksSvg = one("[data-cracks]");
  const planes = all("[data-fx^='petals-']");
  const ch1Box = one("[data-ch1]");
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
    if (st) setStory(headerState(t));
    const a = t < T.kv ? "ch1" : t < T.handoff + 0.4 ? "ch2" : t < T.ch3 ? "ch3" : "ch4";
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
    const spring = !!st?.isActive && t >= SPRING_FROM;
    // 꽃잎 판은 04 직전부터만 그린다 (고정이 풀린 뒤에도 마지막 장면의 꽃잎은 그대로 보인다)
    const petalsOn = t >= SPRING_FROM - 0.1;
    planes.forEach((n) => {
      gate(n, petalsOn);
      flagOn(n, "data-spring", spring);
    });
    // 벽(파편·금)은 번지기 직전부터 다 흩어질 때까지만, 금 층은 금이 가는 동안만, 벽 글귀 층은 글이 있는 동안만 그린다 —
    // 01·02 무대 위에 빈 전체 화면 층이 겹쳐 합성되지 않게 (NEW-perf-1)
    gate(wall, t >= WALL_AT - 0.05 && t < SHATTER_END + 0.05);
    gate(cracksSvg, t >= T.shatter - 0.3 && t < T.shatter + 0.15);
    gate(wallTextLayer, t >= T.wallText - 0.05 && t < T.shatter + 0.35);
    // 사진 레이어 구간: 뷰파인더 무대(01·02) · 고객 영상 장면(03) · 사람 띠(04~) — 켄 번스·드러내기를 합성만으로 그린다 (CSS)
    flagOn(ch1Box, "data-photos", t < T.handoff + 0.4);
    flagOn(works, "data-photos", t >= T.works - 0.3 && t < T.ch3 + 0.4);
    flagOn(peopleBox, "data-photos", t >= T.people - 0.3);
    timedSync(t);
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

  /* ── 미리 초기화: 리프레시(invalidate) 뒤 트윈은 처음 그려질 때 초기화된다(계산 스타일 읽기 · 함수형 값 · 시작값 기록).
     첫 스크롤이 그 비용을 치르지 않도록, 한가할 때 조금씩 앞으로 그려 두고 같은 작업 안에서 제자리로 돌린다
     (콜백 없이 · 같은 작업 안이라 화면에는 한 번도 그려지지 않는다) ── */
  type Deadline = { timeRemaining(): number };
  const hasIdle = typeof window.requestIdleCallback === "function";
  const ric = (cb: (d: Deadline) => void): number =>
    hasIdle ? window.requestIdleCallback(cb, { timeout: 1500 }) : window.setTimeout(() => cb({ timeRemaining: () => 8 }), 60);
  const cic = (id: number) => (hasIdle ? window.cancelIdleCallback(id) : window.clearTimeout(id));
  let warmId = 0;
  let warmAt = 0;
  let dead = false;
  const warmStep = (d: Deadline) => {
    warmId = 0;
    if (dead) return;
    const D = tl.duration();
    const t0 = tl.time();
    warmAt = Math.max(warmAt, t0);
    const until = performance.now() + Math.min(12, Math.max(4, d.timeRemaining() - 2));
    let moved = false;
    while (warmAt < D && performance.now() < until) {
      warmAt = Math.min(D, warmAt + 0.5);
      tl.time(warmAt, true);
      moved = true;
    }
    if (moved) tl.time(t0, true);
    if (warmAt < D) warmId = ric(warmStep);
  };
  function warmUp() {
    if (warmId) cic(warmId);
    warmAt = 0;
    warmId = ric(warmStep);
  }

  const PER_UNIT = stacked ? 30 : 40; // vh / unit
  // spec §4.1: 데스크톱 0.5 (Lenis 1.2초와 함께 입력→그림 지연 약 0.2초 단축), 세로형 0.35 (손가락 아래에서 굼뜨지 않게).
  // ?feel=a 는 예전 값(0.6)으로 나란히 비교한다
  const SCRUB = stacked ? 0.35 : opts.feelA ? 0.6 : 0.5;
  let feel: StoryFeel | null = null;
  st = ScrollTrigger.create({
    trigger: el,
    start: "top top",
    end: () => `+=${Math.round(tl.duration() * vh(PER_UNIT))}`,
    pin: true,
    // SSR 로 미리 둔 자리 — ScrollTrigger 가 섹션을 새 div 로 옮기지 않는다 (리프레시마다 CSS 애니메이션 재시작 방지)
    pinSpacer: spacer ?? undefined,
    scrub: SCRUB,
    anticipatePin: 1,
    // 다시 초기화는 위 onRefreshInit 이 레이아웃이 바뀌었을 때만 한다
    invalidateOnRefresh: false,
    animation: tl,
    onToggle: () => sync(),
    onRefresh: (self) => {
      if (reinit) {
        reinit = false;
        // 되돌린 타임라인을 지금 위치까지 다시 그린다 (콜백 없이 — 아래 sync 가 한 번 맞춘다)
        tl.totalProgress(self.progress, true);
        warmUp();
      }
      sync();
      feel?.refresh();
    },
  });
  /* 고정이 풀린 뒤 무대가 헤더 밑을 지나가는 동안: 반투명(흐림) 헤더 뒤로 마무리 버튼이 검은 얼룩처럼 비치지 않게 헤더를 불투명하게 (E3 · NEW-1).
     고정 구간 바로 뒤부터 무대 아래끝이 헤더(68px)를 지날 때까지 — 위치는 리프레시 때만 잰다 */
  const tailSt = ScrollTrigger.create({
    start: () => st!.end - 1,
    end: () => st!.end + Math.max(0, el.offsetHeight - 68),
    onToggle: (self) => {
      tail = self.isActive;
      setStory(headerState(tl.time()));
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
    vhPx: () => vh(100),
    chapterOf,
    onPredict: opts.onPredict,
  });
  feel.refresh();
  /** 글 상자(날짜 줄·버튼·사람 띠)의 크기에 기대는 함수형 트윈 */
  const textDeps = [...tl.getTweensOf(peopleBox), ...tl.getTweensOf(finalBox)].filter((tw) =>
    Object.values(tw.vars).some((v) => typeof v === "function"),
  );
  // 처음 빌드한 트윈들은 아직 한 번도 초기화되지 않았다 — 한가할 때 미리 초기화해 둔다 (첫 스크롤이 치르지 않게)
  warmUp();

  if (process.env.NODE_ENV !== "production") {
    (window as unknown as { __story?: unknown }).__story = { tl, st, T, TX, hits, feel, timed, reelBoxes };
    /* 읽는 시간 검사 (spec §5.3): 글이 다 나타난 뒤 첫 퇴장까지 — 속도는 이 구간을 줄이지 못한다(scrub·길이 불변) */
    assertDwell(tl, [
      { name: "slate1", el: slate("1"), min: 0.85 },
      { name: "slate2", el: slate("2"), min: 0.85 },
      { name: "slate3", el: slate("3"), min: 0.85 },
      { name: "slate4", el: slate("4"), min: 0.85 },
      { name: "slateKv", el: slate("kv"), min: 0.85 },
      { name: "slate5", el: slate("5"), min: 0.85 },
      { name: "statement", el: slate("stmt"), min: 0.6 },
      { name: "wallText", el: wallText, min: 0.35, until: T.shatter - 0.25 },
      { name: "ch03", el: ch2, min: 0.85 },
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
    stale() {
      return layoutKey() !== keyAt;
    },
    settleFonts() {
      const [core, text] = keyAt.split("#");
      if (coreKey() !== core) {
        ScrollTrigger.refresh();
        return;
      }
      if (textKey() === text) return;
      // 글 상자만 달라졌다: 그 값을 쓰는 트윈(04 사람 띠 · 마무리 구도)이 아직 앞에 있으면 그것들만 다시 초기화한다 —
      // 핀 위치는 글꼴과 무관하므로 전체 리프레시(타임라인 전체를 되돌리고 수백 개 트윈을 다시 초기화)를 하지 않는다
      if (tl.time() < T.people - 0.05) {
        remeasure();
        textDeps.forEach((tw) => tw.invalidate());
      } else ScrollTrigger.refresh();
    },
    cleanup() {
      dead = true;
      if (warmId) cic(warmId);
      ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
      timed.forEach((r) => r.tw.kill());
      gsap.set(odoLabels, { clearProps: "opacity,transform" });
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
      tailSt.kill();
      setStory("");
      flag("data-scrolled", false);
      planes.forEach((n) => {
        n.style.visibility = "";
        n.removeAttribute("data-spring");
      });
      [wall, cracksSvg, wallTextLayer].forEach((n) => n && (n.style.visibility = ""));
      [ch1Box, works, peopleBox].forEach((n) => n.removeAttribute("data-photos"));
      railItems.forEach((b) => {
        b.removeAttribute("data-active");
        b.removeAttribute("aria-current");
      });
      releaseForce3D();
    },
  };
}
