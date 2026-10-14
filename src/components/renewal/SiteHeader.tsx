"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { NAV } from "./nav";
import styles from "./site.module.css";

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  /* 헤더 링크는 화면에 보이자마자 미리 받지 않는다 — 첫 화면(하이드레이션·첫 연출)과 대역폭을 다투며, 다른 페이지의 CSS 를
     preload 해 두고 쓰지 않는 경고가 난다. 대신 가리키거나 누르기 시작하거나 포커스가 오면(이동할 뜻이 보이면) 그때 미리 받는다 */
  const intent = (href: string) => {
    const warm = () => router.prefetch(href);
    return { prefetch: false as const, onMouseEnter: warm, onTouchStart: warm, onFocus: warm };
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    // data-site-header: 홈의 스크롤 이야기가 이 헤더에만 data-story(on · dark · end)를 단다 — <html> 전체를 다시 계산하지 않게
    <header className={`${styles.header} ${scrolled ? styles.headerScrolled : ""}`} data-site-header>
      <div className={styles.headerInner}>
        <Link href="/" className={styles.logo} aria-label="함께봄 홈" {...intent("/")}>
          함께<span>봄</span>
        </Link>

        <nav className={styles.nav} aria-label="주 메뉴">
          {NAV.map((item) => (
            <Link key={item.label} href={item.href} {...intent(item.href)}>
              {item.label}
            </Link>
          ))}
        </nav>

        <Link href="/contact" className={styles.headerCta} {...intent("/contact")}>
          문의하기
        </Link>

        <button
          type="button"
          className={styles.menuButton}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className={styles.srOnly}>{open ? "메뉴 닫기" : "메뉴 열기"}</span>
          <span className={styles.menuBar} />
          <span className={styles.menuBar} />
        </button>
      </div>

      {open && (
        <nav id="mobile-menu" className={styles.mobileNav} aria-label="모바일 메뉴">
          {NAV.map((item) => (
            <Link key={item.label} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
          <Link href="/contact" className={styles.mobileCta} onClick={() => setOpen(false)}>
            문의하기
          </Link>
        </nav>
      )}
    </header>
  );
}
