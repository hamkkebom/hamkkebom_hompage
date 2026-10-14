import styles from "./story.module.css";
import { BRIEFING_NONE } from "./schedule";
import { BUSINESSES, HEROES, HULBERT_CREDIT, PEOPLE, PEOPLE_NOTE, SLATES, STORY_NAME, WORDMARK, WORK_STILLS, commas, type Business } from "./storyData";

/* 움직임 줄이기(prefers-reduced-motion) 와 스크립트 없는 방문자를 위한 정적 문서 — 「함께봄의 네 가지 사업」.
   기본은 display:none 이고 CSS(@media / <noscript>) 만으로 켜진다 — 하이드레이션 분기 없음.
   사진·글은 움직이는 이야기와 같은 데이터(BUSINESSES · HEROES · SLATES)에서 가져와 둘이 어긋나지 않는다:
   01 문화사업(헐버트 사진전·유물전 · 아리랑 전시) → 02 공모전사업(키비주얼 · 공모전) → 03 AI 콘텐츠사업 → 04 일자리창출사업. */

const hero = (id: string) => HEROES.find((h) => h.id === id)!;
const slateOf = (id: string) => SLATES.find((s) => s.id === id)!;
/** 본문의 {숫자} 표기를 쉼표 있는 숫자로 ([ … ] 한 줄 묶음 표시는 지운다) */
const plain = (text: string) => text.replace(/\{(\d+)\}/g, (_, n: string) => commas(n)).replace(/[[\]]/g, "");

type Fig = { src: string; w: number; h: number; alt: string; cap: string; tall?: boolean };

/** 정적 문서는 작은 파생본이 있으면 그것을 쓴다 (원본 1200–1600px 을 받지 않는다) */
const fig = (id: string, cap: string, tall = false): Fig => {
  const h = hero(id);
  const w = h.src800 ? (h.w800 ?? 800) : h.w;
  return { src: h.src800 ?? h.src, w, h: Math.round((w / h.w) * h.h), alt: h.alt, cap, tall };
};

const HULBERT: Fig[] = [
  fig("h1", `${slateOf("1").title} · 조선 기록 사진`),
  fig("h2", `${slateOf("2").title} · 조선 기록 사진`),
];
const HULBERT_TALL: Fig[] = [
  fig("h3p", "호머 B. 헐버트 · 한글을 사랑한 미국인", true),
  { src: hero("h3").src, w: 600, h: 518, alt: hero("h3").alt, cap: hero("h3").caption },
];

const ARIRANG_POSTER = fig("h4", hero("h4").caption, true);
const ARIRANG = slateOf("4");

const CONTEST: Fig[] = [fig("hk", hero("hk").caption), fig("h5", hero("h5").caption)];
const KV = slateOf("kv");

function StHead({ b }: { b: Business }) {
  return (
    <>
      <span className={styles.num}>{b.num}</span>
      <h2 id={`st-ch${b.id}`} className={styles.stTitle}>
        {b.title}
      </h2>
      <p className={styles.stSub}>{b.sub}</p>
    </>
  );
}

/** photoLive: 서버(page.tsx)가 서울 기준 오늘로 정한 사진전 운영 여부 — 11.30 이 지나면 「열립니다」 대신 「열렸습니다」 */
export default function StoryStatic({ briefingDates, photoLive }: { briefingDates: string[]; photoLive: boolean }) {
  return (
    <div className={styles.static}>
      <section className={styles.stSection} aria-labelledby="st-ch1">
        <div className={styles.stInner}>
          {/* 움직이는 첫 화면과 같은 윤곽선 워드마크 — 최종 색(함께 먹색 · 봄 봄빛) */}
          <div className={styles.stWordmark} aria-hidden="true">
            {([WORDMARK.ham, WORDMARK.kke, WORDMARK.bom] as const).map((d, i) => (
              <svg key={i} className={i === 2 ? styles.stBom : undefined} viewBox={`0 0 ${WORDMARK.w} ${WORDMARK.h}`} focusable="false">
                <path d={d} fillRule="evenodd" />
              </svg>
            ))}
          </div>
          <p className={styles.stWho}>AI 영상을 만들고, 사람이 모이는 자리를 엽니다</p>
          <p className={styles.stKicker}>{STORY_NAME}</p>
          <StHead b={BUSINESSES[0]} />
          <p className={styles.stLead}>
            한글을 사랑한 미국인, 헐버트. 서촌 한옥에서 헐버트 사진전 「고종의 밀사, 조선을 담다」(2026.08.24{"\u00a0–\u2060\u00a0"}11.30)와 헐버트 유물전이
            {photoLive ? " 열립니다." : " 열렸습니다."}
          </p>
          <p className={styles.stCredit}>{HULBERT_CREDIT}</p>
          <div className={styles.stGrid}>
            {HULBERT.map((f) => (
              <StFig key={f.src} f={f} />
            ))}
          </div>
          <div className={styles.stPair}>
            {HULBERT_TALL.map((f) => (
              <StFig key={f.src} f={f} />
            ))}
          </div>
          {/* 아리랑 전시 — 언론보도 13건은 모두 이 전시의 기사다 (01 문화사업) */}
          <div className={styles.stArirang}>
            <StFig f={ARIRANG_POSTER} />
            <div className={styles.stSlate}>
              <p className={styles.stSlateKicker}>{ARIRANG.kicker}</p>
              <h3 className={styles.stSlateTitle}>{ARIRANG.title}</h3>
              <p className={styles.stSlateBody}>{plain(ARIRANG.body)}</p>
              <p className={styles.stCredit}>{ARIRANG.credit}</p>
            </div>
          </div>
        </div>
      </section>

      <section className={`${styles.stSection} ${styles.stTint}`} aria-labelledby="st-ch2">
        <div className={styles.stInner}>
          <StHead b={BUSINESSES[1]} />
          {/* 01 → 02 이음말은 따로 한 줄(제목)로 — 두 숫자는 따로 쓴다 (2,384명은 AI꿈 플랫폼 참여자) */}
          <div className={`${styles.stSlate} ${styles.stBridge}`}>
            <p className={styles.stSlateKicker}>{KV.kicker}</p>
            <h3 className={styles.stSlateTitle}>{KV.title}</h3>
            <p className={styles.stSlateBody}>
              {plain("꿈꾸는 아리랑 AI 영상 공모전에 {462}편이 출품되었고, AI꿈 플랫폼에는 {2384}명이 참여했습니다.")}
            </p>
          </div>
          <div className={styles.stGrid}>
            {CONTEST.map((f) => (
              <StFig key={f.src} f={f} />
            ))}
          </div>
        </div>
      </section>

      <section className={`${styles.stSection} ${styles.stDark}`} aria-labelledby="st-ch3">
        <div className={styles.stInner}>
          <StHead b={BUSINESSES[2]} />
          <p className={styles.stWall}>
            비싸고, 느리고, 어려운
            <br />
            <span className={styles.stStrike}>늘 하던 방식</span>
          </p>
          <p className={styles.stLead}>노래광고영상부터 기업 홍보 영상까지, AI로 더 빠르고 가볍게 만듭니다. 누적 제작 영상 400편 이상.</p>
          <ul className={styles.stWorks} aria-label="함께 만든 영상">
            {WORK_STILLS.map((w) => (
              <li key={w.src}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={w.src} alt={w.alt} width={600} height={338} loading="lazy" decoding="async" />
                <span>{w.label}</span>
              </li>
            ))}
          </ul>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={styles.stMosaic}
            src="/renewal/people-mosaic-960.webp"
            alt="AI 영상 크리에이터들의 작업 장면을 담은 AI 생성 영상 장면 모음"
            width={960}
            height={540}
            loading="lazy"
            decoding="async"
          />
        </div>
      </section>

      <section className={`${styles.stSection} ${styles.stSpring}`} aria-labelledby="st-ch4">
        <span className={styles.stPetals} aria-hidden="true" />
        <div className={styles.stInner}>
          <StHead b={BUSINESSES[3]} />
          <p className={styles.stLead}>취업은 어렵고 창업은 두려운 AI 영상 크리에이터에게, 함께 일하고 함께 창업할 기회를 엽니다.</p>
          <p className={styles.chDates}>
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
          <div className={styles.stTeam}>
            {PEOPLE.map((p) => (
              <figure key={p.src} className={styles.stFig}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.src800}
                  alt={p.alt}
                  width={800}
                  height={Math.round((800 / p.w) * p.h)}
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: p.pos }}
                />
              </figure>
            ))}
          </div>
          <p className={styles.stNote}>{PEOPLE_NOTE}</p>
        </div>
      </section>

      <section className={`${styles.stSection} ${styles.stFinal}`} aria-label="함께봄">
        <p className={styles.finalEyebrow}>{BUSINESSES.map((b) => b.short).join(" · ")}</p>
        <p className={styles.finalTitle}>
          사람이 모이면,
          <br />
          봄이 됩니다.
        </p>
        <div className={styles.finalCtas}>
          <a href="/join#apply" className={styles.ctaPrimary}>
            <span>매칭설명회 신청</span>
          </a>
          <a href="/contact" className={styles.ctaPrimary}>
            <span>제작 문의</span>
          </a>
        </div>
      </section>
    </div>
  );
}

function StFig({ f }: { f: Fig }) {
  return (
    <figure className={`${styles.stFig} ${f.tall ? styles.stFigTall : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={f.src} alt={f.alt} width={f.w} height={f.h} loading="lazy" decoding="async" />
      <figcaption>{f.cap}</figcaption>
    </figure>
  );
}
