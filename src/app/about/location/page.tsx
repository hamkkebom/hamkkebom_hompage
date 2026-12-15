import { Metadata } from 'next';
import SiteHeader from "@/components/renewal/SiteHeader";
import SiteFooter from "@/components/renewal/SiteFooter";
import LocationMapWrapper from '@/components/map/LocationMapWrapper';
import AboutNav from "../AboutNav";
import styles from "../about.module.css";

export const metadata: Metadata = {
  title: { absolute: "오시는 길 | 함께봄" },
  description:
    "서울 종로구 서촌에 위치한 함께봄 스튜디오 오시는 길을 안내해 드립니다. 평일 10:00-19:00 운영.",
  alternates: { canonical: "https://hamkkebom.com/about/location" },
  openGraph: {
    title: "오시는 길 | 함께봄",
    description: "서울 종로구 서촌에 위치한 함께봄 스튜디오 오시는 길 안내",
    url: "https://hamkkebom.com/about/location",
  },
};

const ADDRESS = "서울특별시 종로구 효자로7길 10 (통의동)";
const LAT = 37.5786908;
const LNG = 126.9731271;

export default function LocationPage() {
  return (
    <div className={styles.page}>
      <SiteHeader />
      <main id="main-content">
        <section className={styles.hero} aria-labelledby="location-title">
          <div className={styles.container}>
            <p className={styles.eyebrow}>회사소개 · 오시는 길</p>
            <h1 id="location-title" className={styles.heroTitle}>
              서촌 한옥에서
              <br />
              <span className={styles.accent}>만나요</span>
            </h1>
            <p className={styles.heroLead}>서울 종로구 서촌에 위치한 함께봄 스튜디오 오시는 길을 안내해 드립니다.</p>
          </div>
        </section>

        <AboutNav current="/about/location" />

        <section className={styles.section} aria-labelledby="location-map-title">
          <div className={`${styles.container} ${styles.locGrid}`}>
            <LocationMapWrapper className={styles.mapBox} />

            <div className={styles.locInfo}>
              <h2 id="location-map-title" className={styles.locTitle}>
                함께봄 스튜디오
              </h2>
              <dl className={styles.infoList}>
                <div>
                  <dt>주소</dt>
                  <dd>
                    {ADDRESS}
                    <span className={styles.infoSub}>우편번호 03044 · 서촌</span>
                  </dd>
                </div>
                <div>
                  <dt>운영 시간</dt>
                  <dd>평일 10:00 – 19:00</dd>
                </div>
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
              <div className={styles.locButtons}>
                <a
                  href={`https://map.kakao.com/link/map/${encodeURIComponent("함께봄")},${LAT},${LNG}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.btnPrimary}
                >
                  카카오맵에서 보기 <span className={styles.srOnly}>(새 창)</span>
                </a>
                <a
                  href={`https://map.naver.com/p/search/${encodeURIComponent("서울 종로구 효자로7길 10")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.btnGhost}
                >
                  네이버 지도에서 보기 <span className={styles.srOnly}>(새 창)</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
