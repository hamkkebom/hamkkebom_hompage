import Link from "next/link";
import { MEDIA_POSTS } from "@/data/media-posts";
import { BRIEFING_NONE } from "./schedule";
import { BUSINESSES, HULBERT_CREDIT, PEOPLE, PEOPLE_NOTE, STORY_NAME, heroById } from "./storyData";
import styles from "./site.module.css";

/* 서비스 = 고객이 주문할 수 있는 것. 모두 03 AI 콘텐츠사업의 서비스다 — 사업 번호(01–04)와 겹치지 않게 번호를 달지 않는다 */
const SERVICES = [
  {
    title: "AI 영상 제작",
    desc: "광고영상, 노래광고영상, 숏폼, 뮤직비디오까지. 기획부터 납품까지 AI로 빠르게 만듭니다.",
    tags: ["노래광고영상", "브랜드 필름", "숏폼", "AI 뮤직비디오"],
    href: "/services/video",
  },
  {
    title: "AI 홈페이지 제작",
    desc: "랜딩페이지부터 홈페이지, 쇼핑몰, 플랫폼까지. 기획·디자인·개발을 AI로 한 번에.",
    tags: ["랜딩페이지", "기업 홈페이지", "이커머스", "플랫폼"],
    href: "/services/planning",
  },
  {
    title: "AI 마케팅",
    desc: "콘텐츠 생성부터 광고 운영, 플레이스·SNS 관리까지. 만든 것이 팔리도록 알립니다.",
    tags: ["콘텐츠 생성", "퍼포먼스 광고", "플레이스", "SNS"],
    href: "/services/marketing",
  },
  {
    title: "AI 교육",
    desc: "AI로 개발하는 법, AI로 영상을 만드는 법을 실습으로 배웁니다. 기업 맞춤 교육도 함께 설계합니다.",
    tags: ["AI 개발", "AI 영상제작", "기업 교육", "AI 툴 실습"],
    href: "/services/education",
  },
];

const WORKS = [
  { id: "P1kKoW6Afp0", title: "주안이네 김치 홍보송", kind: "노래광고영상" },
  { id: "tHzauNGtsqw", title: "다온 국제특허 홍보송", kind: "노래광고영상" },
  // 아셀케어 홍보송(vfrMwQR4ym0)은 썸네일·oEmbed 가 404/403 — 비공개로 보여 고객 확인 전까지 추억송으로 대신한다
  { id: "mcKKPA3UlSY", title: "추억송", kind: "추억송" },
  { id: "0HzCpVP8vvw", title: "에이스인력 홍보송", kind: "노래광고영상" },
  { id: "h_XBaIOGqN0", title: "구인공고송", kind: "구인공고영상" },
  { id: "It4FXs2A6cc", title: "꿈꾸는 아리랑 공모전 참가작", kind: "AI 뮤직비디오" },
];

/* ── 함께봄의 네 가지 사업 (#business) ──
   이야기(ScrollStory)를 건너뛴 사람을 위한 한눈 요약. 이름·순서·부제는 이야기와 같은 BUSINESSES 를 쓰고, 문장은 이야기와 겹치지 않게 짧게 쓴다.
   프로젝트(이름·기간이 있는 항목)와 숫자는 검증된 사실만. 날짜로 바뀌는 상태(사진전 운영 중 · 설명회 날짜)는 서버가 정해 props 로 준다. */
type BizItem = {
  name: string;
  /** 한 덩어리씩 줄바꿈 없이 · 로 잇는다 (날짜 범위가 「2026.08.24 –」 / 「11.30」으로 갈라지지 않게) */
  meta?: string[];
  /** photo: 사진전 — 서버가 정한 운영 여부로 「운영 중」/(11.30 이후)「2026 전시」 · past: 늘 「지난 전시」 */
  status?: "photo" | "past";
  /** 매칭설명회 — 남은 날짜를 칩으로 */
  dates?: boolean;
};
type BizLink = { label: string; href: string; external?: boolean };
type BizCard = {
  slug: string;
  /** srcSet: 작은 파생본이 있으면 함께 — 카드 폭(데스크톱 절반 · 휴대폰 전체)에 맞는 것을 고른다 */
  image: { src: string; w: number; h: number; pos?: string; alt: string; srcSet?: string };
  caption: string;
  desc: string;
  items: BizItem[];
  credit?: string;
  links: BizLink[];
};

/** 카드 사진의 표시 폭: 두 칸(≥768px)이면 화면의 절반 남짓, 한 칸이면 화면 전체 */
const BIZ_SIZES = "(max-width: 767px) 100vw, 50vw";
/* 이야기 첫 장면의 조선 기록 사진(1152px 원본 + 800px 파생본) — 600px 액자 사진을 넓은 카드에 키우면 흐려진다 */
const H1 = heroById("h1");
const JOBS_PHOTO = PEOPLE[0];

const BUSINESS_CARDS: BizCard[] = [
  {
    slug: "culture",
    image: {
      src: H1.src,
      srcSet: `${H1.src800} 800w, ${H1.src} ${H1.w}w`,
      w: H1.w,
      h: H1.h,
      pos: "50% 40%",
      alt: H1.alt,
    },
    caption: H1.caption,
    desc: "한글을 사랑한 미국인 호머 헐버트가 남긴 기록을, 서촌 한옥의 전시로 사람들과 나눕니다.",
    items: [
      { name: "헐버트 사진전 「고종의 밀사, 조선을 담다」", meta: ["2026.08.24 – 11.30", "서촌 한옥"], status: "photo" },
      { name: "헐버트 유물전", meta: ["서촌 한옥"] },
      { name: "아리랑 전시 「아리랑, 130년 전 한국의 보물을 찾다」", meta: ["2026.03.19 – 04.19", "언론보도 13건"], status: "past" },
    ],
    credit: HULBERT_CREDIT,
    links: [{ label: "언론보도 보기", href: "/media" }],
  },
  {
    slug: "contest",
    image: {
      src: "/renewal/ch1/600/aikkum-arirang-keyvisual.webp",
      w: 800,
      h: 400,
      alt: "보름달과 소나무를 그린 꿈꾸는 아리랑 키비주얼",
    },
    caption: "꿈꾸는 아리랑 키비주얼 · AI꿈 플랫폼",
    // 공모전은 한 번 열렸다 — 지난 일은 과거형, 지금도 이어지는 AI꿈 플랫폼만 현재형 (매년·정기로 읽히지 않게)
    desc: "누구나 AI로 만든 영상으로 참여한 꿈꾸는 아리랑 공모전을 열었고, AI꿈 플랫폼에서 작품과 사람을 모읍니다.",
    items: [
      { name: "꿈꾸는 아리랑 AI 영상 공모전", meta: ["출품 462편"] },
      // 2,384명은 공모전 참가자가 아니라 AI꿈 플랫폼 참여자다 — 두 숫자를 따로 쓴다
      { name: "AI꿈 플랫폼", meta: ["참여자 2,384명"] },
    ],
    links: [
      { label: "AI꿈 바로가기", href: "https://www.aikkumhub.com", external: true },
      // 포트폴리오에도 있는 공모전 참가작 (AI 뮤직비디오)
      { label: "참가작 보기", href: "https://www.youtube.com/watch?v=It4FXs2A6cc", external: true },
    ],
  },
  {
    slug: "content",
    image: {
      src: "/renewal/ch1/800/still-kkumkkum-family.webp",
      w: 800,
      h: 451,
      alt: "한 상에 둘러앉아 웃으며 식사하는 네 식구 — 꿈꿈송 영상 속 장면",
    },
    caption: "AI 영상 「꿈꿈송」 속 장면",
    desc: "기업과 브랜드의 영상·홈페이지·마케팅을 AI로 만들고, AI로 개발하고 영상 만드는 법을 가르칩니다.",
    items: [
      { name: "AI 영상 제작", meta: ["노래광고영상", "브랜드 필름", "숏폼"] },
      { name: "AI 교육", meta: ["AI 개발", "AI 영상제작", "기업 맞춤 교육"] },
      { name: "AI 홈페이지 제작 · AI 마케팅" },
    ],
    links: [
      { label: "서비스 보기", href: "/#services" },
      { label: "제작 문의", href: "/contact" },
    ],
  },
  {
    slug: "jobs",
    // 함께봄이 만든 영상 속 장면 — 실제 직원·별님 사진으로 소개하지 않는다 (캡션으로 밝힌다)
    image: {
      src: JOBS_PHOTO.src,
      srcSet: `${JOBS_PHOTO.src800} 800w, ${JOBS_PHOTO.src} ${JOBS_PHOTO.w}w`,
      w: JOBS_PHOTO.w,
      h: JOBS_PHOTO.h,
      pos: JOBS_PHOTO.pos,
      alt: JOBS_PHOTO.alt,
    },
    caption: PEOPLE_NOTE,
    // 고용·소득을 약속하지 않는다: 별님은 프로젝트 단위 프리랜서(위탁 제작)로 함께 일한다
    desc: "AI 영상 크리에이터 별님과 프로젝트 단위로 함께 일하고, 함께 창업할 기회를 만듭니다.",
    items: [
      { name: "별님 매칭설명회", dates: true, meta: ["시간·장소는 신청 후 개별 안내"] },
      { name: "함께하는 별님 프리랜서", meta: ["23명"] },
    ],
    links: [
      { label: "크리에이터 모집 보기", href: "/join" },
      { label: "별들에게 물어봐", href: "https://hamkkebom-star.vercel.app", external: true },
    ],
  },
];

/* 사업 순서대로: 01 문화 → 02 공모전 → 03 AI 콘텐츠 */
const NUMBERS = [
  { value: "13", label: "아리랑 전시 언론보도" },
  { value: "462", label: "공모전 출품작" },
  { value: "2,384", label: "AI꿈 플랫폼 참여자" },
  { value: "400+", label: "누적 제작 영상" },
];

/* 함께봄의 세 가지 뜻 — 이야기(함께봄의 네 가지 사업) 바로 뒤에 놓인다. 사업은 명사, 뜻은 동사 */
const MEANINGS = [
  { no: "01", title: "함께 보다", desc: "한 자리에 모여 같은 것을 바라봅니다." },
  { no: "02", title: "함께 깨다", desc: "당연하던 상식을 함께 깨부숩니다." },
  { no: "03", title: "함께 봄을 맞이하다", desc: "함께 배우고 자라 각자의 봄을 피워냅니다." },
];

const VISION_PILLARS = ["고민톡톡", "AI 드라마·영화", "AI 저작권 시대의 동반자"];

const JOIN = [
  {
    // 함께하기 = 사업으로 들어가는 입구 — 어느 사업의 입구인지 앞에 밝힌다 (채용·제휴는 회사 전체)
    who: "일자리창출사업 · AI 영상 크리에이터",
    title: "별님",
    desc: "취업은 어렵고 창업은 두려운 AI 영상 크리에이터에게, 함께 일하고 함께 창업할 기회를 엽니다.",
    cta: "매칭설명회 신청",
    type: "star",
    href: "/join#apply",
  },
  {
    who: "일자리창출사업 · 함께 성장할 사람",
    title: "나투사",
    desc: "함께봄에 참여하며 크리에이터, 창업가로 함께 자랍니다.",
    cta: "나투사 알아보기",
    type: "natusa",
    href: "/join",
  },
  {
    who: "문화사업 · 셀러 · 작가",
    title: "한옥에서 도전",
    desc: "서촌 한옥에서 판매하고, 전시하고, 첫 무대를 엽니다.",
    cta: "입점·전시 신청",
    type: "hanok",
    href: "/contact?type=hanok",
  },
  {
    who: "동료 · 파트너",
    title: "함께 일하기",
    desc: "함께봄과 함께 일할 동료와 협력 기관을 기다립니다.",
    cta: "채용·제휴 문의",
    type: "partner",
    href: "/contact?type=partner",
  },
];

/** briefingDates · photoLive: 서버(page.tsx)가 서울 기준 오늘로 계산한 값 — 지난 설명회 날짜는 이미 빠져 있다 */
export default function HomeSections({ briefingDates, photoLive }: { briefingDates: string[]; photoLive: boolean }) {
  const press = MEDIA_POSTS.slice(0, 6);

  return (
    <>
      {/* 비전: 함께봄의 세 가지 뜻 */}
      {/* tabIndex -1: 이야기의 「건너뛰기」가 포커스를 여기로 옮긴다 */}
      <section id="vision" className={`${styles.section} ${styles.sectionHandoff}`} tabIndex={-1} aria-labelledby="vision-title">
        <div className={styles.container}>
          <header className={styles.sectionHead}>
            <p className={styles.eyebrow}>비전</p>
            <h2 id="vision-title" className={styles.sectionTitle}>
              함께봄의 세 가지 뜻
            </h2>
          </header>
          <ol className={styles.meaningGrid}>
            {MEANINGS.map((m) => (
              <li key={m.no} className={styles.meaningCard}>
                <span className={styles.meaningNo}>{m.no}</span>
                <h3>{m.title}</h3>
                <p>{m.desc}</p>
              </li>
            ))}
          </ol>
          <div className={styles.visionLine}>
            <p className={styles.visionLabel}>함께봄의 비전</p>
            {/* 일자리를 지켜 준다는 약속으로 읽히지 않게 — 「함께 만든다」는 지향으로 쓴다 (모집 흐름 옆이므로) */}
            <p className={styles.visionTitle}>AI 시대, 사람의 일을 함께 만드는 콘텐츠 제국</p>
            <ul className={styles.visionPillars}>
              {VISION_PILLARS.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 사업: 함께봄의 네 가지 사업 — 이야기와 같은 이름·순서. 옛 메뉴 주소(/#projects)도 여기로 온다 */}
      <section id="business" className={`${styles.section} ${styles.sectionTint} ${styles.business}`} aria-labelledby="business-title">
        <span id="projects" className={styles.anchorAlias} aria-hidden="true" />
        <div className={styles.container}>
          <header className={styles.sectionHead}>
            <p className={styles.eyebrow}>사업</p>
            <h2 id="business-title" className={styles.sectionTitle}>
              {STORY_NAME}
            </h2>
            <p className={styles.sectionLead}>
              전시와 공모전으로 사람을 모으고, AI 콘텐츠로 함께 일하며, 크리에이터와 함께 창업의 기회를 엽니다.
            </p>
          </header>
          <ol className={styles.bizGrid}>
            {BUSINESS_CARDS.map((c, i) => {
              const b = BUSINESSES[i];
              const titleId = `business-${c.slug}-title`;
              return (
                <li key={c.slug} id={`business-${c.slug}`} className={styles.bizCard} aria-labelledby={titleId}>
                  <figure className={styles.bizMedia}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={c.image.src}
                      srcSet={c.image.srcSet}
                      sizes={c.image.srcSet ? BIZ_SIZES : undefined}
                      alt={c.image.alt}
                      width={c.image.w}
                      height={c.image.h}
                      loading="lazy"
                      decoding="async"
                      style={c.image.pos ? { objectPosition: c.image.pos } : undefined}
                    />
                    <figcaption className={styles.bizCaption}>{c.caption}</figcaption>
                  </figure>
                  <div className={styles.bizBody}>
                    <p className={styles.bizNo} aria-hidden="true">
                      {b.num}
                    </p>
                    <h3 id={titleId} className={styles.bizTitle}>
                      <span className={styles.srOnly}>{b.num} </span>
                      {b.title}
                    </h3>
                    <p className={styles.bizSub}>{b.sub}</p>
                    <p className={styles.bizDesc}>{c.desc}</p>
                    <ul className={styles.bizItems}>
                      {c.items.map((it) => {
                        const live = it.status === "photo" && photoLive;
                        const status =
                          it.status === "photo" ? (live ? "운영 중" : "2026 전시") : it.status === "past" ? "지난 전시" : null;
                        return (
                          <li key={it.name} className={styles.bizItem}>
                            <span className={styles.bizItemName}>{it.name}</span>
                            {(status || it.dates || it.meta) && (
                              <span className={styles.bizItemMeta}>
                                {status && <span className={live ? styles.bizChipLive : styles.bizChip}>{status}</span>}
                                {/* 지난 날짜는 서버가 이미 걸러 냈다 — 남은 일정이 없으면 준비 중이라고만 쓴다 */}
                                {it.dates &&
                                  (briefingDates.length ? (
                                    briefingDates.map((d) => (
                                      <span key={d} className={styles.bizChipLive}>
                                        {d}
                                      </span>
                                    ))
                                  ) : (
                                    <span className={styles.bizChip}>{BRIEFING_NONE}</span>
                                  ))}
                                {it.meta && (
                                  <span className={styles.bizMetaText}>
                                    {it.meta.map((m, k) => (
                                      <span key={m}>
                                        {k > 0 && " · "}
                                        <span className={styles.nowrap}>{m}</span>
                                      </span>
                                    ))}
                                  </span>
                                )}
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                    {c.credit && <p className={styles.bizCredit}>{c.credit}</p>}
                    <p className={styles.bizLinks}>
                      {c.links.map((l) =>
                        l.external ? (
                          <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={styles.bizLink}>
                            {l.label} <span aria-hidden="true">↗</span>
                            <span className={styles.srOnly}> (새 창)</span>
                          </a>
                        ) : (
                          <Link key={l.href} href={l.href} className={styles.bizLink}>
                            {l.label} <span aria-hidden="true">→</span>
                          </Link>
                        ),
                      )}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* 서비스: 모두 AI 콘텐츠사업의 서비스 */}
      <section id="services" className={styles.section}>
        <div className={styles.container}>
          <header className={styles.sectionHead}>
            <p className={styles.eyebrow}>AI 콘텐츠사업 · 서비스</p>
            <h2 className={styles.sectionTitle}>
              AI로 만들고,
              <br />
              알리는 것까지 함께합니다
            </h2>
            <p className={styles.sectionLead}>AI 콘텐츠사업에서 바로 맡길 수 있는 네 가지 서비스입니다.</p>
          </header>
          <div className={styles.serviceGrid}>
            {SERVICES.map((s) => (
              <Link key={s.href} href={s.href} className={styles.serviceCard}>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
                <ul className={styles.tags}>
                  {s.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <span className={styles.more}>자세히 보기 →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 포트폴리오 */}
      <section className={`${styles.section} ${styles.sectionTint}`}>
        <div className={styles.container}>
          <header className={styles.sectionHeadRow}>
            <div>
              <p className={styles.eyebrow}>포트폴리오</p>
              <h2 className={styles.sectionTitle}>함께 만든 영상</h2>
            </div>
            <Link href="/works" className={styles.textLink}>
              전체 보기 →
            </Link>
          </header>
          <div className={styles.workGrid}>
            {WORKS.map((w) => (
              <a
                key={w.id}
                href={`https://www.youtube.com/watch?v=${w.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.workCard}
              >
                <div className={styles.workThumb}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`https://img.youtube.com/vi/${w.id}/hqdefault.jpg`} alt="" loading="lazy" />
                  <span className={styles.play} aria-hidden="true">▶</span>
                </div>
                <p className={styles.workKind}>{w.kind}</p>
                <h3 className={styles.workTitle}>{w.title}</h3>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 숫자 */}
      <section className={styles.numbers} aria-label="함께봄 숫자">
        <div className={`${styles.container} ${styles.numberGrid}`}>
          {NUMBERS.map((n) => (
            <div key={n.label} className={styles.number}>
              <strong>{n.value}</strong>
              <span>{n.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 함께하기 */}
      <section id="join" className={`${styles.section} ${styles.sectionSpring}`}>
        <div className={styles.container}>
          <header className={styles.sectionHead}>
            <p className={styles.eyebrow}>함께하기</p>
            <h2 className={styles.sectionTitle}>
              당신은
              <br />
              어떤 사람인가요?
            </h2>
            <p className={styles.sectionLead}>함께봄은 사람이 모이는 곳입니다. 각자의 자리에서 함께 봄을 맞이할 사람을 찾습니다.</p>
          </header>
          <div className={styles.joinGrid}>
            {JOIN.map((j) => (
              <Link key={j.type} href={j.href} className={styles.joinCard}>
                <p className={styles.joinWho}>{j.who}</p>
                <h3>{j.title}</h3>
                <p>{j.desc}</p>
                <span className={styles.more}>{j.cta} →</span>
              </Link>
            ))}
          </div>
          <Link href="/join#apply" className={styles.briefingBand}>
            <span className={styles.briefingLabel}>별님 매칭설명회</span>
            <span className={styles.briefingDates}>
              {briefingDates.length ? briefingDates.map((d) => <span key={d}>{d}</span>) : <span>{BRIEFING_NONE}</span>}
            </span>
            <span className={styles.briefingNote}>시간·장소는 신청 후 개별 안내</span>
            <span className={styles.briefingCta}>신청하기 →</span>
          </Link>
        </div>
      </section>

      {/* 소식 */}
      <section className={styles.section}>
        <div className={styles.container}>
          <header className={styles.sectionHeadRow}>
            <div>
              <p className={styles.eyebrow}>소식</p>
              <h2 className={styles.sectionTitle}>언론이 본 함께봄</h2>
            </div>
            <Link href="/media" className={styles.textLink}>
              전체 보기 →
            </Link>
          </header>
          <ul className={styles.pressList}>
            {press.map((p) => (
              <li key={p.sourceUrl}>
                <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer">
                  <span className={styles.pressSource}>{p.source}</span>
                  <span className={styles.pressTitle}>{p.title}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 문의 */}
      <section className={styles.ctaBand}>
        <div className={styles.container}>
          <h2>무엇을 함께 만들어 볼까요?</h2>
          <p>영상, 홈페이지, 마케팅 제작 상담은 무료입니다. AI 영상 크리에이터라면 매칭설명회에서 만나요.</p>
          <div className={styles.ctaRow}>
            <Link href="/contact" className={styles.ctaLight}>
              제작 문의하기
            </Link>
            <Link href="/join#apply" className={styles.ctaOutline}>
              매칭설명회 신청
            </Link>
          </div>
          <p className={styles.ctaMail}>
            <a href="mailto:info@hamkkebom.com">info@hamkkebom.com</a>
          </p>
        </div>
      </section>
    </>
  );
}
