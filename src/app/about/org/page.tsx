import Link from "next/link";
import SiteHeader from "@/components/renewal/SiteHeader";
import SiteFooter from "@/components/renewal/SiteFooter";
import AboutNav from "../AboutNav";
import styles from "../about.module.css";

/* 팀 소개 문구는 옛 조직도(OrganizationSection)의 내용을 그대로 옮겼다 — 창(모달) 대신 페이지에 펼쳐 둔다.
   사진은 회사 소개서(/about)의 각 팀 쪽에 실린 서촌 한옥 공간 사진이다 */
const TEAMS = [
  {
    id: "video",
    title: "영상제작팀",
    tagline: ["고품질 콘텐츠 기획", "트렌디한 영상 제작"],
    intro: [
      "디지털 트렌드를 선도하는 영상 전문가 그룹입니다.",
      "10년 이상의 실무 경력을 갖춘 PD, 촬영감독, 모션그래퍼들이 모여 브랜드의 메시지를 가장 효과적인 시각적 언어로 번역합니다.",
    ],
    lists: [
      {
        head: "주요 업무",
        items: [
          "유튜브 콘텐츠 기획 및 제작",
          "기업 홍보 영상 및 CF 제작",
          "숏폼 영상(릴스, 쇼츠, 틱톡) 트렌드 분석 및 제작",
          "라이브 커머스 기획 및 송출",
        ],
      },
    ],
    photo: { src: "/renewal/hanok-studio.webp", alt: "조명과 카메라, 편집용 노트북이 놓인 한옥 영상 스튜디오" },
    service: { href: "/services/video", label: "AI 영상 제작 서비스" },
  },
  {
    id: "marketing",
    title: "마케팅팀",
    tagline: ["브랜드 성장 전략", "실전 광고 성과 분석"],
    intro: [
      "데이터에 기반한 정확하고 예리한 마케팅 솔루션을 제공합니다.",
      "단순한 노출을 넘어 실제 구매 전환과 브랜드 인지도 상승을 이끌어내는 퍼포먼스 브랜딩 전략을 수립하고 실행합니다.",
    ],
    lists: [
      {
        head: "주요 업무",
        items: [
          "퍼스널 브랜드 포지셔닝 전략 수립",
          "메타, 구글, 네이버 퍼포먼스 마케팅",
          "데이터 분석 및 A/B 테스트 최적화",
          "트렌드 기반 바이럴 캠페인 기획",
        ],
      },
    ],
    photo: { src: "/renewal/goods-mug.webp", alt: "수달 캐릭터가 그려진 함께봄 머그잔 한 쌍" },
    service: { href: "/services/marketing", label: "AI 마케팅 서비스" },
  },
  {
    id: "education",
    title: "교육팀",
    tagline: ["전문 크리에이터 양성", "실무 중심 커리큘럼"],
    intro: [
      "현업에서 바로 쓸 수 있는 실무 밀착형 교육을 지향합니다.",
      "이론에 머물지 않고, 실제 수익을 창출할 수 있는 콘텐츠 기획력과 제작 기술, 마케팅 스킬을 전수하여 압도적인 전문가를 육성합니다.",
    ],
    lists: [
      {
        head: "교육내용",
        items: ["AI 활용 영상 제작 교육 (온/오프라인)", "광고 홍보영상 제작 실무 교육", "실무 연계형 퍼스널 브랜딩 교육"],
      },
      {
        head: "교육부터 수익화까지!",
        items: [
          "AI 퍼스널브랜딩 실무자 자격증 취득 후, 전속 프리랜서 계약",
          "취미 영상으로 수익화 컨설팅 및 사업화 지원",
        ],
      },
    ],
    photo: { src: "/renewal/hanok-meeting.webp", alt: "화이트보드와 노트북이 놓인 한옥 회의실" },
    service: { href: "/services/education", label: "AI 교육 서비스" },
  },
  {
    id: "planning",
    title: "기획개발팀",
    tagline: ["AI활용 개발기획", "매주마다 하나씩 개발"],
    intro: [
      "가장 앞선 기술로 업무의 비효율을 깨고 새로운 가치를 창출합니다.",
      "최신 AI 기술을 모니터링하고 실제 업무에 적용할 수 있는 워크플로우와 프로덕트를 기획, 개발하여 조직 전체의 생산성을 극대화합니다.",
    ],
    lists: [
      {
        head: "주요 업무",
        items: [
          "AI 기반 자동화 툴 기획 및 개발",
          "업무 효율화 시스템 구축 및 보급",
          "신규 비즈니스 인사이트 및 기술 트렌드 리포트",
          "플랫폼 및 웹 서비스 설계",
        ],
      },
    ],
    photo: { src: "/renewal/hanok-lattice.webp", alt: "한옥 나무 살대와 코드 화면을 겹친 그래픽" },
    service: { href: "/services/planning", label: "AI 홈페이지 제작 서비스" },
  },
];

export default function OrganizationPage() {
  return (
    <div className={styles.page}>
      <SiteHeader />
      <main id="main-content">
        <section className={styles.hero} aria-labelledby="org-title">
          <div className={styles.container}>
            <p className={styles.eyebrow}>회사소개 · 조직도</p>
            <h1 id="org-title" className={styles.heroTitle}>
              함께봄의 <span className={styles.accent}>조직 구성</span>
            </h1>
            <p className={styles.heroLead}>
              영상제작팀, 마케팅팀, 교육팀, 기획개발팀. 각 분야 전문가들이 브랜드의 가치를 영상으로 표현합니다.
            </p>
          </div>
        </section>

        <AboutNav current="/about/org" />

        {/* 조직도: 대표 → 네 팀. 팀 이름은 아래 팀 소개로 이어진다 */}
        <section className={styles.section} aria-labelledby="org-chart-title">
          <div className={styles.container}>
            <h2 id="org-chart-title" className={styles.srOnly}>
              조직도
            </h2>
            <div className={styles.orgChart}>
              <p className={styles.orgTop}>
                <span className={styles.orgTopLogo}>
                  함께<span>봄</span>
                </span>
                <span className={styles.orgTopRole}>대표 노수빈</span>
              </p>
              <ul className={styles.orgTeams}>
                {TEAMS.map((t) => (
                  <li key={t.id}>
                    <a href={`#team-${t.id}`} className={styles.orgTeam}>
                      <strong>{t.title}</strong>
                      <span>{t.tagline.join(" · ")}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 팀 소개 */}
        <section className={`${styles.section} ${styles.sectionTint}`} aria-labelledby="org-teams-title">
          <div className={styles.container}>
            <header className={styles.sectionHead}>
              <p className={styles.eyebrow}>Team Profile</p>
              <h2 id="org-teams-title" className={styles.sectionTitle}>
                네 팀이
                <br />
                함께 일합니다
              </h2>
            </header>
            <div className={styles.teamList}>
              {TEAMS.map((t, i) => (
                <article
                  key={t.id}
                  id={`team-${t.id}`}
                  className={`${styles.teamCard} ${styles.anchor}`}
                  aria-labelledby={`team-${t.id}-title`}
                >
                  <figure className={styles.teamPhoto}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={t.photo.src} alt={t.photo.alt} width={389} height={1081} loading="lazy" decoding="async" />
                  </figure>
                  <div className={styles.teamBody}>
                    <p className={styles.philNo}>{String(i + 1).padStart(2, "0")}</p>
                    <h3 id={`team-${t.id}-title`} className={styles.teamTitle}>
                      {t.title}
                    </h3>
                    <p className={styles.teamTagline}>{t.tagline.join(" · ")}</p>
                    {t.intro.map((p) => (
                      <p key={p} className={styles.teamIntro}>
                        {p}
                      </p>
                    ))}
                    <div className={styles.teamLists}>
                      {t.lists.map((l) => (
                        <div key={l.head}>
                          <h4 className={styles.teamListHead}>{l.head}</h4>
                          <ul className={styles.checkList}>
                            {l.items.map((it) => (
                              <li key={it}>{it}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    <Link href={t.service.href} className={styles.textLink}>
                      {t.service.label} 보기 →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.ctaBand} aria-labelledby="org-cta-title">
          <div className={styles.container}>
            <h2 id="org-cta-title">함께 일할 동료를 기다립니다</h2>
            <p className={styles.ctaText}>함께봄과 함께 일할 동료와 협력 기관을 기다립니다.</p>
            <div className={styles.ctaRow}>
              <Link href="/contact?type=partner" className={styles.btnPrimary}>
                채용·제휴 문의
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
