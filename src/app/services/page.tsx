import Image from "next/image";
import Link from "next/link";
import SiteHeader from "@/components/renewal/SiteHeader";
import SiteFooter from "@/components/renewal/SiteFooter";
import { ServiceCta } from "./ServiceDetail";
import { SERVICES } from "./serviceData";
import styles from "./services.module.css";

/* /services — AI 콘텐츠사업의 네 가지 서비스를 한 번에 본다. 메타데이터 · canonical · 빵부스러기 JSON-LD 는 layout.tsx */
export default function ServicesPage() {
  return (
    <div className={styles.page}>
      <SiteHeader />
      <main id="main-content">
        <section className={styles.hero} aria-labelledby="services-title">
          <div className={styles.container}>
            <nav aria-label="현재 위치" className={styles.crumbs}>
              <ol>
                <li>
                  <Link href="/">홈</Link>
                </li>
                <li aria-current="page">서비스</li>
              </ol>
            </nav>
            <p className={styles.eyebrow}>AI 콘텐츠사업 · 서비스</p>
            <h1 id="services-title" className={`${styles.heroTitle} ${styles.heroTitleSmall}`}>
              AI로 만들고,
              <br />
              알리는 것까지 함께합니다
            </h1>
            <p className={styles.heroLead}>
              AI 콘텐츠사업에서 바로 맡길 수 있는 네 가지 서비스입니다. 영상과 홈페이지를 만들고, 만든 것이 팔리도록 알리고,
              AI로 직접 만드는 법까지 가르칩니다.
            </p>
            <ul className={styles.chips} aria-label="서비스 바로가기">
              {SERVICES.map((s) => (
                <li key={s.slug}>
                  <a href={`#${s.slug}`} className={styles.chipLink}>
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.section} aria-label="서비스 목록">
          <div className={styles.container}>
            <ol className={styles.serviceRows}>
              {SERVICES.map((s, i) => (
                <li key={s.slug} id={s.slug} className={`${styles.serviceRow} ${styles.anchor}`}>
                  <div className={styles.rowMedia}>
                    <Image
                      src={s.image.src}
                      alt={s.image.alt}
                      width={1600}
                      height={893}
                      priority={i === 0}
                      sizes="(max-width: 1023px) 100vw, 52vw"
                    />
                  </div>
                  <div>
                    <p className={styles.rowTeam}>
                      {String(i + 1).padStart(2, "0")} · {s.team}
                    </p>
                    <h2 className={styles.rowTitle}>
                      <Link href={s.href}>{s.title}</Link>
                    </h2>
                    <p className={styles.rowDesc}>{s.desc}</p>
                    <p className={styles.rowTagline}>{s.tagline}</p>
                    <ul className={styles.chips} aria-label={`${s.title} 주요 분야`}>
                      {s.tags.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                    <Link href={s.href} className={styles.rowLink}>
                      {s.title} 자세히 보기 →
                    </Link>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 사업 안에서의 자리 — 홈 #business 의 03 AI 콘텐츠사업으로 잇는다 */}
        <section className={`${styles.section} ${styles.sectionTint}`} aria-labelledby="services-biz-title">
          <div className={styles.container}>
            <h2 id="services-biz-title" className={styles.srOnly}>
              함께봄의 네 가지 사업 안에서
            </h2>
            <div className={styles.bizNote}>
              <p>
                네 가지 서비스는 모두 함께봄의 네 가지 사업(문화사업 · 공모전사업 · <strong>AI 콘텐츠사업</strong> ·
                일자리창출사업) 가운데 <strong>AI 콘텐츠사업</strong>에서 맡습니다. 기업과 브랜드의 영상·홈페이지·마케팅을 AI로
                만들고, AI로 개발하고 영상 만드는 법을 가르칩니다.
              </p>
              <Link href="/#business-content" className={styles.textLink}>
                네 가지 사업 보기 →
              </Link>
            </div>
          </div>
        </section>

        <ServiceCta />
      </main>
      <SiteFooter />
    </div>
  );
}
