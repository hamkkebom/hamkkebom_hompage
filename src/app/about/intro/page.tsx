import Link from "next/link";
import SiteHeader from "@/components/renewal/SiteHeader";
import SiteFooter from "@/components/renewal/SiteFooter";
import { BUSINESSES } from "@/components/renewal/storyData";
import AboutNav from "../AboutNav";
import styles from "../about.module.css";

/* 탄생과 철학 — 「함께봄」이라는 이름의 세 가지 읽기 */
const PHILOSOPHY = [
  {
    title: "함께 바라봄",
    sub: "자유와 나눔의 가치",
    desc: "같은 꿈을 향해 서로를 응원하며 함께 나아갑니다.",
  },
  {
    title: "함 깨부수어 봄!",
    sub: "혁신과 도전",
    desc: "수동적인 마인드와 5일근무제, 경쟁의식을 깨고 새롭게 혁신합니다.",
  },
  {
    title: "함께 맞이하는 봄!",
    sub: "희망과 결실",
    desc: "혼자가 아닌 우리로서 따뜻하고 희망찬 결실을 맞이합니다.",
  },
];

/* 아직 이룬 숫자가 아니라 나아갈 목표다 — 화면에서도 「목표」로 밝힌다 */
const GOALS = [
  { label: "인적 인프라", value: "100", unit: "명+", desc: "전문 크리에이터 100인 이상 양성 및 다이나믹 네트워크 구축" },
  { label: "콘텐츠 경쟁력", value: "10,000", unit: "건", desc: "연간 3,000~10,000건 이상의 고품질 영상 제작 데이터 확보" },
  { label: "비즈니스 확장", value: "30", unit: "곳+", desc: "30개 이상의 전략적 파트너사(외주 업체) 확보 및 협업" },
  { label: "사회적 확산", value: "1", unit: "억원", desc: "대형 영상 공모전 개최를 통한 창작 생태계 및 나눔가치 활성화" },
];

/* 바닥글과 같은 회사 정보 */
const COMPANY = [
  { k: "회사명", v: "함께봄 주식회사" },
  { k: "대표", v: "노수빈" },
  { k: "사업자등록번호", v: "330-87-03743" },
  { k: "주소", v: "(03044) 서울특별시 종로구 효자로7길 10 (통의동)" },
];

const MORE = [
  { href: "/about/org", title: "조직도", desc: "영상제작 · 마케팅 · 교육 · 기획개발, 네 팀이 함께 일합니다." },
  { href: "/about/location", title: "오시는 길", desc: "서촌 한옥, 서울 종로구 효자로7길 10." },
  { href: "/about", title: "회사 소개서", desc: "함께봄 회사 소개서 8쪽을 한눈에 봅니다." },
];

export default function AboutIntroPage() {
  return (
    <div className={styles.page}>
      <SiteHeader />
      <main id="main-content">
        {/* 히어로 */}
        <section className={styles.hero} aria-labelledby="intro-title">
          <div className={styles.container}>
            <p className={styles.eyebrow}>회사소개 · 변화의 시작</p>
            <h1 id="intro-title" className={styles.heroTitle}>
              <span className={styles.accent}>함께봄</span>의 시작
            </h1>
            <p className={styles.heroLead}>
              사람이 모이면, 봄이 됩니다. 함께봄은 전시와 공모전으로 사람을 모으고, AI 콘텐츠로 함께 일하며, 크리에이터와
              함께 창업의 기회를 여는 회사입니다.
            </p>
          </div>
          <figure className={`${styles.container} ${styles.heroFigure}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/renewal/people-mosaic.webp"
              srcSet="/renewal/people-mosaic-960.webp 960w, /renewal/people-mosaic.webp 1600w"
              sizes="(max-width: 1248px) 100vw, 1200px"
              alt="AI 영상 크리에이터들의 작업 장면을 담은 AI 생성 영상 장면 모음"
              width={1600}
              height={900}
              fetchPriority="high"
              decoding="async"
            />
            <figcaption>AI 영상 크리에이터들의 작업 장면 — AI 생성 영상 장면 모음</figcaption>
          </figure>
        </section>

        <AboutNav current="/about/intro" />

        {/* 탄생과 철학 */}
        <section className={styles.section} aria-labelledby="intro-philosophy-title">
          <div className={styles.container}>
            <header className={styles.sectionHead}>
              <p className={styles.eyebrow}>탄생과 철학</p>
              <h2 id="intro-philosophy-title" className={styles.sectionTitle}>
                (주)함께봄의
                <br />
                탄생과 철학
              </h2>
              <p className={styles.sectionLead}>함께봄이라는 이름에는 세 가지 마음이 담겨 있습니다.</p>
            </header>
            <ol className={styles.philGrid}>
              {PHILOSOPHY.map((p, i) => (
                <li key={p.title} className={styles.philCard}>
                  <span className={styles.philNo}>{String(i + 1).padStart(2, "0")}</span>
                  <h3>{p.title}</h3>
                  <p className={styles.philSub}>{p.sub}</p>
                  <p>{p.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 비전 · 미션 */}
        <section className={styles.dark} aria-labelledby="intro-vision-title">
          <div className={styles.container}>
            <h2 id="intro-vision-title" className={styles.srOnly}>
              비전과 미션
            </h2>
            <div className={styles.vmGrid}>
              <div className={styles.vmItem}>
                <p className={styles.vmLabel}>VISION</p>
                <p className={styles.vmText}>
                  꿈을 이어주어 더 큰 꿈에 이르도록
                  <br className={styles.brDesktop} /> 서로의 꿈을 돕는 사회
                </p>
              </div>
              <div className={styles.vmItem}>
                <p className={styles.vmLabel}>MISSION</p>
                <p className={styles.vmText}>
                  AI 활용 감성 퍼스널 브랜딩으로
                  <br className={styles.brDesktop} /> 브랜드와 사람을 세상에 기억시킴
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 네 가지 사업 — 이름·순서는 홈 이야기와 같은 BUSINESSES */}
        <section className={`${styles.section} ${styles.sectionTint}`} aria-labelledby="intro-biz-title">
          <div className={styles.container}>
            <header className={styles.sectionHeadRow}>
              <div>
                <p className={styles.eyebrow}>사업</p>
                <h2 id="intro-biz-title" className={styles.sectionTitle}>
                  함께봄의 네 가지 사업
                </h2>
              </div>
              <Link href="/#business" className={styles.textLink}>
                사업 자세히 보기 →
              </Link>
            </header>
            <ol className={styles.bizList}>
              {BUSINESSES.map((b) => (
                <li key={b.id}>
                  <span className={styles.bizNo} aria-hidden="true">
                    {b.num}
                  </span>
                  <span className={styles.bizName}>{b.title}</span>
                  <span className={styles.bizSub}>{b.sub}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 나아갈 미래 — 목표 */}
        <section className={styles.section} aria-labelledby="intro-goals-title">
          <div className={styles.container}>
            <header className={styles.sectionHead}>
              <p className={styles.eyebrow}>Core Goals &amp; Vision</p>
              <h2 id="intro-goals-title" className={styles.sectionTitle}>
                함께봄이
                <br />
                나아갈 미래
              </h2>
              <p className={styles.sectionLead}>
                우리는 <strong className={styles.underline}>데이터와 성과</strong>로 증명하는 콘텐츠 그룹이 될 것입니다.
              </p>
            </header>
            <ul className={styles.goalGrid}>
              {GOALS.map((g) => (
                <li key={g.label} className={styles.goalCard}>
                  <p className={styles.goalLabel}>
                    {g.label} <span>목표</span>
                  </p>
                  <p className={styles.goalValue}>
                    {g.value}
                    <span>{g.unit}</span>
                  </p>
                  <p className={styles.goalDesc}>{g.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 회사 정보 + 더 알아보기 */}
        <section className={`${styles.section} ${styles.sectionTint}`} aria-labelledby="intro-company-title">
          <div className={`${styles.container} ${styles.companyGrid}`}>
            <div>
              <p className={styles.eyebrow}>회사 정보</p>
              <h2 id="intro-company-title" className={styles.sectionTitle}>
                함께봄 주식회사
              </h2>
              <dl className={styles.infoList}>
                {COMPANY.map((c) => (
                  <div key={c.k}>
                    <dt>{c.k}</dt>
                    <dd>{c.v}</dd>
                  </div>
                ))}
                <div>
                  <dt>이메일</dt>
                  <dd>
                    <a href="mailto:info@hamkkebom.com">info@hamkkebom.com</a>
                  </dd>
                </div>
                <div>
                  <dt>전화</dt>
                  <dd>
                    <a href="tel:010-4493-4413">010-4493-4413</a>
                  </dd>
                </div>
              </dl>
            </div>
            <ul className={styles.moreList}>
              {MORE.map((m) => (
                <li key={m.href}>
                  <Link href={m.href} className={styles.moreCard}>
                    <span className={styles.moreTitle}>{m.title}</span>
                    <span className={styles.moreDesc}>{m.desc}</span>
                    <span className={styles.moreArrow} aria-hidden="true">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 문의 */}
        <section className={styles.ctaBand} aria-labelledby="intro-cta-title">
          <div className={styles.container}>
            <p className={styles.ctaKicker}>ARE YOU READY FOR SPRING?</p>
            <h2 id="intro-cta-title">함께봄과 함께, 여러분의 진정한 봄을 만듭시다.</h2>
            <div className={styles.ctaRow}>
              <Link href="/contact" className={styles.btnPrimary}>
                문의하기
              </Link>
              <Link href="/join" className={styles.btnGhost}>
                함께하기
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
