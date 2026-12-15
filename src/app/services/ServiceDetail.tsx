import Image from "next/image";
import Link from "next/link";
import SiteHeader from "@/components/renewal/SiteHeader";
import SiteFooter from "@/components/renewal/SiteFooter";
import { SERVICES, serviceBySlug, type ServiceSlug } from "./serviceData";
import styles from "./services.module.css";

/** 서비스 상세 네 페이지가 함께 쓰는 틀 — 홈 리뉴얼과 같은 머리글·바닥글·토큰 위에 같은 순서로 그린다 */
export default function ServiceDetail({ slug }: { slug: ServiceSlug }) {
  const s = serviceBySlug(slug);
  const others = SERVICES.filter((o) => o.slug !== slug);
  const id = (part: string) => `${slug}-${part}`;

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main id="main-content">
        {/* 히어로: 홈 #services 와 같은 이름·설명 */}
        <section className={styles.hero} aria-labelledby={id("title")}>
          <div className={`${styles.container} ${styles.heroGrid}`}>
            <div>
              <nav aria-label="현재 위치" className={styles.crumbs}>
                <ol>
                  <li>
                    <Link href="/">홈</Link>
                  </li>
                  <li>
                    <Link href="/services">서비스</Link>
                  </li>
                  <li aria-current="page">{s.title}</li>
                </ol>
              </nav>
              <p className={styles.eyebrow}>AI 콘텐츠사업 · 서비스</p>
              <h1 id={id("title")} className={styles.heroTitle}>
                {s.title}
              </h1>
              <p className={styles.heroLead}>{s.desc}</p>
              <ul className={styles.chips} aria-label="주요 분야">
                {s.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <div className={styles.heroCtas}>
                <Link href="/contact" className={styles.btnPrimary}>
                  제작 문의하기
                </Link>
                <a href="#offer" className={styles.btnGhost}>
                  서비스 구성 보기
                </a>
              </div>
            </div>
            <div className={styles.heroMedia}>
              <Image
                src={s.image.src}
                alt={s.image.alt}
                width={1600}
                height={893}
                priority
                sizes="(max-width: 1023px) 100vw, 46vw"
              />
            </div>
          </div>
        </section>

        {/* 누가 · 어떻게: 예전 페이지의 팀 소개와 숫자 */}
        <section className={styles.section} aria-labelledby={id("about")}>
          <div className={`${styles.container} ${styles.aboutGrid}`}>
            <div>
              <p className={styles.eyebrow}>{s.team}</p>
              <h2 id={id("about")} className={styles.statement}>
                {s.tagline}
              </h2>
            </div>
            <div className={styles.aboutBody}>
              {s.intro.map((p) => (
                <p key={p.slice(0, 16)}>{p}</p>
              ))}
            </div>
          </div>
          <div className={styles.container}>
            <dl className={styles.stats}>
              {s.stats.map((st) => (
                <div key={st.label} className={styles.stat}>
                  <dt>{st.label}</dt>
                  <dd>{st.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* 서비스 구성 */}
        <section id="offer" className={`${styles.section} ${styles.sectionTint} ${styles.anchor}`} aria-labelledby={id("offer")}>
          <div className={styles.container}>
            <header className={styles.sectionHead}>
              <p className={styles.eyebrow}>서비스 구성</p>
              <h2 id={id("offer")} className={styles.sectionTitle}>
                이런 일을
                <br />
                맡길 수 있어요
              </h2>
            </header>
            <ol className={styles.offerGrid}>
              {s.categories.map((c, i) => (
                <li key={c.title} className={styles.offerCard}>
                  <span className={styles.cardNo} aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className={styles.cardTitle}>{c.title}</h3>
                  <p className={styles.slogan}>{c.slogan}</p>
                  <p className={styles.cardText}>{c.desc}</p>
                  <ul className={styles.checkList}>
                    {c.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                  {c.subItems && (
                    <ul className={styles.subList}>
                      {c.subItems.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ol>

            {s.packages && (
              <div className={styles.packages} aria-labelledby={id("packages")} role="group">
                <h3 id={id("packages")} className={styles.subTitle}>
                  제작 패키지
                </h3>
                <ul className={styles.packageGrid}>
                  {s.packages.map((p) => (
                    <li key={p.name} className={styles.packageCard}>
                      <span className={styles.packageName}>{p.name}</span>
                      <strong>{p.length}</strong>
                      <span>{p.use}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* 진행 과정 */}
        <section className={styles.section} aria-labelledby={id("process")}>
          <div className={styles.container}>
            <header className={styles.sectionHead}>
              <p className={styles.eyebrow}>진행 과정</p>
              <h2 id={id("process")} className={styles.sectionTitle}>
                처음 상담부터 마지막까지,
                <br />
                이렇게 진행돼요
              </h2>
            </header>
            <ol className={styles.timeline} data-steps={s.process.length}>
              {s.process.map((p, i) => (
                <li key={p.label} className={styles.timelineItem}>
                  <span className={styles.timelineNo} aria-hidden="true">
                    {i + 1}
                  </span>
                  <div className={styles.timelineBody}>
                    <h3>{p.label}</h3>
                    <p>{p.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
            {s.processNote && <p className={styles.callout}>{s.processNote}</p>}
          </div>
        </section>

        {/* 한눈에 보기 */}
        <section className={`${styles.section} ${styles.sectionTint}`} aria-labelledby={id("overview")}>
          <div className={styles.container}>
            <header className={styles.sectionHead}>
              <p className={styles.eyebrow}>한눈에 보기</p>
              <h2 id={id("overview")} className={styles.sectionTitle}>
                서비스 요약
              </h2>
            </header>
            <table className={styles.table}>
              <caption className={styles.srOnly}>{s.title} 서비스 요약</caption>
              <thead>
                <tr>
                  {s.overview.head.map((h) => (
                    <th key={h} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {s.overview.rows.map((r) => (
                  <tr key={r[0]}>
                    <th scope="row">{r[0]}</th>
                    <td data-label={s.overview.head[1]}>{r[1]}</td>
                    <td data-label={s.overview.head[2]}>{r[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 다른 서비스 — 홈 #services 와 같은 카드 */}
        <section className={styles.section} aria-labelledby={id("others")}>
          <div className={styles.container}>
            <header className={styles.sectionHeadRow}>
              <div>
                <p className={styles.eyebrow}>AI 콘텐츠사업 · 서비스</p>
                <h2 id={id("others")} className={styles.sectionTitle}>
                  함께 맡기면 좋은 서비스
                </h2>
              </div>
              <Link href="/services" className={styles.textLink}>
                전체 서비스 보기 →
              </Link>
            </header>
            <ul className={styles.otherGrid}>
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={o.href} className={styles.serviceCard}>
                    <h3>{o.title}</h3>
                    <p>{o.desc}</p>
                    <span className={styles.more}>자세히 보기 →</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <ServiceCta />
      </main>
      <SiteFooter />
    </div>
  );
}

/** 문의 띠 — 홈 마지막 띠와 같은 봄빛 */
export function ServiceCta() {
  return (
    <section className={styles.ctaBand} aria-labelledby="service-cta-title">
      <div className={styles.container}>
        <h2 id="service-cta-title">프로젝트를 시작할 준비가 되셨나요?</h2>
        <p>영상, 홈페이지, 마케팅 제작 상담은 무료입니다. 무료 상담을 통해 최적의 솔루션을 제안드립니다.</p>
        <div className={styles.ctaRow}>
          <Link href="/contact" className={styles.btnPrimary}>
            제작 문의하기
          </Link>
          <Link href="/works" className={styles.btnGhost}>
            포트폴리오 보기
          </Link>
        </div>
        <p className={styles.ctaMail}>
          <a href="mailto:info@hamkkebom.com">info@hamkkebom.com</a>
        </p>
      </div>
    </section>
  );
}
