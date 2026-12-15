import Link from "next/link";
import SiteHeader from "@/components/renewal/SiteHeader";
import SiteFooter from "@/components/renewal/SiteFooter";
import site from "@/components/renewal/site.module.css";
import { BLOG_POSTS } from "@/data/blog-posts";
import { CATEGORY_LABELS, formatDate } from "./blogMeta";
import styles from "./blog.module.css";

export default function BlogIndexPage() {
  const posts = [...BLOG_POSTS].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const [latest, ...rest] = posts;
  const counts = Object.entries(
    posts.reduce<Record<string, number>>((acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + 1;
      return acc;
    }, {}),
  );

  return (
    <div className={site.page}>
      <SiteHeader />
      <main id="main-content">
        <section className={styles.hero} aria-labelledby="blog-title">
          <div className={site.container}>
            <p className={styles.eyebrow}>블로그 · Blog &amp; Insights</p>
            <h1 id="blog-title" className={styles.heroTitle}>
              AI 영상 제작 · 마케팅 인사이트
            </h1>
            <p className={styles.heroLead}>
              AI 영상 제작, 퍼포먼스 마케팅, 브랜딩에 대한 전문 가이드와 실전 노하우를 공유합니다.
            </p>
            <ul className={styles.counts} aria-label="분류별 글 수">
              <li>
                전체<strong>{posts.length}</strong>
              </li>
              {counts.map(([cat, n]) => (
                <li key={cat}>
                  {CATEGORY_LABELS[cat] ?? cat}
                  <strong>{n}</strong>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.listSection} aria-label="블로그 글 목록">
          <div className={site.container}>
            {latest && (
              <Link href={`/blog/${latest.slug}`} className={styles.featured}>
                <div>
                  <p className={styles.featuredLabel}>
                    <span className={styles.chipDark}>{CATEGORY_LABELS[latest.category] ?? latest.category}</span>
                    최신 글
                  </p>
                  <h2 className={styles.featuredTitle}>{latest.title}</h2>
                </div>
                <div>
                  <p className={styles.featuredDesc}>{latest.description}</p>
                  <p className={styles.meta}>
                    <time dateTime={latest.publishedAt}>{formatDate(latest.publishedAt)}</time>
                    <span>{latest.readingTime} 분량</span>
                  </p>
                  <span className={styles.featuredMore} aria-hidden="true">
                    읽기 →
                  </span>
                </div>
              </Link>
            )}

            {rest.length > 0 && (
              <>
                <div className={styles.gridHead}>
                  <h2 className={styles.gridTitle}>모든 글</h2>
                  <span className={styles.gridCount}>{rest.length}편</span>
                </div>
                <ul className={styles.grid}>
                  {rest.map((post) => (
                    <li key={post.slug}>
                      <Link href={`/blog/${post.slug}`} className={styles.card}>
                        <span>
                          <span className={styles.chip}>{CATEGORY_LABELS[post.category] ?? post.category}</span>
                        </span>
                        <h3 className={styles.cardTitle}>{post.title}</h3>
                        <p className={styles.cardDesc}>{post.description}</p>
                        <p className={styles.meta}>
                          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                          <span>{post.readingTime} 분량</span>
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>

        <section className={site.ctaBand}>
          <div className={site.container}>
            <h2>프로젝트를 시작할 준비가 되셨나요?</h2>
            <p>함께봄 전문팀과 함께 브랜드의 가치를 영상으로 만들어 보세요.</p>
            <div className={site.ctaRow}>
              <Link href="/contact" className={site.ctaLight}>
                무료 상담 신청하기
              </Link>
              <Link href="/media" className={site.ctaOutline}>
                함께봄 소식 보기
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
