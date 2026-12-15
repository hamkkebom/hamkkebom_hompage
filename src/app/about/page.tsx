import Image from "next/image";
import Link from "next/link";
import SiteHeader from "@/components/renewal/SiteHeader";
import SiteFooter from "@/components/renewal/SiteFooter";
import AboutNav from "./AboutNav";
import styles from "./about.module.css";

/* 회사 소개서(Company Profile 2026) 8쪽. 그림 속 글자를 화면낭독기도 읽도록 alt 에 쪽마다 요지를 옮겨 적었다 */
const PAGES = [
  {
    src: "/about/1.png",
    title: "표지",
    alt: "회사 소개서 표지 — 서촌 한옥 마당 위로 「함께봄」 손글씨 로고. MBC 출신 PD, 삼성 출신 마케터, 광고기획사 컨설턴트. 13인 전문가의 AI 영상 종합 마케팅 솔루션. AI Creative & Marketing Solution, Company Profile 2026.",
  },
  {
    src: "/about/2.png",
    title: "About Us",
    alt: "About Us, 함께봄을 소개합니다 — 각기 다른 꿈을 가진 13인의 전문가는 서촌 한꿈체에서 가장 혁신적인 미래를 만듭니다. 서울 종로구 효자로7길 10 1층(서촌 한옥체), 13인의 검증된 전문가(각 분야 TOP TIER 출신), AI 기반 통합 솔루션(영상 마케팅·개발 교육). 오른쪽은 모니터가 놓인 한옥 작업실 사진.",
  },
  {
    src: "/about/3.png",
    title: "우리가 추구하는 가치",
    alt: "13개의 시선, 하나의 방향 — 우리가 추구하는 가치: 동행, 혁신, 상생. 왼쪽은 햇살이 드는 한옥 처마와 담장 사진.",
  },
  {
    src: "/about/4.png",
    title: "AI 영상제작팀",
    alt: "AI 영상제작팀(AI Video Production), MBC 출신 PD 연출력 — 광고영상(CF송이 어우러진 광고 영상), 뮤직비디오(노래를 활용한 다양한 영상), 바이럴 영상(SNS 바이럴 전문 영상), 성우 녹음(전문 성우 목소리 제작), 웹 드라마(웹 드라마 기획 및 제작), 라이브 방송(유튜브 및 SNS 라이브). 오른쪽은 한옥 영상 스튜디오 사진.",
  },
  {
    src: "/about/5.png",
    title: "AI 교육 & 컨설팅팀",
    alt: "AI 교육 & 컨설팅팀 — 미래를 준비하는 실무 교육: AI 마스터클래스, 퍼스널 브랜딩, 나눔 경영. 왼쪽은 화이트보드가 놓인 한옥 회의실 사진.",
  },
  {
    src: "/about/6.png",
    title: "마케팅 솔루션팀",
    alt: "마케팅 솔루션팀(Marketing Solutions), 삼성·광고기획사 출신의 전략 — 소상공인 특화(네이버·당근 플레이스), 디지털 광고(네이버·구글·SNS), 콘텐츠 제작(블로그·상세페이지), 종합 컨설팅(전략 수립·분석). 함께봄의 약속: 대기업 수준의 전략 + 합리적인 가격 = 딱 맞는 고객과 실질적 매출. 오른쪽은 수달 캐릭터 머그잔과 에코백 사진.",
  },
  {
    src: "/about/7.png",
    title: "AI 기획개발팀",
    alt: "AI 기획개발팀(Planning & Development Team), 아이디어를 서비스로 — 웹사이트 구축(홈페이지 및 랜딩페이지), 인공지능 솔루션(AI 모델 및 자동화), 서비스 개발 컨설팅(전략 및 기술 지원). 왼쪽은 한옥 살대와 코드 화면 그래픽.",
  },
  {
    src: "/about/8.png",
    title: "맺음",
    alt: "맺음 쪽 — 「함께봄」 손글씨 로고와 한옥 처마의 등불. 당신의 비즈니스에 따뜻한 봄을 선물합니다, 주식회사 함께봄.",
  },
];

export default function AboutPage() {
  return (
    <div className={styles.page}>
      <SiteHeader />
      <main id="main-content">
        <section className={styles.hero} aria-labelledby="profile-title">
          <div className={styles.container}>
            <p className={styles.eyebrow}>회사소개 · Company Profile 2026</p>
            <h1 id="profile-title" className={styles.heroTitle}>
              함께봄 <span className={styles.accent}>회사 소개서</span>
            </h1>
            <p className={styles.heroLead}>
              AI 음원과 시네마틱 영상, 마케팅과 교육까지. 서촌 한옥에서 일하는 함께봄의 이야기를 여덟 쪽에 담았습니다.
            </p>
          </div>
        </section>

        <AboutNav current="/about" />

        <section className={styles.section} aria-labelledby="profile-pages-title">
          <div className={styles.container}>
            <h2 id="profile-pages-title" className={styles.srOnly}>
              회사 소개서 전체 쪽
            </h2>
            <ol className={styles.profileGrid}>
              {PAGES.map((p, i) => (
                <li key={p.src}>
                  {/* 원본 크기로 보고 싶을 때 — 새 창에서 원본 그림을 연다 */}
                  <a href={p.src} target="_blank" rel="noopener noreferrer" className={styles.profilePage}>
                    <span className={styles.profileThumb}>
                      <Image
                        src={p.src}
                        alt={p.alt}
                        fill
                        sizes="(max-width: 1023px) 50vw, 300px"
                        priority={i < 2}
                      />
                    </span>
                    <span className={styles.profileCaption}>
                      <span className={styles.philNo}>{String(i + 1).padStart(2, "0")}</span>
                      <span>{p.title}</span>
                      <span className={styles.srOnly}> (원본 크기로 새 창에서 열기)</span>
                    </span>
                  </a>
                </li>
              ))}
            </ol>
            <p className={styles.notice} role="note">
              방문 주소와 연락처는 <Link href="/about/location">오시는 길</Link>의 안내를 기준으로 확인해 주세요.
            </p>
          </div>
        </section>

        <section className={styles.ctaBand} aria-labelledby="profile-cta-title">
          <div className={styles.container}>
            <h2 id="profile-cta-title">무엇을 함께 만들어 볼까요?</h2>
            <p className={styles.ctaText}>영상, 홈페이지, 마케팅 제작 상담은 무료입니다.</p>
            <div className={styles.ctaRow}>
              <Link href="/contact" className={styles.btnPrimary}>
                제작 문의하기
              </Link>
              <Link href="/about/intro" className={styles.btnGhost}>
                함께봄 소개 보기
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
