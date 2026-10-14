"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { preload } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getLenis } from "@/components/SmoothScroll";
import styles from "./story.module.css";
import { LQIP } from "./lqip";
import { CHAPTER_ORDERS, buildStory, type StoryApi } from "./storyTimeline";
import StoryStatic from "./StoryStatic";
import { BRIEFING_NONE } from "./schedule";
import {
  BLANK_GIF,
  BOM_MASK,
  BUSINESSES,
  CRACKS,
  DESKTOP_ONLY_MEDIA,
  GATHER,
  HEROES,
  PEOPLE,
  PEOPLE_NOTE,
  PETALS,
  SATELLITES,
  SHARDS,
  SHARDS_M,
  SLATES,
  STAGE_HEADS,
  STORY_NAME,
  WORDMARK,
  WORK_STILLS,
  commas,
  heroById,
  type Business,
  type Hero,
  type Satellite,
  type Slate,
} from "./storyData";

gsap.registerPlugin(ScrollTrigger);

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

type Vars = CSSProperties & Record<`--${string}`, string | number | undefined>;
const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

const STACKED_MEDIA = "(max-width: 767px), (max-aspect-ratio: 4/5)";
const MOTION_OK = "(prefers-reduced-motion: no-preference)";
const REDUCED = "(prefers-reduced-motion: reduce)";
const HERO_SIZES = "(max-width: 767px) 92vw, (max-aspect-ratio: 4/5) 92vw, 50vw";
const SAT_SIZES = "(max-width: 767px) 46vw, (max-aspect-ratio: 4/5) 46vw, 22vw";
/* 04 사람들 띠: 데스크톱 min(1040px, 74vw) 를 3칸으로 (사이 16px 둘), 세로형은 두 칸(2+1) */
const PEOPLE_SIZES =
  "(max-width: 767px) calc((min(100vw, 592px) - 40px) / 2), (max-aspect-ratio: 4/5) calc((min(100vw, 592px) - 40px) / 2), min(336px, calc((74vw - 32px) / 3))";
const srcSetOf = (h: { src: string; src800?: string; w800?: number; w: number }) =>
  h.src800 ? `${h.src800} ${h.w800 ?? 800}w, ${h.src} ${h.w}w` : undefined;

/** 첫 두 장면 뒤의 사진은 load 이후에 순서대로 받는다 — 첫 화면(워드마크·첫 사진)과 대역폭을 다투지 않게.
    실제 주소는 data-src/data-srcset 에 두고, ScrollStory 의 대기열이 장면 순서(data-order)대로 몇 장씩 붙인다. */
function deferred(src: string, srcSet: string | undefined, order: number) {
  return { src: BLANK_GIF, "data-src": src, "data-srcset": srcSet, "data-order": order } as const;
}

/* ── 줄 단위 리빌 (JSX 에서 미리 나눈다 — 하이드레이션 뒤 DOM 변형 없음).
   글자(자모) 단위로 쪼개거나 마스크로 획을 자르지 않는다: 스크롤이 어디서 멈춰도 화면에는 완성된 글자만 있다
   (줄이 투명도와 짧은 상승으로 나타나고 사라진다). ── */
function Line({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cx(styles.lineMask, className)}>
      <span className={styles.lineInner} data-line>
        {children}
      </span>
    </span>
  );
}

/** 장 머리: 번호 · 사업 이름(큰 제목) · 대표 프로젝트(부제 한 줄).
    데스크톱은 제목 아래 한 줄, 세로형은 번호 줄 옆으로 올라가 높이를 더하지 않는다 (낮은 휴대폰에서 사진과 겹치지 않게).
    heading={false}: 보이는 제목만 (01 · 02 무대 제목 — 화면낭독기용 제목은 장면 목록 바로 앞에 따로 둔다) */
function ChapterHead({ b, heading = true }: { b: Business; heading?: boolean }) {
  const Title = heading ? "h2" : "p";
  return (
    <div className={styles.head}>
      <span className={cx(styles.lineMask, styles.numMask)}>
        <span className={cx(styles.lineInner, styles.num)} data-num>
          {b.num}
        </span>
      </span>
      <Title className={styles.chTitle}>
        <Line>{b.title}</Line>
      </Title>
      <p className={styles.chSub}>
        <Line>{b.sub}</Line>
      </p>
    </div>
  );
}

/** 화면낭독기용 사업 제목 — 「01 문화사업 — 헐버트 프로젝트 · 서촌 한옥」 */
const headLabel = (b: Business) => `${b.num} ${b.title} — ${b.sub}`;

/* ── 사진 한 장 (인화 / 화면 재질) ── */
function ScreenFx({ progress }: { progress: number }) {
  return (
    <span className={styles.screenFx} aria-hidden="true">
      <span className={styles.play} />
      <span className={styles.progress}>
        <i style={{ width: `${progress}%` }} />
      </span>
    </span>
  );
}

function HeroShot({ h, index }: { h: Hero; index: number }) {
  // 첫 장면(문 뒤)과 둘째 장면만 바로 받는다. 움직임 줄이기에서는 이 무대를 쓰지 않으므로 받지 않는다.
  const eager = index < 2;
  const vars: Vars = { "--a": h.a, "--cap": `${h.cap}px`, zIndex: h.z };
  const imgProps = eager ? { src: h.src, srcSet: srcSetOf(h) } : deferred(h.src, srcSetOf(h), index * 10);
  return (
    <figure className={cx(styles.shot, styles.plate, h.material === "print" ? styles.print : styles.screen)} style={vars} data-plate={h.id}>
      <div className={styles.drift} data-drift>
        <div className={styles.frame} data-frame>
          <div className={styles.mask} style={LQIP[h.id] ? { backgroundImage: `url(${LQIP[h.id]})` } : undefined} data-mask>
            <picture>
              {eager && <source media={REDUCED} srcSet={BLANK_GIF} />}
              <img
                {...imgProps}
                sizes={h.src800 ? HERO_SIZES : undefined}
                alt={h.alt}
                width={h.w}
                height={h.h}
                fetchPriority={index === 0 ? "high" : eager ? "auto" : "low"}
                decoding="async"
                style={h.objectPosition ? { objectPosition: h.objectPosition } : undefined}
                data-img
              />
            </picture>
          </div>
          {h.material === "screen" && <ScreenFx progress={28 + ((index * 17) % 46)} />}
        </div>
        <figcaption className={cx(styles.cap, h.capSide === "right" && styles.capRight, h.capHideM && styles.capNoM)} data-cap>
          {h.caption}
        </figcaption>
      </div>
    </figure>
  );
}

function SatShot({ s, index }: { s: Satellite; index: number }) {
  const hero = heroById(s.hero);
  const heroIndex = HEROES.indexOf(hero);
  const vars: Vars = {
    "--a": s.a,
    "--ha": hero.a,
    "--hcap": `${hero.cap}px`,
    "--sx": s.sx,
    "--sy": s.sy,
    "--sw": s.sw,
    "--msx": s.m?.sx ?? s.sx,
    "--msy": s.m?.sy ?? s.sy,
    "--msw": s.m?.sw ?? s.sw,
    "--r": `${s.r}deg`,
  };
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...deferred(s.src, s.src600 ? `${s.src600} ${s.w600 ?? 600}w, ${s.src} ${s.w}w` : undefined, heroIndex * 10 + 1 + index)}
      sizes={s.src600 ? SAT_SIZES : undefined}
      alt={s.alt}
      width={s.w}
      height={s.h}
      fetchPriority="low"
      decoding="async"
      style={s.objectPosition ? { objectPosition: s.objectPosition } : undefined}
      data-img
    />
  );
  return (
    <figure
      className={cx(styles.shot, styles.sat, s.material === "print" ? styles.print : styles.screen, s.mat && styles.mat, !s.m && styles.dOnly)}
      style={vars}
      data-sat={s.id}
    >
      <div className={styles.drift} data-drift>
        <div className={styles.frame} data-frame>
          <div className={styles.mask} data-mask>
            {s.m ? (
              img
            ) : (
              <picture>
                <source media={DESKTOP_ONLY_MEDIA} srcSet={BLANK_GIF} />
                {img}
              </picture>
            )}
          </div>
          {s.material === "screen" && <ScreenFx progress={34 + ((index * 23) % 40)} />}
        </div>
        {s.caption && (
          <figcaption className={cx(styles.satCap, s.capM && styles.satCapM, s.capTop && styles.satCapTop)} data-cap>
            <span className={styles.satCapTitle}>{s.caption}</span>
            {s.sub && <span className={styles.satCapSub}>{s.sub}</span>}
          </figcaption>
        )}
      </div>
    </figure>
  );
}

/* ── 워드마크 글자 한 자 (Pretendard 800 윤곽선 — 글꼴을 받기 전에도 같은 모양) ── */
function Glyph({ d }: { d: string }) {
  return (
    <svg className={styles.glyph} viewBox={`0 0 ${WORDMARK.w} ${WORDMARK.h}`} aria-hidden="true" focusable="false">
      <path d={d} fillRule="evenodd" />
    </svg>
  );
}

/* ── 숫자 릴 (spec §3.4): 자리마다 0–9,0 열한 칸의 띠. 서버 렌더는 최종값에 놓여 있고(움직임 줄이기·스크립트 없음도 같다),
   타임라인이 위치 p 0→1 로 굴린다 — p = 1 이면 언제나 정확한 최종값. 쉼표는 움직이지 않는다 ── */
const DIGITS11 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
const stripY = (pos: number) => `translateY(${(-(pos / 11) * 100).toFixed(4)}%)`;

function Reel({ value, from = 0, plain = false, label = true }: { value: number; from?: number; plain?: boolean; label?: boolean }) {
  const shown = plain ? String(value) : commas(value);
  const digits = String(value);
  const fromDigits = String(from).padStart(digits.length, "0").slice(-digits.length);
  // 표시 글자마다 몇 번째 자리인지 (쉼표는 -1)
  const chars = shown.split("").map((c, i, arr) => ({ c, k: /\d/.test(c) ? arr.slice(0, i + 1).filter((x) => /\d/.test(x)).length - 1 : -1 }));
  return (
    <>
      <span className={styles.settle} data-fx="settle" data-settle={`n${value}`}>
        <span className={styles.reel} data-reel={`n${value}`} data-to={digits} data-from={fromDigits} aria-hidden="true">
          {chars.map(({ c, k }, i) => {
            if (k < 0) return <span key={i}>{c}</span>;
            return (
              <span key={i} className={styles.reelCol}>
                <span className={styles.reelStrip} style={{ transform: stripY(Number(digits[k])) }} data-strip>
                  {DIGITS11.map((n, j) => (
                    <span key={j}>{n}</span>
                  ))}
                </span>
              </span>
            );
          })}
        </span>
      </span>
      {label && <span className={styles.srOnly}>{shown}</span>}
    </>
  );
}

function Odometer() {
  return (
    <span className={styles.odo} data-odo>
      {/* 날짜에 따라 시제가 바뀌지 않게 — 「열립니다」 대신 이름으로 맺는다 (11.30 이 지나도 맞는 말) */}
      <span className={styles.srOnly}>1896년, 헐버트가 아리랑을 처음 서양 악보로 옮겼습니다. 2026년, 서촌 한옥의 헐버트 사진전.</span>
      <span className={styles.odoDigits} aria-hidden="true">
        <Reel value={2026} from={1896} plain label={false} />
      </span>
      <span className={styles.odoLabels} aria-hidden="true">
        <span data-odo-label="0">헐버트, 아리랑을 처음 서양 악보로 옮기다</span>
        <span data-odo-label="1">헐버트 사진전 · 서촌 한옥</span>
      </span>
    </span>
  );
}

/** 본문 속 {숫자} 를 숫자 릴로 */
function reels(text: string) {
  return text.split(/\{(\d+)\}/).map((part, i) => (i % 2 ? <Reel key={i} value={Number(part)} /> : part));
}

/** 본문 속 [ … ] 는 한 줄로 묶는다(숫자와 그 이름이 갈라지지 않게) — 그 안의 {숫자} 도 릴로 */
function withReels(text: string) {
  return text.split(/\[([^\]]+)\]/).map((part, i) =>
    i % 2 ? (
      <span key={i} className={styles.keep}>
        {reels(part)}
      </span>
    ) : (
      <Fragment key={i}>{reels(part)}</Fragment>
    ),
  );
}

function SlateBody({ s: { body, bodyM } }: { s: Slate }) {
  if (!bodyM) return <>{withReels(body)}</>;
  return (
    <>
      <span className={styles.bodyD}>{withReels(body)}</span>
      <span className={styles.bodyM}>{withReels(bodyM)}</span>
    </>
  );
}

const PETAL_PLANES = ["near", "mid", "far"] as const;

const RAIL = BUSINESSES.map((b) => ({ id: `ch${b.id}`, n: b.num, label: b.short }));

/** 대기열 순서: 장면 사진(10·20…)과 위성 → 모여드는 인화(100+) → 03 고객 영상 장면(150+) → 04 사람들(200+) */
const GATHER_ORDER = 100;
const WORKS_ORDER = 150;
const PEOPLE_ORDER = 200;

/** briefingDates: 서버가 서울 기준 오늘로 거른 다가오는 매칭설명회 날짜 · photoLive: 사진전 운영 여부 (page.tsx) — 렌더 중에 Date 를 읽지 않는다 */
export default function ScrollStory({ briefingDates, photoLive }: { briefingDates: string[]; photoLive: boolean }) {
  const root = useRef<HTMLElement>(null);
  /* 고정용 자리(pinSpacer)를 처음부터 SSR 로 둔다 — ScrollTrigger 가 섹션을 다른 부모로 옮기지 않아
     리프레시(load · fonts.ready)마다 이야기 안의 CSS 애니메이션이 처음부터 다시 시작되지 않는다 */
  const spacerRef = useRef<HTMLDivElement>(null);
  const api = useRef<StoryApi | null>(null);

  // 1장 첫 장면(문 뒤의 사람들)만 미리 받는다 — 움직임 줄이기에서는 이 무대를 쓰지 않으므로 받지 않는다
  const h1 = HEROES[0];
  preload(h1.src, { as: "image", fetchPriority: "high", imageSrcSet: srcSetOf(h1), imageSizes: HERO_SIZES, media: MOTION_OK });

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    ScrollTrigger.config({ ignoreMobileResize: true });
    const search = new URLSearchParams(window.location.search);
    const classic = search.get("shatter") === "classic";
    const feelA = search.get("feel") === "a";
    // 프로그램 이동(레일·버튼 포커스)은 nav 로 표시한다 — 이동 중에는 속도 반응·충격이 울리지 않는다
    const scrollTo = (y: number, immediate = false, duration = 1.6) => {
      const lenis = getLenis();
      const userData = { nav: true };
      if (lenis) lenis.scrollTo(y, immediate ? { immediate: true, force: true, userData } : { duration, userData });
      else window.scrollTo({ top: y, behavior: immediate ? "auto" : "smooth" });
    };

    // load 뒤: 미뤄 둔 사진의 주소를 장면 순서대로 몇 장씩 붙이고(앞 묶음을 다 받아 디코드한 뒤 다음 묶음),
    // 한가할 때 미리 디코드한다 — 등장 프레임에 디코드가 걸리지 않고, 뒤 장면 사진이 앞 장면과 대역폭을 다투지 않게.
    const idle: (cb: () => void) => number =
      "requestIdleCallback" in window ? (cb) => window.requestIdleCallback(cb, { timeout: 1500 }) : (cb) => window.setTimeout(cb, 120);
    // 화면이 바뀌어(태블릿 회전·창 넓히기) 새로 보이게 된 사진도 붙도록 여러 번 불러도 된다 — 붙인 사진은 data-src 가 지워진다.
    // 대기열은 하나만 돈다(pending). 빨리 훑어 내려가 다음 장이 예측되면 그 장의 묶음을 앞으로 당긴다 (spec §6.3)
    let alive = true;
    let pending: HTMLImageElement[] = [];
    let running = false;
    const BATCH = 4;
    const next = () => {
      if (!alive) return;
      const batch = pending.splice(0, BATCH).filter((img) => img.dataset.src);
      if (!batch.length) {
        running = false;
        return;
      }
      running = true;
      batch.forEach((img) => {
        img.removeAttribute("data-loaded");
        if (img.dataset.srcset) img.srcset = img.dataset.srcset;
        img.src = img.dataset.src!;
        img.removeAttribute("data-src");
      });
      idle(() => {
        Promise.all(batch.map((img) => img.decode().catch(() => {}))).finally(next);
      });
    };
    let queued = false;
    const queue = () => {
      if (!alive || !window.matchMedia(MOTION_OK).matches) return;
      queued = true;
      pending = Array.from(el.querySelectorAll<HTMLImageElement>("[data-stage] img[data-src]"))
        .filter((img) => img.offsetParent !== null)
        .sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));
      if (!running) next();
    };
    const prioritize = (chapter: number) => {
      const range = CHAPTER_ORDERS[chapter];
      if (!queued || !range) return;
      const [lo, hi] = range;
      const inCh = (img: HTMLImageElement) => {
        const n = Number(img.dataset.order);
        return n >= lo && n < hi;
      };
      pending = [...pending.filter(inCh), ...pending.filter((img) => !inCh(img))];
    };
    const mm = gsap.matchMedia();
    mm.add(
      {
        motion: MOTION_OK,
        stacked: STACKED_MEDIA,
        fine: "(pointer: fine)",
      },
      (ctx) => {
        const { motion, stacked, fine } = ctx.conditions as { motion: boolean; stacked: boolean; fine: boolean };
        // 움직임 줄이기: CSS 가 정적 문서를 보여 준다. JS 는 아무것도 하지 않는다.
        if (!motion) return;
        const story = buildStory(el, { stacked, fine, classic, feelA, spacer: spacerRef.current, onPredict: prioritize }, scrollTo);
        api.current = story;
        // 처음 한 번은 load 뒤에 붙인다. 그 뒤 화면 조건이 바뀌면 새로 보이게 된 사진을 바로 붙인다
        if (document.readyState === "complete") queue();
        return () => {
          story.cleanup();
          api.current = null;
        };
      },
    );

    // 글꼴을 다 받으면 글이 든 상자(날짜 줄·버튼)의 크기가 달라질 수 있다 — 잰 값이 실제로 달라졌을 때만, 그 값에 기대는 것만 다시 잰다
    // (무대 크기가 달라졌을 때만 전체 리프레시).
    // 첫 화면 연출(2.4초) 동안에는 미루고, 그 뒤에도 브라우저가 한가할 때만 한다. 첫 스크롤에 맞춰 리프레시하지 않는다
    // (스크롤을 시작하는 순간 레이아웃 전체를 다시 재는 멈춤이 없게)
    let releaseTimer = 0;
    let fontsIdle = 0;
    const settleFonts = () => {
      fontsIdle = 0;
      if (alive) api.current?.settleFonts();
    };
    document.fonts?.ready
      .then(() => {
        if (!alive) return;
        releaseTimer = window.setTimeout(() => {
          fontsIdle = idle(settleFonts);
        }, Math.max(0, 2400 - performance.now()));
      })
      .catch(() => {});

    // 사진은 다 받은 뒤 220ms 동안 떠오른다 (그 전에는 LQIP·종이색 바탕이 보인다). 빈 GIF 자리표시는 세지 않는다
    const markLoaded = (img: HTMLImageElement) => {
      if (img.complete && img.naturalWidth > 1) img.setAttribute("data-loaded", "");
    };
    const onLoad = (e: Event) => {
      const t = e.target;
      if (t instanceof HTMLImageElement && t.hasAttribute("data-img")) markLoaded(t);
    };
    el.addEventListener("load", onLoad, true);
    el.querySelectorAll<HTMLImageElement>("img[data-img]").forEach(markLoaded);

    if (document.readyState !== "complete") window.addEventListener("load", queue, { once: true });

    // 다른 페이지에서 /#business 처럼 해시를 달고 들어오면, 브라우저·라우터는 이야기의 핀 공간이 생기기 전에 그 자리로 스크롤해 엉뚱한 곳에 선다.
    // 이야기 높이가 정해진 뒤(첫 프레임 · ScrollTrigger refresh 마다) 해시 대상으로 다시 맞춘다 — 사용자가 직접 움직이거나 6초가 지나면 멈춘다.
    // 해시는 커밋 뒤(setTimeout 0)에 읽는다: 클라이언트 이동에서는 주소가 이 효과보다 늦게 바뀐다
    let landing = false;
    const stopLanding = () => {
      landing = false;
    };
    const land = () => {
      if (!alive || !landing) return;
      // 깨진 해시(/#%E0%A4 등)는 URIError — 맞추기를 그만두고 조용히 둔다
      let id = "";
      try {
        id = decodeURIComponent(window.location.hash.slice(1));
      } catch {
        landing = false;
        return;
      }
      const target = id ? document.getElementById(id) : null;
      if (!target || el.contains(target)) {
        landing = false;
        return;
      }
      api.current?.hold(400);
      const lenis = getLenis();
      if (lenis) {
        // Lenis 는 문서 높이(스크롤 한계)를 늦게 다시 잰다 — 이전 페이지 높이로 잘리지 않게 먼저 잰다
        lenis.resize();
        lenis.scrollTo(target, { offset: -68, immediate: true, force: true, userData: { nav: true } });
      } else window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY - 68);
    };
    const landStart = window.setTimeout(() => {
      landing = window.location.hash.length > 1;
      land();
    }, 0);
    const landEnd = window.setTimeout(stopLanding, 6000);
    window.addEventListener("wheel", stopLanding, { passive: true });
    window.addEventListener("touchstart", stopLanding, { passive: true });
    window.addEventListener("keydown", stopLanding);
    // 스크롤바 끌기 · 가운데 버튼 스크롤 · 클릭도 「사용자가 직접 움직임」이다
    window.addEventListener("pointerdown", stopLanding, { passive: true });
    ScrollTrigger.addEventListener("refresh", land);

    return () => {
      alive = false;
      window.clearTimeout(landStart);
      window.clearTimeout(landEnd);
      window.removeEventListener("wheel", stopLanding);
      window.removeEventListener("touchstart", stopLanding);
      window.removeEventListener("keydown", stopLanding);
      window.removeEventListener("pointerdown", stopLanding);
      ScrollTrigger.removeEventListener("refresh", land);
      window.clearTimeout(releaseTimer);
      if (fontsIdle) {
        if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(fontsIdle);
        window.clearTimeout(fontsIdle);
      }
      el.removeEventListener("load", onLoad, true);
      window.removeEventListener("load", queue);
      mm.revert();
    };
  }, []);

  /** 건너뛰기: 이야기 전체를 훑으며 지나가지 않고 바로 다음 구역으로, 포커스도 함께 옮긴다 */
  const skipStory = (e: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById("vision");
    if (!target) return;
    e.preventDefault();
    api.current?.hold(400);
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(target, { offset: -68, immediate: true, force: true, userData: { nav: true } });
    else target.scrollIntoView();
    target.focus({ preventScroll: true });
  };

  const noscriptCss = `.${styles.stage}{display:none!important}.${styles.static}{display:block!important}.${styles.story}{height:auto!important;overflow:visible!important}`;

  return (
    <div ref={spacerRef} className={styles.pinSpacer}>
    <section ref={root} className={styles.story} aria-label={STORY_NAME}>
      {/* 홈의 제목 — 움직임·정적 문서·스크립트 없음 어느 경우에도 하나만 있다 */}
      <h1 className={styles.srOnly}>함께봄 — 사람이 모이면, 봄이 됩니다</h1>
      <noscript dangerouslySetInnerHTML={{ __html: `<style>${noscriptCss}</style>` }} />

      <div className={styles.stage} data-stage>
        {/* 화면 끝까지 덮는 층(100lvh): 배경 · 영상 · 벽 · 꽃잎 · 그레인 */}
        <div className={styles.bg} />
        <div className={styles.bgSpring} data-bg-spring aria-hidden="true">
          <div className={styles.dawn} data-dawn />
        </div>

        {/* 03 배경: AI 영상 크리에이터 작업 장면(AI로 만든 영상, 실제 인물 아님) — 무대 후반에 받고, 벽이 깨질 때만 재생한다 */}
        <div className={styles.videoLayer} data-video aria-hidden="true">
          {/* 벽이 깨질 때의 울림·당겨 들어감은 이 감싸개(사방 12px 여유)에만 — 아래로 걷히는 clip-path 밑의 <video> 에는 transform 을 두지 않는다 */}
          <div className={styles.videoFx} data-fx="video">
            <video className={styles.video} muted loop playsInline preload="none" data-video-el>
              <source src="/videos/ch2-creators-720.mp4" type="video/mp4" media={STACKED_MEDIA} />
              <source src="/videos/ch2-creators.mp4" type="video/mp4" />
            </video>
          </div>
          <div className={styles.videoShade} />
        </div>

        {/* ── 03 AI 콘텐츠사업: 벽과 파편 ── */}
        <div className={styles.wall} data-wall aria-hidden="true">
          {/* 파편 바탕(먹색 그라디언트 셋) — 파편마다 같은 정의를 가리킨다 */}
          <svg className={styles.shardDefs} aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id="hb-shard-0" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#2a251e" />
                <stop offset="1" stopColor="#17140f" />
              </linearGradient>
              <linearGradient id="hb-shard-1" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#2d2720" />
                <stop offset="1" stopColor="#1a1712" />
              </linearGradient>
              <linearGradient id="hb-shard-2" x1="0.33" y1="0" x2="0.67" y2="1">
                <stop offset="0" stopColor="#312a22" />
                <stop offset="1" stopColor="#1c1813" />
              </linearGradient>
            </defs>
          </svg>
          {/* 파편은 SVG 다각형 — 부서지는 동안 합성 레이어로 올려도 clip-path 마스크 층이 따로 생기지 않는다.
              가로형은 삼각형 48조각, 세로형(휴대폰)은 같은 격자의 사각형 24조각 (CSS 가 한쪽만 보인다 — 타임라인은 보이는 쪽만 움직인다) */}
          {([
            ["d", SHARDS, styles.shardD],
            ["m", SHARDS_M, styles.shardM],
          ] as const).map(([set, list, cls]) =>
            list.map((s) => (
              <div
                key={`${set}${s.i}`}
                className={cx(styles.shard, cls)}
                style={{ left: `${s.box.left}%`, top: `${s.box.top}%`, width: `${s.box.width}%`, height: `${s.box.height}%`, transformOrigin: s.origin }}
                data-shard={set}
                data-i={s.i}
              >
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
                  <polygon points={s.pts} fill={`url(#hb-shard-${s.tone})`} />
                </svg>
              </div>
            )),
          )}
          <svg className={styles.cracks} viewBox="0 0 100 100" preserveAspectRatio="none" data-cracks>
            {CRACKS.map((d, i) => (
              <path key={i} d={d} data-crack />
            ))}
          </svg>
        </div>
        {/* 벽 글귀는 벽 바깥 형제 — 부서질 때 벽이 울려도 글은 흔들리지 않는다 (글은 어떤 충격의 대상도 아니다) */}
        <div className={styles.wallTextLayer} aria-hidden="true">
          <p className={styles.wallText} data-wall-text>
            <Line>비싸고, 느리고, 어려운</Line>
            <Line>
              <span className={styles.strikeWrap}>
                늘 하던 방식
                <span className={styles.strike} data-strike />
              </span>
            </Line>
          </p>
        </div>
        <p className={styles.srOnly}>비싸고, 느리고, 어려운 늘 하던 방식을 깨뜨립니다.</p>

        {/* ── 04 일자리창출사업: 꽃잎 — 깊이 판 셋(가까움 22px · 중간 16px · 멂 10px). 판은 손맛(바람)만 움직이고,
            꽃잎 하나하나의 궤적은 타임라인, 펄럭임은 CSS 가 맡는다 ── */}
        {PETAL_PLANES.map((plane, tier) => (
          <div key={plane} className={styles.petalPlane} data-fx={`petals-${plane}`} aria-hidden="true">
            {PETALS.filter((p) => p.tier === tier).map((p) => (
              <span
                key={p.i}
                className={cx(styles.petal, p.i >= 10 && styles.petalExtra)}
                style={{ "--s": `${p.size}px`, "--fd": `${p.flutter}s`, "--fdl": `${p.delay}s` } as Vars}
                data-petal
                data-i={p.i}
              >
                <span className={styles.petalInner} data-hue={p.hue} />
              </span>
            ))}
          </div>
        ))}

        {/* 글·사진 층(100svh): 휴대폰 주소창이 접혀도 글은 늘 보이는 영역 안에 있다 */}
        <div className={styles.safe} data-safe>
          {/* 건너뛰기 → 진행 표시 순서로 맨 앞에 둔다 — 키보드는 마무리 버튼보다 먼저 여기에 닿는다 (보이는 자리는 CSS z-index) */}
          <a href="#vision" className={styles.skip} data-skip onClick={skipStory}>
            건너뛰기 <span aria-hidden="true">↓</span>
          </a>
          <nav className={styles.rail} data-rail aria-label="이야기 진행">
            <ol>
              {RAIL.map((r) => (
                <li key={r.id}>
                  <button type="button" data-rail-item={r.id} onClick={() => api.current?.jump(r.id)}>
                    <span className={styles.railNum}>{r.n}</span> {r.label}
                  </button>
                </li>
              ))}
            </ol>
            <span className={styles.railTrack} aria-hidden="true">
              <span className={styles.railFill} data-rail-fill />
            </span>
          </nav>
          <span className={styles.railBar} aria-hidden="true">
            <span data-railbar-fill />
          </span>

          {/* 첫 화면의 사람들: 봄이 내려앉은 뒤 문 뒤의 그 아이들이 인화처럼 옅게 떠오른다 (사람의 기척).
              첫 장면 사진과 같은 파일·같은 후보(srcset·sizes)라 새로 받지 않는다. 첫 스크롤에 문이 오면 걷힌다 */}
          <div className={styles.ghost} data-ghost aria-hidden="true">
            <div className={styles.ghostIn} data-intro-anim>
              <picture>
                <source media={REDUCED} srcSet={BLANK_GIF} />
                <img src={h1.src} srcSet={srcSetOf(h1)} sizes={HERO_SIZES} alt="" width={h1.w} height={h1.h} decoding="async" />
              </picture>
            </div>
          </div>

          {/* ── 01 문화사업 · 02 공모전사업: 하나의 뷰파인더가 사람들을 차례로 담는다 ── */}
          <div className={styles.ch1} data-ch1>
            <div className={cx(styles.layer, styles.layerHero)} data-px="hero">
              <div className={styles.gather} data-gather aria-hidden="true">
                {GATHER.map((g) => {
                  const img = (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      {...deferred(`/renewal/ch1/thumbs/${g.src}.webp`, undefined, GATHER_ORDER + g.rank)}
                      alt=""
                      width={480}
                      height={320}
                      fetchPriority="low"
                      decoding="async"
                    />
                  );
                  return (
                    <figure
                      key={g.src}
                      className={cx(styles.printCard, !g.m && styles.dOnly)}
                      style={{ "--x": g.x, "--y": g.y, "--mx": g.m?.[0] ?? g.x, "--my": g.m?.[1] ?? g.y, zIndex: g.z } as Vars}
                      data-print
                      data-i={g.i}
                    >
                      <span className={styles.printImg}>
                        {g.m ? (
                          img
                        ) : (
                          <picture>
                            <source media={DESKTOP_ONLY_MEDIA} srcSet={BLANK_GIF} />
                            {img}
                          </picture>
                        )}
                      </span>
                      <span className={styles.printNo}>
                        <span className={styles.printNoD}>{g.frame}</span>
                        {g.mframe && <span className={styles.printNoM}>{g.mframe}</span>}
                      </span>
                    </figure>
                  );
                })}
              </div>
              {HEROES.map((h, i) => (
                <HeroShot key={h.id} h={h} index={i} />
              ))}
              <div className={cx(styles.plate, styles.doors)} style={{ "--a": h1.a, "--cap": `${h1.cap}px` } as Vars} data-doors aria-hidden="true">
                {/* 문이 놓일 때의 크기 변화는 안쪽 감싸개(타임라인)가, 무게 스프링(손맛)은 바깥 판이 맡는다 — 같은 속성을 둘이 쓰지 않는다 */}
                <div className={styles.doorFx} data-door-fx>
                  <span className={cx(styles.door, styles.doorL)} data-door="l" />
                  <span className={cx(styles.door, styles.doorR)} data-door="r" />
                  {/* 두 문짝 사이의 틈빛 — 문이 열리기 직전 가늘어졌다가 쏟아진다 */}
                  <span className={styles.seamGlow} data-seam-glow />
                  <span className={styles.seam} data-seam />
                </div>
              </div>
            </div>

            <div className={cx(styles.layer, styles.layerSat)} data-px="sat">
              {SATELLITES.map((s, i) => (
                <SatShot key={s.id} s={s} index={i} />
              ))}
            </div>

            <div className={styles.scrim} data-scrim aria-hidden="true" />
            <div className={styles.spot} data-spot aria-hidden="true" />

            <div className={cx(styles.layer, styles.layerVf)} data-px="vf">
              <div className={styles.vf} data-vf aria-hidden="true">
                {(["tl", "tr", "bl", "br"] as const).map((k) => (
                  <i key={k} className={cx(styles.corner, styles[k])} data-corner={k} />
                ))}
                <i className={styles.cross} data-cross />
              </div>
            </div>

            <div className={cx(styles.layer, styles.layerText)} data-px="text">
              <div className={styles.col}>
                {/* 사업 제목: 01 → 02 가 같은 자리에서 바뀐다. 보이는 제목일 뿐 — 화면낭독기는 아래 장면 목록 앞의 제목(h2)을 읽는다
                    (두 제목이 장면들보다 먼저 나란히 있으면 01 의 장면들이 02 제목 아래에 들린다) */}
                <div className={styles.colHeads} aria-hidden="true">
                  {STAGE_HEADS.map((h) => (
                    <div key={h.id} className={styles.colHead} data-col-head={h.id}>
                      <ChapterHead b={h} heading={false} />
                    </div>
                  ))}
                </div>

                {/* 안내 문장 · 슬레이트 · 맺음말은 제목 바로 아래 같은 자리에 차례로 놓인다 (한 번에 하나만) */}
                <div className={styles.colStack}>
                  <h2 className={styles.srOnly}>{headLabel(STAGE_HEADS[0])}</h2>
                  <p className={styles.lead} data-lead>
                    <Line>한글을 사랑한 미국인, 헐버트.</Line>
                    <Line>그가 남긴 기록 앞에 다시 사람이 모입니다.</Line>
                  </p>

                  {/* 사업마다 장면 목록을 따로 — 01 의 장면(헐버트 사진전 · 아리랑 전시)은 01 제목 아래, 02 의 장면은 02 제목 아래에 들린다 */}
                  {STAGE_HEADS.map((b, bi) => (
                    <Fragment key={b.id}>
                      {bi > 0 && <h2 className={styles.srOnly}>{headLabel(b)}</h2>}
                      <ol className={styles.slates} aria-label={`${b.title} 장면들`}>
                        {SLATES.filter((s) => s.biz === b.id).map((s) => (
                          <li key={s.id} className={styles.slate} data-slate={s.id}>
                            {s.odometer && (
                              <Line className={styles.odoRow}>
                                <Odometer />
                              </Line>
                            )}
                            <Line className={styles.slateKicker}>{s.kicker}</Line>
                            <h3 className={styles.slateTitle}>
                              <Line>{s.title}</Line>
                            </h3>
                            <Line className={styles.slateBody}>
                              <SlateBody s={s} />
                              {/* 함께한 단체는 본문과 한 줄 묶음으로 오른다 — 줄이 늘어도 읽는 시간(spec §5.3)이 줄지 않게 */}
                              {s.credit && <span className={styles.slateCredit}>{s.credit}</span>}
                            </Line>
                          </li>
                        ))}
                      </ol>
                    </Fragment>
                  ))}
                  <div className={styles.slate} data-slate="stmt">
                    <Line className={styles.slateKicker}>사람이 모이는 곳</Line>
                    <p className={styles.statementTitle}>
                      <Line>한 장면 앞에,</Line>
                      <Line>사람이 모입니다.</Line>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 0장: 워드마크 — 첫 페인트부터 CSS 만으로 (spec §3.1, JS 없이 하이드레이션 중에도 60fps).
              층마다 주인이 하나다: [data-fx=wm] 들숨(손맛) › 착지 울림(CSS) › 숨쉬기(CSS) › [data-letter] 벌어짐(타임라인)
              › [data-letter-px] 카메라 통과(타임라인) › 떠오름·내려앉음(CSS) › 글자 */}
          <div className={styles.wordmark} data-fx="wm" aria-hidden="true">
            <div className={styles.wmShake} data-intro-anim>
              <div className={styles.wmDolly} data-intro-anim>
                <span className={styles.letter} data-letter="0">
                  <span className={styles.px} data-letter-px>
                    <span className={styles.nudge} data-intro-anim>
                      <span className={styles.riseMask}>
                        <span className={styles.rise} data-intro-anim>
                          <Glyph d={WORDMARK.ham} />
                        </span>
                      </span>
                      <span className={styles.riseMask}>
                        <span className={cx(styles.rise, styles.rise2)} data-intro-anim>
                          <Glyph d={WORDMARK.kke} />
                        </span>
                      </span>
                    </span>
                  </span>
                </span>
                <span className={styles.letter} data-letter="2">
                  <span className={styles.px} data-letter-px>
                    <span className={styles.slam} data-intro-anim>
                      <Glyph d={WORDMARK.bom} />
                      {/* 봄빛: 「봄」 윤곽선 마스크 안에서 빛띠가 지나가고 봄빛이 차오른다 */}
                      <span className={styles.bomLight} style={{ WebkitMaskImage: BOM_MASK, maskImage: BOM_MASK }}>
                        <span className={styles.bomFill} data-intro-anim />
                        <span className={styles.bomBand} data-intro-anim />
                      </span>
                    </span>
                  </span>
                </span>
                <span className={styles.baseline} data-intro-anim />
              </div>
            </div>
          </div>
          {/* 바깥 p 는 스크롤(GSAP), 안쪽 span 들은 첫 페인트(CSS) — 같은 노드를 두 곳에서 움직이지 않는다 */}
          <p className={styles.intro} data-intro>
            <span className={styles.introWho} data-intro-anim>
              AI 영상을 만들고, 사람이 모이는 자리를 엽니다
            </span>
          </p>
          <div className={styles.introFoot} data-intro-foot>
            <span className={styles.introSub} data-intro-anim>
              {STORY_NAME}
            </span>
            <span className={styles.scrollHint} data-hint aria-hidden="true">
              <span className={styles.hintIn} data-intro-anim>
                <span className={styles.hintLine}>
                  <span className={styles.hintFill} data-hint-fill />
                </span>
                스크롤
              </span>
            </span>
          </div>

          {/* 03 제목 → 03 고객 영상 → 04 제목 → 04 사람들: 화면낭독기가 읽는 순서도 장 순서대로 (쌓는 순서는 CSS z-index) */}
          <div className={styles.chapters}>
            <div className={cx(styles.chapter, styles.onDark)} data-chapter="1">
              <ChapterHead b={BUSINESSES[2]} />
              <p className={styles.chDesc} data-desc>
                노래광고영상부터 기업 홍보 영상까지, AI로 더 빠르고 가볍게 만듭니다.
                <span className={styles.chFact}>
                  누적 제작 영상 <Reel value={400} />편 이상
                </span>
                {/* 뒤 배경 영상 속 사람들은 AI로 만든 장면이다 — 함께봄 직원으로 읽히지 않게 밝혀 둔다 (NEW-6) */}
                <span className={styles.chAiNote}>배경 · AI로 만든 영상 장면</span>
              </p>
            </div>
          </div>

          {/* 03 AI 콘텐츠사업: 함께 만든 고객 영상의 장면 — 벽이 깨진 영상 위에 */}
          <ul className={styles.works} data-works aria-label="함께 만든 영상">
            {WORK_STILLS.map((w, i) => (
              <li key={w.src} className={styles.work} data-work>
                <span className={styles.workMask} data-mask>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    {...deferred(w.src, undefined, WORKS_ORDER + i)}
                    alt={w.alt}
                    width={600}
                    height={338}
                    fetchPriority="low"
                    decoding="async"
                    data-img
                  />
                </span>
                <span className={styles.workLabel}>{w.label}</span>
              </li>
            ))}
          </ul>

          <div className={styles.chapters}>
            <div className={styles.chapter} data-chapter="2">
              <ChapterHead b={BUSINESSES[3]} />
              <p className={styles.chDesc} data-desc>
                취업은 어렵고 창업은 두려운 AI 영상 크리에이터에게, 함께 일하고 함께 창업할 기회를 엽니다.
              </p>
              {/* 지난 날짜는 서버가 이미 걸러 냈다 — 남은 일정이 없으면 준비 중이라고만 쓴다 */}
              <p className={styles.chDates} data-dates>
                <span className={styles.chDatesLabel}>매칭설명회</span>
                {briefingDates.length ? (
                  briefingDates.map((d) => (
                    <span key={d} className={styles.chDate}>
                      {d}
                    </span>
                  ))
                ) : (
                  <span className={styles.chDateNone}>{BRIEFING_NONE}</span>
                )}
              </p>
            </div>
          </div>

          {/* ── 04~마무리: 함께봄이 만든 영상 「프리랜서 모집송」 속 장면 (실제 직원·별님으로 소개하지 않는다 — 이름·팀 라벨 없음) ── */}
          <div className={styles.people} style={{ "--n": PEOPLE.length } as Vars} data-people>
            {PEOPLE.map((p, i) => (
              <figure key={p.src} className={styles.person} data-person>
                <div className={styles.personMask} data-mask>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    {...deferred(p.src800, `${p.src800} 800w, ${p.src} ${p.w}w`, PEOPLE_ORDER + i)}
                    sizes={PEOPLE_SIZES}
                    alt={`${p.alt} — ${PEOPLE_NOTE}`}
                    width={p.w}
                    height={p.h}
                    fetchPriority="low"
                    decoding="async"
                    style={{ objectPosition: p.pos }}
                    data-img
                  />
                </div>
              </figure>
            ))}
            <p className={styles.peopleNote} data-people-note>
              <Line>{PEOPLE_NOTE}</Line>
            </p>
          </div>

          {/* 마무리 */}
          <div className={styles.final} data-final>
            {/* 네 가지 사업의 짧은 이름 — 레일과 같은 말 */}
            <p className={styles.finalEyebrow}>
              {BUSINESSES.map((b, i) => (
                <Fragment key={b.id}>
                  {i > 0 && " "}
                  <span data-eb>
                    {b.short}
                    {i < BUSINESSES.length - 1 && " ·"}
                  </span>
                </Fragment>
              ))}
            </p>
            <p className={styles.finalTitle} data-final-title>
              <Line>사람이 모이면,</Line>
              <Line>
                <span className={styles.swashWrap}>
                  {/* 수미상관: 첫 화면에서 「봄」을 지나간 그 빛띠가 마지막 「봄」 위를 한 번 지나간다 */}
                  <span className={styles.finalBom}>
                    봄
                    <span className={styles.bomSweep} data-bom-sweep aria-hidden="true">
                      봄
                    </span>
                  </span>
                  <span className={styles.swash} data-swash aria-hidden="true" />
                </span>
                이 됩니다.
              </Line>
            </p>
            <div className={styles.finalCtas} data-final-ctas>
              <a href="/join#apply" className={styles.ctaPrimary} data-cta onFocus={() => api.current?.jump("final", true)}>
                <span>매칭설명회 신청</span>
              </a>
              <a href="/contact" className={styles.ctaPrimary} data-cta onFocus={() => api.current?.jump("final", true)}>
                <span>제작 문의</span>
              </a>
            </div>
          </div>
        </div>
        <span className={styles.grain} data-grain aria-hidden="true" />
      </div>

      {/* 움직임 줄이기 · 스크립트 없음: 같은 이야기를 차분한 문서로 */}
      <StoryStatic briefingDates={briefingDates} photoLive={photoLive} />
    </section>
    </div>
  );
}
