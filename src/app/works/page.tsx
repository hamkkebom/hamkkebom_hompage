import Link from "next/link";
import SiteHeader from "@/components/renewal/SiteHeader";
import SiteFooter from "@/components/renewal/SiteFooter";
import WorksGallery from "./WorksGallery";
import { CATEGORIES, WORKS } from "./videos";
import styles from "./works.module.css";

/* 홈 이야기 03(AI 콘텐츠사업)에 놓였던 실제 고객 영상의 장면들 — 같은 사진으로 이어지게 한다 */
const STILLS = [
  { src: "/renewal/ch1/works/works-juan-kimchi.webp", label: "주안이네 김치", alt: "주안이네 김치 영상의 한 장면" },
  { src: "/renewal/ch1/works/works-daon-patent.webp", label: "다온 국제변리사", alt: "다온 국제변리사 영상의 표지 장면" },
  { src: "/renewal/ch1/works/works-ace-insa.webp", label: "에이스인력", alt: "안전모를 쓰고 마주 보며 웃는 두 사람 — 에이스인력 영상의 표지 장면" },
  { src: "/renewal/ch1/works/still-kkumkkum-family.webp", label: "꿈꿈송", alt: "한 상에 둘러앉아 웃으며 식사하는 네 식구 — 꿈꿈송 영상 속 장면" },
];

export default function WorksPage() {
  return (
    <div className={styles.page}>
      <SiteHeader />
      <main id="main-content">
        <section className={styles.hero} aria-labelledby="works-hero-title">
          <div className={`${styles.container} ${styles.heroGrid}`}>
            <div className={styles.heroText}>
              <p className={styles.eyebrow}>AI 콘텐츠사업 · 포트폴리오</p>
              <h1 id="works-hero-title" className={styles.heroTitle}>
                사람의 이야기가
                <br />
                <span className={styles.accent}>노래와 영상</span>이 됩니다
              </h1>
              <p className={styles.heroLead}>
                가게의 자랑, 함께 일할 사람을 찾는 마음, 다시 꺼내 보고 싶은 추억과 꿈. 함께봄이 AI 음원과 영상으로 만든 작품을
                모았습니다.
              </p>
              <dl className={styles.heroStats}>
                <div>
                  <dt>누적 제작 영상</dt>
                  <dd>400+</dd>
                </div>
                <div>
                  <dt>여기서 보는 작품</dt>
                  <dd>{WORKS.length}편</dd>
                </div>
                <div>
                  <dt>분야</dt>
                  <dd>{CATEGORIES.length}가지</dd>
                </div>
              </dl>
              <div className={styles.heroCtas}>
                <a href="#gallery" className={styles.btnPrimary}>
                  작품 보러 가기
                </a>
                <Link href="/contact" className={styles.btnGhost}>
                  영상 제작 문의
                </Link>
              </div>
            </div>

            <ul className={styles.stills} aria-label="고객 영상 속 장면">
              {STILLS.map((s, i) => (
                <li key={s.src} className={styles.still}>
                  <figure>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.src} alt={s.alt} width={1200} height={676} fetchPriority={i === 0 ? "high" : "auto"} />
                    <figcaption>
                      <span aria-hidden="true">{String(i + 1).padStart(2, "0")}A</span>
                      {s.label}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <WorksGallery />

        <section className={styles.cta} aria-labelledby="works-cta-title">
          <div className={`${styles.container} ${styles.ctaGrid}`}>
            <div>
              <p className={styles.eyebrow}>제작 문의</p>
              <h2 id="works-cta-title" className={styles.ctaTitle}>
                우리 이야기도
                <br />
                노래가 될 수 있을까요?
              </h2>
              <p className={styles.ctaLead}>
                노래광고영상부터 브랜드 필름, 숏폼, AI 뮤직비디오까지. 기획부터 납품까지 AI로 빠르게 만듭니다.
              </p>
            </div>
            <div className={styles.ctaActions}>
              <Link href="/contact" className={styles.btnLight}>
                제작 문의하기
              </Link>
              <Link href="/services/video" className={styles.btnLine}>
                AI 영상 제작 서비스 보기
              </Link>
              <a
                href="https://www.youtube.com/@hamkkessong"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.ctaChannel}
              >
                유튜브 채널에서 더 보기 <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
