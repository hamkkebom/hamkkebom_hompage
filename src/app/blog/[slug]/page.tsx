import Link from "next/link";
import type { Metadata } from "next";
import SiteHeader from "@/components/renewal/SiteHeader";
import SiteFooter from "@/components/renewal/SiteFooter";
import site from "@/components/renewal/site.module.css";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import { BLOG_POSTS, getBlogPostBySlug } from "@/data/blog-posts";
import { CATEGORY_LABELS, formatDate } from "../blogMeta";
import styles from "../blog.module.css";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    return { title: "글을 찾을 수 없습니다" };
  }

  return {
    title: post.title,
    description: post.description,
    keywords: post.keywords,
    alternates: { canonical: `https://hamkkebom.com/blog/${post.slug}` },
    openGraph: {
      title: `${post.title} | 함께봄 블로그`,
      description: post.description,
      type: "article",
      url: `https://hamkkebom.com/blog/${post.slug}`,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: ["함께봄"],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
    },
  };
}

type Block =
  | { kind: "h2"; text: string; id: string }
  | { kind: "ul"; items: string[] }
  | { kind: "p"; text: string };

/** 본문 문법: 빈 줄로 나눈 덩어리 — "## " 소제목, "- " 목록, 나머지는 문단 */
function parseContent(content: string): Block[] {
  let h = 0;
  return content.split("\n\n").map((chunk): Block => {
    if (chunk.startsWith("## ")) return { kind: "h2", text: chunk.slice(3), id: `section-${++h}` };
    if (chunk.startsWith("- ")) {
      return { kind: "ul", items: chunk.split("\n").filter((l) => l.startsWith("- ")).map((l) => l.slice(2)) };
    }
    return { kind: "p", text: chunk };
  });
}

/** "라이트 패키지 (15초 이내): 설명…" 처럼 짧은 이름표가 앞에 붙은 항목은 이름표를 굵게 */
function ListItem({ text }: { text: string }) {
  const i = text.indexOf(": ");
  if (i > 0 && i <= 30) {
    return (
      <li>
        <strong>{text.slice(0, i)}</strong>
        {text.slice(i)}
      </li>
    );
  }
  return <li>{text}</li>;
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    return (
      <div className={site.page}>
        <SiteHeader />
        <main id="main-content" className={styles.notFound}>
          <div className={styles.narrow}>
            <p className={styles.eyebrow}>블로그</p>
            <h1 className={styles.articleTitle}>글을 찾을 수 없습니다</h1>
            <Link href="/blog" className={styles.back}>
              ← 블로그로 돌아가기
            </Link>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: {
      "@type": "Organization",
      name: "함께봄",
      url: "https://hamkkebom.com",
    },
    publisher: {
      "@type": "Organization",
      name: "함께봄",
      url: "https://hamkkebom.com",
      logo: { "@type": "ImageObject", url: "https://hamkkebom.com/logo.png" },
    },
    mainEntityOfPage: `https://hamkkebom.com/blog/${post.slug}`,
    keywords: post.keywords.join(", "),
  };

  const blocks = parseContent(post.content);
  const headings = blocks.filter((b): b is Extract<Block, { kind: "h2" }> => b.kind === "h2");
  const category = CATEGORY_LABELS[post.category] ?? post.category;

  // 다른 글: 목록 순서에서 이 글 다음 세 편 (끝에 닿으면 처음으로 돌아간다)
  const index = BLOG_POSTS.findIndex((p) => p.slug === post.slug);
  const related = [1, 2, 3]
    .map((n) => BLOG_POSTS[(index + n) % BLOG_POSTS.length])
    .filter((p) => p.slug !== post.slug);

  return (
    <div className={site.page}>
      <BreadcrumbJsonLd
        items={[
          { name: "홈", url: "https://hamkkebom.com" },
          { name: "블로그", url: "https://hamkkebom.com/blog" },
          { name: post.title, url: `https://hamkkebom.com/blog/${post.slug}` },
        ]}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <div className={styles.progress} aria-hidden="true" />
      <SiteHeader />

      <main id="main-content">
        <article>
          <header className={styles.articleHead}>
            <div className={styles.narrow}>
              <nav aria-label="현재 위치">
                <ol className={styles.crumbs}>
                  <li>
                    <Link href="/">홈</Link>
                  </li>
                  <li>
                    <Link href="/blog">블로그</Link>
                  </li>
                  <li aria-current="page">{category}</li>
                </ol>
              </nav>
              <span className={styles.chip}>{category}</span>
              <h1 className={styles.articleTitle}>{post.title}</h1>
              <p className={styles.articleLead}>{post.description}</p>
              <p className={styles.byline}>
                <strong>함께봄</strong>
                <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                {post.updatedAt !== post.publishedAt && (
                  <span>
                    수정 <time dateTime={post.updatedAt}>{formatDate(post.updatedAt)}</time>
                  </span>
                )}
                <span>{post.readingTime} 분량</span>
              </p>
            </div>
          </header>

          <div className={styles.layout}>
            {headings.length > 1 && (
              <nav className={styles.toc} aria-labelledby="toc-label">
                <div className={styles.tocInner}>
                  <p id="toc-label" className={styles.tocLabel}>
                    이 글의 차례
                  </p>
                  <ol>
                    {headings.map((h) => (
                      <li key={h.id}>
                        <a href={`#${h.id}`}>{h.text}</a>
                      </li>
                    ))}
                  </ol>
                </div>
              </nav>
            )}

            <div className={styles.prose}>
              {blocks.map((b, i) => {
                if (b.kind === "h2") {
                  return (
                    <h2 key={i} id={b.id}>
                      {b.text}
                    </h2>
                  );
                }
                if (b.kind === "ul") {
                  return (
                    <ul key={i}>
                      {b.items.map((item, j) => (
                        <ListItem key={j} text={item} />
                      ))}
                    </ul>
                  );
                }
                return <p key={i}>{b.text}</p>;
              })}
            </div>

            <footer className={styles.articleFoot}>
              <ul className={styles.keywords} aria-label="키워드">
                {post.keywords.map((kw) => (
                  <li key={kw}>#{kw}</li>
                ))}
              </ul>

              <div className={styles.ctaCard}>
                <h2>프로젝트를 시작할 준비가 되셨나요?</h2>
                <p>함께봄 전문팀과 함께 브랜드의 가치를 영상으로 만들어 보세요.</p>
                <Link href="/contact" className={styles.ctaButton}>
                  무료 상담 신청하기 →
                </Link>
              </div>

              <Link href="/blog" className={styles.back}>
                ← 블로그 목록
              </Link>
            </footer>
          </div>
        </article>

        {related.length > 0 && (
          <section className={styles.related} aria-labelledby="related-title">
            <div className={site.container}>
              <div className={styles.relatedHead}>
                <div>
                  <p className={styles.eyebrow}>블로그</p>
                  <h2 id="related-title" className={styles.relatedTitle}>
                    다른 글 읽기
                  </h2>
                </div>
                <Link href="/blog" className={styles.link}>
                  전체 글 보기 →
                </Link>
              </div>
              <ul className={styles.grid}>
                {related.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/blog/${p.slug}`} className={styles.card}>
                      <span>
                        <span className={styles.chip}>{CATEGORY_LABELS[p.category] ?? p.category}</span>
                      </span>
                      <h3 className={styles.cardTitle}>{p.title}</h3>
                      <p className={styles.cardDesc}>{p.description}</p>
                      <p className={styles.meta}>
                        <time dateTime={p.publishedAt}>{formatDate(p.publishedAt)}</time>
                        <span>{p.readingTime} 분량</span>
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
