import Link from "next/link";
import SiteHeader from "@/components/renewal/SiteHeader";
import SiteFooter from "@/components/renewal/SiteFooter";
import site from "@/components/renewal/site.module.css";
import { MEDIA_POSTS, type MediaPost } from "@/data/media-posts";
import { BLOG_POSTS } from "@/data/blog-posts";
import { CATEGORY_LABELS as BLOG_CATEGORY_LABELS, formatDate } from "../blog/blogMeta";
import styles from "./media.module.css";

const categoryLabels: Record<string, string> = {
  exhibition: "전시회",
  press: "언론보도",
  review: "블로그 리뷰",
  event: "행사",
};

/* 원문 링크가 어디로 가는지 알 수 있게 출처 옆에 도메인을 적는다 */
const sourceDomains: Record<string, string> = {
  Facebook: "facebook.com",
  "Naver Blog": "blog.naver.com",
  Instagram: "instagram.com",
  YouTube: "youtube.com",
  연합뉴스: "yna.co.kr",
  동아일보: "donga.com",
  문화일보: "munhwa.com",
  월간조선: "monthly.chosun.com",
  재외동포신문: "dongponews.net",
  더쎈뉴스: "mhns.co.kr",
  코리아리포트: "koreareport.co.kr",
  비욘드포스트: "beyondpost.co.kr",
  국악신문: "kukak21.com",
  "네이트 뉴스": "news.nate.com",
  뉴스통: "newstong.co.kr",
  재외동포뉴스: "korean.net",
  와우투데이: "wowtoday.co.kr",
};

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** "2026-03-18" → ["3월 18일", "2026 · 수요일"] (요일은 UTC 로 계산해 서버 시간대와 무관하다) */
function dayLabel(iso: string): [string, string] {
  const [y, m, d] = iso.split("-").map(Number);
  const weekday = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return [`${m}월 ${d}일`, `${y} · ${weekday}요일`];
}

export default function MediaPage() {
  const posts = [...MEDIA_POSTS].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const days = posts.reduce<[string, MediaPost[]][]>((acc, p) => {
    const last = acc[acc.length - 1];
    if (last && last[0] === p.publishedAt) last[1].push(p);
    else acc.push([p.publishedAt, [p]]);
    return acc;
  }, []);
  const counts = Object.entries(
    posts.reduce<Record<string, number>>((acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + 1;
      return acc;
    }, {}),
  );
  const outlets = new Set(posts.map((p) => p.source)).size;
  const latestBlog = [...BLOG_POSTS].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 3);

  return (
    <div className={site.page}>
      <SiteHeader />
      <main id="main-content">
        <section className={styles.hero} aria-labelledby="media-title">
          <div className={`${site.container} ${styles.heroGrid}`}>
            <div>
              <p className={styles.eyebrow}>소식 · 보도자료</p>
              <h1 id="media-title" className={styles.heroTitle}>
                언론이 본 함께봄
              </h1>
              <p className={styles.heroLead}>
                함께봄의 언론 보도, 전시 소식, 블로그 리뷰 등 다양한 보도자료를 한눈에 확인하세요.
              </p>
              {posts.length > 0 && (
                <dl className={styles.stats}>
                  <div>
                    <dt>전체 보도</dt>
                    <dd>{posts.length}</dd>
                  </div>
                  <div>
                    <dt>보도한 매체</dt>
                    <dd>{outlets}</dd>
                  </div>
                  {counts.length > 1 &&
                    counts.map(([cat, n]) => (
                      <div key={cat}>
                        <dt>{categoryLabels[cat] ?? cat}</dt>
                        <dd>{n}</dd>
                      </div>
                    ))}
                </dl>
              )}
            </div>
            <figure className={styles.heroMedia}>
              {/* 분위기용 한옥 사진 — 정보가 없어 대체 텍스트를 비운다 */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/renewal/hanok-wall.webp" alt="" width={389} height={1081} />
            </figure>
          </div>
        </section>

        <section className={styles.list} aria-labelledby="press-list-title">
          <div className={site.container}>
            <div className={styles.listHead}>
              <h2 id="press-list-title" className={styles.listTitle}>
                보도 기사
              </h2>
              <span className={styles.listNote}>최신순 · 원문은 새 창에서 열립니다</span>
            </div>

            {posts.length === 0 ? (
              <p className={styles.empty}>아직 등록된 보도자료가 없습니다.</p>
            ) : (
              days.map(([date, items]) => {
                const [day, sub] = dayLabel(date);
                return (
                  <section key={date} className={styles.day} aria-label={formatDate(date)}>
                    <div>
                      <div className={styles.dayInner}>
                        <h3 className={styles.dayLabel}>
                          <time dateTime={date}>{day}</time>
                          <span>{sub}</span>
                        </h3>
                      </div>
                    </div>
                    <ul className={styles.items}>
                      {items.map((post) => (
                        <li key={post.id}>
                          <a href={post.sourceUrl} target="_blank" rel="noopener noreferrer" className={styles.item}>
                            <p className={styles.source}>
                              <span className={styles.dot} style={{ background: post.sourceColor }} aria-hidden="true" />
                              {post.source}
                              {sourceDomains[post.source] && (
                                <span className={styles.domain}>{sourceDomains[post.source]}</span>
                              )}
                              {counts.length > 1 && (
                                <span className={styles.domain}>· {categoryLabels[post.category] ?? post.category}</span>
                              )}
                            </p>
                            <h4 className={styles.itemTitle}>{post.title}</h4>
                            <p className={styles.itemDesc}>{post.description}</p>
                            <span className={styles.out}>
                              원문 보기 <span aria-hidden="true">↗</span>
                              <span className={site.srOnly}>(새 창)</span>
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })
            )}
          </div>
        </section>

        {latestBlog.length > 0 && (
          <section className={styles.blog} aria-labelledby="media-blog-title">
            <div className={site.container}>
              <div className={styles.blogHead}>
                <div>
                  <p className={styles.eyebrow}>블로그</p>
                  <h2 id="media-blog-title" className={styles.blogTitle}>
                    AI 영상 제작 · 마케팅 인사이트
                  </h2>
                  <p className={styles.blogLead}>함께봄이 직접 쓰는 가이드와 실전 노하우.</p>
                </div>
                <Link href="/blog" className={styles.link}>
                  블로그 전체 보기 →
                </Link>
              </div>
              <ul className={styles.cards}>
                {latestBlog.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/blog/${p.slug}`} className={styles.card}>
                      <span className={styles.chip}>{BLOG_CATEGORY_LABELS[p.category] ?? p.category}</span>
                      <h3 className={styles.cardTitle}>{p.title}</h3>
                      <p className={styles.cardMeta}>
                        <time dateTime={p.publishedAt}>{formatDate(p.publishedAt)}</time> · {p.readingTime} 분량
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
