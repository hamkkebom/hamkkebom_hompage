/* 홈 스크롤 스토리 데이터.
   모든 값은 모듈 상수다 — 렌더 중에 Math.random / window / Date 를 쓰지 않아 SSR 과 CSR 이 같다.
   사진을 바꿀 때는 이 파일의 배열만 고치면 된다. */

export const BLANK_GIF = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

/** 휴대폰·움직임 줄이기에서는 내려받지 않는 데스크톱 전용 이미지의 <source media> */
export const DESKTOP_ONLY_MEDIA = "(max-width: 767px), (max-aspect-ratio: 4/5), (prefers-reduced-motion: reduce)";

export function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/* ───────────────────────── 0. 워드마크 「함께봄」 ─────────────────────────
   Pretendard 800 (v1.3.9, OFL — 윤곽선 사용 허용) 의 「함」「께」「봄」 윤곽선. 글꼴을 받기 전에도 첫 페인트부터 같은 모양이다
   (글꼴 바뀜 깜빡임 없음). 한 글자 = 가로 864 · 세로 1000 단위 (1em), 글자 기준선은 y = 860. 자간 −0.06em 은 CSS 가 준다.
   동일 글꼴로 1000px 에 그린 글자의 0.5 등치선을 따라 0.45 단위 오차로 줄였다 (1em = 400px 에서 0.2px 이하). */
export const WORDMARK = {
  w: 864,
  h: 1000,
  ham: "M217 53L358 53L358 134L552 134L552 244L22 244L22 134L217 134ZM597 57L736 57L736 272L852 272L852 388L737 388L737 597L597 597ZM264 266L309 266L339 269L361 273L380 278L403 286L419 293L434 301L448 310L458 318L475 335L482 343L491 356L497 368L503 382L507 397L509 411L510 427L509 443L507 457L503 472L498 486L491 499L483 511L475 520L461 534L449 544L435 553L420 561L405 568L383 576L360 582L338 586L313 589L280 589L246 587L226 584L196 577L172 569L156 562L140 553L126 544L114 535L103 524L92 511L83 499L76 485L71 473L67 458L64 442L64 420L65 409L67 397L71 382L76 369L82 358L92 343L102 332L113 321L126 310L141 301L158 292L171 286L188 280L206 275L225 271L244 268ZM275 371L291 371L308 372L322 374L334 377L344 380L352 385L359 390L366 396L371 404L374 410L376 418L377 427L376 436L374 445L370 453L366 460L360 466L352 472L344 476L333 480L312 485L288 487L266 485L255 483L243 480L233 476L229 474L220 468L216 464L212 460L207 452L204 445L202 436L202 418L204 410L207 402L212 396L218 389L224 385L232 381L242 377L250 375L260 373ZM145 634L736 634L736 943L145 943ZM285 743L598 743L598 831L285 831Z",
  kke: "M678 57L810 57L810 952L678 952ZM500 77L630 77L630 915L500 915L500 501L424 501L417 534L409 571L398 615L388 648L376 682L363 715L347 747L331 778L314 807L306 804L208 751L224 722L239 693L250 670L265 635L276 605L285 577L294 543L302 508L309 469L314 435L316 415L321 352L324 271L268 271L268 159L443 159L443 274L439 344L437 387L500 387ZM37 159L241 159L241 262L235 353L231 394L226 434L220 472L213 508L204 548L193 587L183 619L172 649L159 680L145 710L129 740L113 768L107 765L5 712L29 669L40 648L54 618L68 584L80 549L89 519L94 499L104 452L109 421L113 390L118 333L121 276L122 271L37 271Z",
  bom: "M126 77L264 77L264 150L596 150L596 77L736 77L736 419L501 419L501 480L840 480L840 593L24 593L24 480L358 480L358 419L126 419ZM265 255L596 255L596 310L265 310ZM743 643L743 943L117 943L117 643ZM255 751L605 751L605 831L255 831Z",
} as const;

/** 「봄」 윤곽선을 그대로 쓴 정적 마스크 — 첫 화면의 봄빛이 이 글자 모양 안에서만 번진다 (spec §3.1) */
export const BOM_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${WORDMARK.w} ${WORDMARK.h}'><path fill-rule='evenodd' d='${WORDMARK.bom}'/></svg>`,
)}")`;

/* ───────────────────────── 01 문화사업 · 02 공모전사업 (뷰파인더 무대) ───────────────────────── */

export type Material = "print" | "screen";
export type RevealDir = "left" | "right" | "bottom" | "top" | "gate";

export type Hero = {
  id: string;
  src: string;
  src800?: string;
  /** src800 파생본의 실제 폭 (기본 800) */
  w800?: number;
  w: number;
  h: number;
  /** 화면에 놓일 종횡비 */
  a: number;
  /** 화면 최대 폭(px) — 원본 폭 / 1.5 이하로 두어 DPR 2 에서도 흐려지지 않게 */
  cap: number;
  material: Material;
  reveal: RevealDir;
  z: number;
  alt: string;
  caption: string;
  capSide: "left" | "right";
  /** 세로형(휴대폰)에서는 라벨을 숨긴다 — 사진 바로 아래 슬레이트와 겹치는 장면 */
  capHideM?: boolean;
  objectPosition?: string;
};

/* 무대의 장면 순서 — 사업마다 사람이 주인공이다.
   01 문화사업(헐버트 프로젝트 · 서촌 한옥): 1 조선 기록 사진 속 아이들(문이 열리면 보이는 사람들) → 2 장기판을 둘러싼 사람들
      → (매치컷) 3 서촌 한옥의 전시 액자 → 3' 헐버트 (액자는 옆으로 물러나고 사람이 주인공이 된다) → 4 아리랑 전시 포스터
   02 공모전사업(꿈꾸는 아리랑 AI 영상 공모전 · AI꿈 플랫폼): K AI꿈 플랫폼의 꿈꾸는 아리랑 키비주얼
      → 5 꿈꾸는 아리랑 AI 영상 공모전(모여 환호하는 사람들)
   → 모여드는 인화(사람이 모이는 곳) → 03 AI 콘텐츠사업(벽) → 04 일자리창출사업(봄).
   사진을 바꿀 때는 이 배열(과 SATELLITES)의 src 만 바꾸면 된다. */
export const HEROES: Hero[] = [
  {
    // 문이 열리면 가장 먼저 만나는 얼굴: 렌즈 앞에 모여 선 조선의 아이들
    id: "h1",
    src: "/renewal/ch1/archive/joseon-40-children.webp",
    src800: "/renewal/ch1/800/joseon-40-children.webp",
    w: 1152,
    h: 928,
    a: 1.241,
    cap: 760,
    material: "print",
    reveal: "gate",
    z: 2,
    alt: "초가 울타리 앞에 모여 서서 카메라를 바라보는 조선의 아이들",
    caption: "조선 기록 사진 · 렌즈 앞의 아이들",
    capSide: "right",
  },
  {
    id: "h2",
    src: "/renewal/ch1/archive/joseon-19-janggi.webp",
    src800: "/renewal/ch1/800/joseon-19-janggi.webp",
    w: 1200,
    h: 806,
    a: 1.489,
    cap: 800,
    material: "print",
    reveal: "bottom",
    z: 4, // 매치컷 동안 창살 액자(h3) 위에 있어야 한다
    alt: "장기판을 둘러싼 사람들 — 세 사람은 판을 내려다보고, 한 아이는 렌즈를 봅니다",
    caption: "조선 기록 사진 · 장기 한 판",
    capSide: "left",
  },
  {
    // 매치컷의 착지점. 원본이 600px 이라 오래 크게 두지 않는다 — 착지 직후 옆으로 물러나 작은 액자가 된다
    id: "h3",
    src: "/renewal/ch1/archive/hulbert-frame-02-window.webp",
    w: 600,
    h: 518,
    a: 1.158,
    cap: 400, // 원본 600px — 원본/1.5 를 넘기지 않는다
    material: "print",
    reveal: "top",
    z: 3,
    alt: "한옥 창살 앞에 걸린 전시 액자 — 그 안에 장기 사진이 있다",
    caption: "서촌 한옥 전시 액자",
    capSide: "right",
    capHideM: true, // 낮은 휴대폰에서 슬레이트 머리글과 겹친다 — 슬레이트가 「전시 · 서촌 한옥」을 말해 준다
  },
  {
    // 장면 3'의 주인공
    id: "h3p",
    src: "/renewal/ch1/archive/hulbert-portrait.webp",
    src800: "/renewal/ch1/600/hulbert-portrait.webp",
    w800: 600,
    w: 750,
    h: 997,
    a: 0.752,
    cap: 500,
    material: "print",
    reveal: "bottom",
    z: 2, // 물러난 액자(h3)가 초상 모서리 위에 겹친다
    alt: "호머 B. 헐버트의 초상",
    caption: "호머 B. 헐버트 · 한글을 사랑한 미국인",
    capSide: "right",
    capHideM: true, // 휴대폰에서는 오도미터 라벨과 겹친다 — 슬레이트가 헐버트 사진전을 말해 준다
    objectPosition: "50% 0%",
  },
  {
    // 01 문화사업의 마지막 장면 — 아리랑 전시 포스터 (아래 6.7% 장소 표기·QR 만 잘라 낸다)
    id: "h4",
    src: "/renewal/ch1/archive/arirang-exhibition-poster.webp",
    src800: "/renewal/ch1/600/arirang-exhibition-poster.webp",
    w800: 600,
    w: 806,
    h: 1200,
    a: 806 / 1120,
    cap: 520,
    material: "print",
    reveal: "bottom",
    z: 5,
    alt: "아리랑 전시 포스터 — 만년필 끝에서 흘러나온 아리랑 악보",
    caption: "「아리랑, 130년 전 한국의 보물을 찾다」 포스터",
    capSide: "right",
    capHideM: true,
    objectPosition: "50% 0%",
  },
  {
    // 02 공모전사업의 첫 장면 — AI꿈 플랫폼의 꿈꾸는 아리랑 키비주얼 (헐버트의 아리랑을, 이번엔 AI로)
    id: "hk",
    src: "/renewal/ch1/platforms/aikkum-arirang-keyvisual.webp",
    src800: "/renewal/ch1/600/aikkum-arirang-keyvisual.webp",
    w800: 800,
    w: 1200,
    h: 600,
    a: 2,
    cap: 800,
    material: "print",
    reveal: "right",
    z: 5,
    alt: "보름달과 소나무를 그린 꿈꾸는 아리랑 키비주얼",
    caption: "꿈꾸는 아리랑 키비주얼 · AI꿈 플랫폼",
    capSide: "right",
  },
  {
    id: "h5",
    src: "/renewal/ch1/platforms/arirang-entry-maskdance-crowd.webp",
    src800: "/renewal/ch1/800/arirang-entry-maskdance-crowd.webp",
    w: 1200,
    h: 666,
    a: 1.802,
    cap: 800,
    material: "screen",
    reveal: "bottom",
    z: 6,
    alt: "탈춤 주위에 모여 환호하는 사람들 (AI 영상 속 장면)",
    caption: "꿈꾸는 아리랑 AI 영상 공모전 출품작 · 영상 속 장면",
    capSide: "right",
  },
];

export type Satellite = {
  id: string;
  hero: string;
  src: string;
  /** 600w 파생본 (scripts/make-ch1-thumbs.mjs) */
  src600?: string;
  /** src600 파생본의 실제 폭 (기본 600) */
  w600?: number;
  w: number;
  h: number;
  a: number;
  /** 히어로 사각형 기준 중심 위치(비율)·폭(비율)·기울기 */
  sx: number;
  sy: number;
  sw: number;
  r: number;
  /** 세로형 화면(휴대폰)용 위치. 없으면 휴대폰에서 숨기고 내려받지도 않는다 */
  m?: { sx: number; sy: number; sw: number };
  /** 휴대폰에서도 한 줄 라벨(제목만)을 보인다 */
  capM?: boolean;
  /** 히어로 위쪽에 걸친 위성: 라벨을 사진 위에 단다 (아래에 달면 히어로 사진을 덮는다) */
  capTop?: boolean;
  material: Material;
  /** 어두운 화면을 밝은 지면에 앉히는 종이 매트 */
  mat?: boolean;
  reveal: RevealDir;
  alt: string;
  caption: string;
  sub?: string;
  objectPosition?: string;
};

export const SATELLITES: Satellite[] = [
  {
    // 장면 3': 헐버트 초상 왼쪽 — 모여 선 사람들을 담은 또 하나의 전시 액자 (데스크톱만)
    id: "s3a",
    hero: "h3p",
    src: "/renewal/ch1/archive/hulbert-frame-09-crowd.webp",
    w: 524,
    h: 600,
    a: 0.873,
    sx: -0.32,
    sy: 0.42,
    sw: 0.5,
    r: 1.5,
    material: "print",
    reveal: "top",
    alt: "모여 선 사람들의 사진을 담은 전시 액자",
    caption: "서촌 한옥 전시 액자",
  },
  {
    id: "s5a",
    hero: "h5",
    src: "/renewal/ch1/platforms/arirang-award-kkumgyeol.webp",
    src600: "/renewal/ch1/600/arirang-award-kkumgyeol.webp",
    w: 1200,
    h: 670,
    a: 1.791,
    // 히어로 오른쪽 위 모서리에 걸친다 — 헤더(68px) 아래, 레일 안쪽에 머문다 (CSS 가 화면 끝을 붙잡는다)
    sx: 0.84,
    sy: 0.1,
    sw: 0.36,
    r: -1.5,
    // 휴대폰: 히어로 위 끝에만 걸친다 — 장 제목까지 올라가지 않게
    m: { sx: 0.72, sy: 0.02, sw: 0.4 },
    material: "screen",
    reveal: "right",
    alt: "보름달 아래 손을 잡은 두 인물 (AI 영상 속 장면)",
    // 라벨 없음: 같은 공모전 출품작이라 히어로 라벨 하나가 세 장을 함께 설명한다 (같은 라벨이 두 번 보이지 않게)
    caption: "",
  },
  {
    id: "s5b",
    hero: "h5",
    src: "/renewal/ch1/platforms/arirang-entry-azalea-children.webp",
    src600: "/renewal/ch1/600/arirang-entry-azalea-children.webp",
    w: 1200,
    h: 676,
    a: 1.775,
    sx: 0.28,
    sy: 1.06,
    sw: 0.34,
    r: 1,
    material: "screen",
    reveal: "bottom",
    alt: "진달래 언덕을 함께 걷는 두 아이 — 꿈꾸는 아리랑 AI 영상 공모전 출품작 (AI 영상 속 장면)",
    caption: "",
  },
];

export const heroById = (id: string) => HEROES.find((h) => h.id === id)!;

/* 사업 이름(큰 제목)과 대표 프로젝트(부제 한 줄). 레일·마무리는 짧은 이름을 쓴다 — 이야기 전체는 「함께봄의 네 가지 사업」 */
export type Business = { id: string; num: string; title: string; sub: string; short: string };
export const BUSINESSES: Business[] = [
  { id: "1", num: "01", title: "문화사업", sub: "헐버트 프로젝트 · 서촌 한옥", short: "문화" },
  { id: "2", num: "02", title: "공모전사업", sub: "꿈꾸는 아리랑 AI 영상 공모전 · AI꿈 플랫폼", short: "공모전" },
  { id: "3", num: "03", title: "AI 콘텐츠사업", sub: "AI 영상 제작 · AI 교육", short: "AI 콘텐츠" },
  { id: "4", num: "04", title: "일자리창출사업", sub: "AI 영상 크리에이터 · 별님 매칭설명회", short: "일자리창출" },
];
export const STORY_NAME = "함께봄의 네 가지 사업";

/** 세 자리마다 쉼표 — toLocaleString 은 서버(Node ICU)와 브라우저가 다를 수 있어, 하이드레이션되는 렌더에서는 이것만 쓴다 */
export const commas = (n: number | string) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/* 무대 왼쪽 단의 사업 제목 — 02 의 첫 장면(키비주얼)에서 01 → 02 로 바뀐다 */
export const STAGE_HEADS = BUSINESSES.slice(0, 2);

/** 헐버트 전시(사진전·유물전·아리랑 전시) 슬레이트에 작게 다는 함께한 단체 */
export const HULBERT_CREDIT = "(사)헐버트박사기념사업회와 함께";

/* 장면 설명(슬레이트). 한 화면에 본문은 하나만. 숫자·이름은 검증된 사실만 쓴다. */
export type Slate = {
  id: string;
  /** 어느 사업의 장면인지 (BUSINESSES id) — 화면낭독기에서 사업 제목 아래에 묶인다 */
  biz: "1" | "2";
  kicker: string;
  title: string;
  body: string;
  /** 세로형(휴대폰)용 짧은 본문 */
  bodyM?: string;
  odometer?: boolean;
  /** 본문 아래 작은 한 줄 — 함께한 단체 */
  credit?: string;
};
/* 본문의 {숫자} 는 숫자 릴(ScrollStory Reel)로 그린다. [ … ] 는 줄바꿈 없이 한 덩어리로 놓인다 — 슬레이트가 보이기 시작하면 짧게 굴러 실제 값에 멈춘다.
   서버 렌더·움직임 줄이기·스크립트 없음에서는 처음부터 최종값이다 */

export const SLATES: Slate[] = [
  {
    id: "1",
    biz: "1",
    kicker: "기록 · 조선 기록 사진",
    title: "렌즈 앞에 모인 사람들",
    body: "오래된 사진 한 장에도 사람이 모여 있습니다. 헐버트 프로젝트는 그 얼굴들을 다시 봅니다.",
    bodyM: "오래된 사진 한 장에도 사람이 모여 있습니다.",
  },
  {
    id: "2",
    biz: "1",
    kicker: "기록 · 조선 기록 사진",
    title: "장기판 하나를 둘러싼 사람들",
    body: "세 사람은 판을 내려다보고, 한 아이는 렌즈를 봅니다. 오래전에도 사람들은 한 장면 앞에 모였습니다.",
    bodyM: "오래전에도 한 장면 앞에 사람이 모였습니다.",
  },
  {
    id: "3",
    biz: "1",
    kicker: "전시 · 서촌 한옥",
    title: "오래된 사진, 다시 액자 속으로",
    // 날짜 범위는 한 덩어리로 묶는다: 줄바꿈 없는 공백( ) + 대시 뒤 단어 잇기(⁠) —
    // 대시(–) 뒤는 줄바꿈 기회라   만으로는 「2026.08.24 –」 / 「11.30」으로 갈라진다 (유니코드 LB12a)
    body: "헐버트 사진전 「고종의 밀사, 조선을 담다」 2026.08.24\u00a0–\u2060\u00a011.30 · 헐버트 유물전",
    odometer: true,
    credit: HULBERT_CREDIT,
  },
  {
    id: "4",
    biz: "1",
    kicker: "지난 전시 · 2026.03.19\u00a0–\u2060\u00a004.19",
    title: "「아리랑, 130년 전 한국의 보물을 찾다」",
    body: "헐버트가 처음 서양 악보로 옮긴 아리랑을, AI 영상·음악으로 다시 불렀습니다. 언론보도 {13}건.",
    bodyM: "AI 영상·음악으로 다시 부른 아리랑 · 언론보도 {13}건",
    credit: HULBERT_CREDIT,
  },
  {
    // 02 공모전사업의 첫 장면 — 01 의 아리랑에서 넘어오는 한 줄
    id: "kv",
    biz: "2",
    kicker: "1896년의 아리랑에서",
    title: "헐버트의 아리랑을, 이번엔 AI로",
    body: "AI로 만든 아리랑 영상을 모으는 공모전을 열었습니다.",
  },
  {
    id: "5",
    biz: "2",
    kicker: "공모전 · 출품작",
    title: "462편의 아리랑이 모이다",
    // 두 숫자는 따로 — 2,384명은 공모전 참가자가 아니라 AI꿈 플랫폼 참여자다.
    // [ … ] 는 한 줄로 묶인다: 좁은 폭에서도 「참여자」와 「2,384명」이 갈라지지 않고 「·」 뒤에서 줄이 바뀐다 (NEW-4)
    body: "[공모전 출품 {462}편] · [AI꿈 플랫폼 참여자 {2384}명]",
  },
];

/* 무대 끝: 모여드는 인화 사진들 (12장) — 두 사업에서 본 사람들과 함께봄이 만든 영상 속 사람들이 한 장에 모인다.
   AI로 만든 팀 사진은 쓰지 않는다. 글자가 큰 표지(고객 로고·제목)는 시선을 뺏으므로 글자 없는 사람 스틸만 쓴다.
   x,y = 묶음 안 중심 위치(%), m = 휴대폰 위치(없으면 숨김), z = 겹칠 때 위로 올릴 카드. 회전·흩어짐은 시드 난수. */
const GATHER_BASE: { src: string; x: number; y: number; m?: [number, number]; z?: number }[] = [
  { src: "joseon-40-children", x: 13, y: 20, m: [17, 18] },
  { src: "joseon-19-janggi", x: 38, y: 17, m: [50, 17] },
  { src: "arirang-entry-maskdance-crowd", x: 63, y: 21 },
  { src: "still-freelancer-gather", x: 87, y: 18, m: [83, 19] },
  { src: "works-juan-kimchi", x: 11, y: 51, m: [17, 50] },
  { src: "hulbert-portrait", x: 36, y: 49, m: [50, 51] },
  { src: "hulbert-frame-09-crowd", x: 64, y: 50, z: 2 },
  { src: "still-kkumkkum-friends", x: 88, y: 49, m: [83, 50] },
  { src: "still-ai-content-ship", x: 14, y: 81, m: [17, 82] },
  { src: "works-daon-patent", x: 39, y: 81, m: [50, 83] },
  { src: "still-kkumkkum-family", x: 63, y: 80 },
  { src: "arirang-entry-azalea-children", x: 84, y: 78, m: [83, 81] },
];

export const GATHER = (() => {
  const rand = seeded(53);
  const cx = 50,
    cy = 50;
  const items = GATHER_BASE.map((g, i) => {
    const x = g.x + (rand() - 0.5) * 5;
    const y = g.y + (rand() - 0.5) * 7;
    const r = (rand() - 0.5) * 10; // 최종 기울기 ±5°
    const r0 = (rand() - 0.5) * 28; // 들어올 때 기울기
    const dist = Math.hypot((x - cx) * 1.75, y - cy);
    return { ...g, i, x, y, r, r0, dist, frame: String(i + 1).padStart(2, "0") + "A" };
  });
  // 휴대폰에서는 보이는 카드만 차례로 번호를 매긴다 (숨은 카드 때문에 번호가 건너뛰지 않게)
  let mi = 0;
  const mframe = items.map((it) => (it.m ? String(++mi).padStart(2, "0") + "A" : ""));
  // 안쪽 고리부터 차례로 도착한다
  const order = [...items].sort((a, b) => a.dist - b.dist).map((it) => it.i);
  return items.map((it) => ({ ...it, mframe: mframe[it.i], rank: order.indexOf(it.i) }));
})();

/* 03 AI 콘텐츠사업: 벽이 깨진 뒤 영상 위에 놓이는 실제 고객 영상의 장면 (600w) */
export const WORK_STILLS = [
  { src: "/renewal/ch1/600/works-juan-kimchi.webp", label: "주안이네 김치", alt: "주안이네 김치 영상의 한 장면" },
  { src: "/renewal/ch1/600/works-daon-patent.webp", label: "다온 국제특허", alt: "다온 국제특허 영상의 표지 장면" },
  { src: "/renewal/ch1/600/works-ace-insa.webp", label: "에이스인력", alt: "안전모를 쓰고 마주 보며 웃는 두 사람 — 에이스인력 영상의 표지 장면" },
  { src: "/renewal/ch1/600/still-kkumkkum-family.webp", label: "꿈꿈송", alt: "한 상에 둘러앉아 웃으며 식사하는 네 식구 — 꿈꿈송 영상 속 장면" },
];


/* ───────────────────────── 03 AI 콘텐츠사업: 벽 ───────────────────────── */

type Pt = [number, number];

function buildShards(cols: number, rows: number) {
  // 승인된 벽과 같은 모양이 나오도록 시드·난수 순서를 바꾸지 않는다
  const rand = seeded(20260128);
  const pts: Pt[][] = [];
  for (let r = 0; r <= rows; r++) {
    const row: Pt[] = [];
    for (let c = 0; c <= cols; c++) {
      const edgeX = c === 0 || c === cols;
      const edgeY = r === 0 || r === rows;
      const jx = edgeX ? 0 : (rand() - 0.5) * (70 / cols);
      const jy = edgeY ? 0 : (rand() - 0.5) * (70 / rows);
      row.push([(c / cols) * 100 + jx, (r / rows) * 100 + jy]);
    }
    pts.push(row);
  }
  const tris: Pt[][] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = pts[r][c],
        b = pts[r][c + 1],
        d = pts[r + 1][c],
        e = pts[r + 1][c + 1];
      const t = rand() > 0.5 ? [[a, b, e], [a, e, d]] : [[a, b, d], [b, e, d]];
      tris.push(...(t as Pt[][]));
    }
  }
  return tris;
}

const TRIS = buildShards(6, 4);
const f2 = (n: number) => Math.round(n * 100) / 100;

type ShardFx = { c: number[]; e: { rx: number; ry: number; toward: boolean; ts: number } };

/** 다각형 하나를 파편 하나로 — 상자(%) · 상자 기준 0–100 꼭짓점 · 중심 · 기준점 */
function shardOf(poly: Pt[], i: number, fx: ShardFx) {
  const n = poly.length;
  const cx = poly.reduce((a, p) => a + p[0], 0) / n;
  const cy = poly.reduce((a, p) => a + p[1], 0) / n;
  // 이음매가 보이지 않게 중심에서 2% 키운다
  const grown = poly.map(([x, y]) => [cx + (x - cx) * 1.02, cy + (y - cy) * 1.02] as Pt);
  const xs = grown.map((p) => p[0]);
  const ys = grown.map((p) => p[1]);
  const minX = Math.min(...xs),
    maxX = Math.max(...xs),
    minY = Math.min(...ys),
    maxY = Math.max(...ys);
  const w = maxX - minX,
    h = maxY - minY;
  /* 같은 다각형을 상자 기준 0–100 좌표로 — 파편은 SVG 다각형으로 그린다(clip-path 를 쓰면 부서지는 동안 합성 레이어마다 마스크 층이 따로 생긴다) */
  const pts = grown.map(([x, y]) => `${f2(((x - minX) / w) * 100)},${f2(((y - minY) / h) * 100)}`).join(" ");
  /* 바탕 색 세 가지 (예전 :nth-child(3n) · (5n) 와 같은 순서) */
  const tone = (i + 1) % 5 === 0 ? 2 : (i + 1) % 3 === 0 ? 1 : 0;
  return {
    i,
    box: { left: f2(minX), top: f2(minY), width: f2(w), height: f2(h) },
    pts,
    tone,
    cx,
    cy,
    origin: `${f2(((cx - minX) / w) * 100)}% ${f2(((cy - minY) / h) * 100)}%`,
    c: fx.c,
    e: fx.e,
  };
}

/** 셔터가 닫히는 지점(1장 무대 중심)에서 먼 순서 — 데스크톱/세로형 각각 */
function ranked<S extends { i: number; cx: number; cy: number }>(list: S[]) {
  const rankFrom = (ox: number, oy: number) => {
    const order = [...list].sort((a, b) => Math.hypot((a.cx - ox) * 1.6, a.cy - oy) - Math.hypot((b.cx - ox) * 1.6, b.cy - oy)).map((s) => s.i);
    return list.map((s) => order.indexOf(s.i));
  };
  const rankD = rankFrom(62, 56);
  const rankM = rankFrom(50, 44);
  return list.map((s) => ({ ...s, rankD: rankD[s.i], rankM: rankM[s.i], dist: Math.hypot((s.cx - 50) * 1.6, s.cy - 50) }));
}

export const SHARDS = (() => {
  // 승인된 「클래식」 부서짐과 같은 난수열 (시드 7, 파편당 6개)
  const classic = seeded(7);
  const extra = seeded(11);
  const list = TRIS.map((t, i) => {
    const c = Array.from({ length: 6 }, () => classic());
    const e = { rx: (extra() - 0.5) * 140, ry: (extra() - 0.5) * 140, toward: extra() < 0.25, ts: 1.3 + extra() * 0.4 };
    return shardOf(t, i, { c, e });
  });
  return ranked(list);
})();

/** 세로형(휴대폰) 벽: 같은 격자 칸의 두 삼각형을 한 조각(사각형)으로 — 파편 수가 절반(24)이라 부서지는 동안 칠하기·합성이 절반이다 (NEW-perf-2).
    모양·이음매·자리(같은 격자)는 그대로, 날아가는 성질(c · e)은 그 칸의 첫 삼각형 것을 쓴다 */
export const SHARDS_M = (() => {
  const list = Array.from({ length: TRIS.length / 2 }, (_, k) => {
    const pts: Pt[] = [];
    for (const p of [...TRIS[2 * k], ...TRIS[2 * k + 1]]) if (!pts.some((q) => q[0] === p[0] && q[1] === p[1])) pts.push(p);
    const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
    const cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    pts.sort((p, q) => Math.atan2(p[1] - cy, p[0] - cx) - Math.atan2(q[1] - cy, q[0] - cx));
    return shardOf(pts, k, SHARDS[2 * k]);
  });
  return ranked(list);
})();

/** 파편 경계에서 뽑은 금(크랙) — 중심에서 가까운 순으로 6묶음 */
export const CRACKS = (() => {
  const seen = new Set<string>();
  const edges: { d: string; dist: number }[] = [];
  const onBorder = (p: Pt) => p[0] <= 0.01 || p[0] >= 99.99 || p[1] <= 0.01 || p[1] >= 99.99;
  for (const t of TRIS) {
    for (let k = 0; k < 3; k++) {
      const p = t[k],
        q = t[(k + 1) % 3];
      if (onBorder(p) && onBorder(q) && (p[0] === q[0] || p[1] === q[1])) continue;
      const key = [p, q]
        .map((v) => `${f2(v[0])},${f2(v[1])}`)
        .sort()
        .join("|");
      if (seen.has(key)) continue;
      seen.add(key);
      const mx = (p[0] + q[0]) / 2,
        my = (p[1] + q[1]) / 2;
      edges.push({ d: `M${f2(p[0])} ${f2(p[1])}L${f2(q[0])} ${f2(q[1])}`, dist: Math.hypot((mx - 50) * 1.6, my - 50) });
    }
  }
  edges.sort((a, b) => a.dist - b.dist);
  const groups = 6;
  const per = Math.ceil(edges.length / groups);
  return Array.from({ length: groups }, (_, g) =>
    edges
      .slice(g * per, (g + 1) * per)
      .map((e) => e.d)
      .join(""),
  );
})();

/* ───────────────────────── 04 일자리창출사업: 봄 ───────────────────────── */

/* 04 일자리창출사업의 사람들 — 함께봄이 만든 영상 「프리랜서 모집송」 속 장면이다.
   실제 함께봄 직원·별님 사진으로 소개하지 않는다: 사람마다 이름·팀 라벨을 달지 않고, 띠 아래에 영상 속 장면임을 한 번 밝힌다.
   pos = 좁게 잘릴 때(작은 휴대폰 4:5) 사람들이 남도록 맞출 초점 */
export const PEOPLE = [
  {
    src: "/renewal/ch4/freelancer-gather.webp",
    src800: "/renewal/ch4/freelancer-gather-800.webp",
    w: 1200,
    h: 448,
    pos: "50% 60%",
    alt: "경복궁 앞에 모여 두 팔을 활짝 든 사람들",
  },
  {
    src: "/renewal/ch4/freelancer-crowd.webp",
    src800: "/renewal/ch4/freelancer-crowd-800.webp",
    w: 1200,
    h: 440,
    pos: "50% 40%",
    alt: "한자리에 모여 박수 치며 웃는 사람들",
  },
  {
    src: "/renewal/ch4/freelancer-singer.webp",
    src800: "/renewal/ch4/freelancer-singer-800.webp",
    w: 1200,
    h: 454,
    pos: "56% 30%",
    alt: "경복궁 앞에서 마이크를 내밀며 웃는 사람",
  },
];
export const PEOPLE_NOTE = "함께봄이 만든 영상 「프리랜서 모집송」 속 장면";

/** 아래에서 솟는 거리(vh) — 서로 다른 속도로 올라와 함께 도착한다 */
export const PEOPLE_RISE = [60, 72, 66, 78];

export const PETALS = (() => {
  const rand = seeded(31);
  const tiers = [
    { size: 22, travel: 1.3, opacity: 0.95 },
    { size: 16, travel: 1.0, opacity: 0.85 },
    { size: 10, travel: 0.7, opacity: 0.6 },
  ];
  return Array.from({ length: 22 }, (_, i) => {
    const tier = tiers[i % 3];
    return {
      i,
      tier: i % 3,
      size: tier.size,
      travel: tier.travel,
      opacity: tier.opacity,
      x0: (rand() - 0.5) * 92,
      drift: (rand() - 0.5) * 22,
      rot0: rand() * 180,
      spin: 160 + rand() * 200,
      at: rand() * 1.3,
      flutter: f2(2.4 + rand() * 1.8),
      delay: f2(-rand() * 3),
      hue: i % 4,
    };
  });
})();
