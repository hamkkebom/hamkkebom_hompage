import Link from "next/link";
import styles from "./about.module.css";

/* 회사소개 묶음(소개 · 조직도 · 오시는 길 · 회사 소개서) 사이를 오가는 탭. 서버 컴포넌트 — 현재 페이지는 props 로 받는다 */
const TABS = [
  { href: "/about/intro", label: "함께봄 소개" },
  { href: "/about/org", label: "조직도" },
  { href: "/about/location", label: "오시는 길" },
  { href: "/about", label: "회사 소개서" },
] as const;

export default function AboutNav({ current }: { current: (typeof TABS)[number]["href"] }) {
  return (
    <nav className={styles.subNav} aria-label="회사소개 메뉴">
      <ul className={styles.container}>
        {TABS.map((t) => (
          <li key={t.href}>
            <Link href={t.href} aria-current={t.href === current ? "page" : undefined}>
              {t.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
