import Link from "next/link";
import SiteHeader from "@/components/renewal/SiteHeader";
import SiteFooter from "@/components/renewal/SiteFooter";
import j from "@/components/join/join.module.css";
import ContactForm from "./ContactForm";
import styles from "./contact.module.css";

/* 폼 칸·입력 모양·완료 화면은 /join 신청 폼과 같은 스타일(join.module.css)을 쓴다 — 두 폼이 한 사이트처럼 보이게 */
export default function ContactPage() {
  return (
    <div className={j.page}>
      <SiteHeader />
      <main id="main-content">
        <section className={styles.hero} aria-labelledby="contact-title">
          <div className={`${j.container} ${styles.grid}`}>
            <div className={styles.head}>
              <p className={j.eyebrow}>문의하기</p>
              <h1 id="contact-title" className={styles.title}>
                무엇을 함께
                <br />
                <span className={j.accent}>만들어 볼까요?</span>
              </h1>
              <p className={styles.lead}>
                AI 영상 제작, 퍼포먼스 마케팅, AI 교육까지. 프로젝트 이야기를 남겨 주시면 24시간 이내에 답변드립니다.
                상담은 무료예요.
              </p>
            </div>

            {/* 모바일에서는 제목 → 폼 → 안내 순서 (폼을 먼저 만나게) */}
            <div className={styles.info}>
              <dl className={styles.facts}>
                <div>
                  <dt>답변</dt>
                  <dd>24시간 이내 회신</dd>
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
                <div>
                  <dt>찾아오시는 길</dt>
                  <dd>
                    서울 종로구 효자로7길 10
                    <span className={styles.factSub}>경복궁역 3번 출구에서 도보 약 10분 · 방문 상담은 사전 연락</span>
                    <Link href="/about/location" className={styles.factLink}>
                      오시는 길 보기
                    </Link>
                  </dd>
                </div>
              </dl>

              <ul className={styles.other} aria-label="다른 문의">
                <li>
                  <Link href="/join#apply">
                    <span className={styles.otherWho}>AI 영상 크리에이터라면</span>
                    <strong>매칭설명회 신청</strong>
                    <span aria-hidden="true">→</span>
                  </Link>
                </li>
                <li>
                  <Link href="/faq">
                    <span className={styles.otherWho}>먼저 궁금한 점이 있다면</span>
                    <strong>자주 묻는 질문</strong>
                    <span aria-hidden="true">→</span>
                  </Link>
                </li>
              </ul>
            </div>

            <div className={`${j.formCard} ${styles.formCard}`}>
              <h2 className={styles.formTitle}>프로젝트 문의</h2>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
