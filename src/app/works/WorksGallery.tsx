"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { CATEGORIES, WORKS, kindOf, type Work, type WorkCategory } from "./videos";
import styles from "./works.module.css";

type Filter = "전체" | WorkCategory;

const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
const thumb = (id: string, size: "hqdefault" | "maxresdefault") => `https://img.youtube.com/vi/${id}/${size}.jpg`;

export default function WorksGallery() {
  const [filter, setFilter] = useState<Filter>("전체");
  const [openId, setOpenId] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const list = filter === "전체" ? WORKS : WORKS.filter((w) => w.category === filter);
  const index = list.findIndex((w) => w.id === openId);
  const current: Work | undefined = list[index];
  const desc = filter === "전체" ? "함께봄이 AI 음원과 영상으로 만든 작품을 모두 모았습니다." : CATEGORIES.find((c) => c.name === filter)!.desc;

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (openId && !d.open) d.showModal();
    if (!openId && d.open) d.close();
  }, [openId]);

  // 새 탭·가운데 클릭은 유튜브로 그대로 보내고, 보통 클릭만 페이지 안에서 연다
  const open = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    returnFocus.current = e.currentTarget;
    setOpenId(id);
  };

  const step = (by: number) => setOpenId(list[(index + by + list.length) % list.length].id);

  return (
    <section id="gallery" className={`${styles.gallery} ${styles.anchor}`} aria-labelledby="works-gallery-title">
      <div className={styles.container}>
        <header className={styles.galleryHead}>
          <div>
            <p className={styles.eyebrow}>작품 모아 보기</p>
            <h2 id="works-gallery-title" className={styles.sectionTitle}>
              함께 만든 영상
            </h2>
          </div>
          <p className={styles.galleryDesc} aria-live="polite">
            <strong>{list.length}편</strong> · {desc}
          </p>
        </header>

        <div className={styles.filterBar}>
          <div className={styles.filters} role="group" aria-label="분야로 거르기">
            {(["전체", ...CATEGORIES.map((c) => c.name)] as Filter[]).map((f) => {
              const count = f === "전체" ? WORKS.length : WORKS.filter((w) => w.category === f).length;
              return (
                <button
                  key={f}
                  type="button"
                  className={styles.filter}
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                >
                  {f}
                  <span className={styles.filterCount}>{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <ul className={styles.grid}>
          {list.map((w, i) => (
            <li key={w.id} className={`${styles.cell} ${filter === "전체" && i === 0 ? styles.cellFeature : ""}`}>
              <a href={watchUrl(w.id)} target="_blank" rel="noopener noreferrer" className={styles.card} onClick={(e) => open(e, w.id)}>
                <span className={styles.thumb}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumb(w.id, "hqdefault")}
                    srcSet={`${thumb(w.id, "hqdefault")} 480w, ${thumb(w.id, "maxresdefault")} 1280w`}
                    sizes={filter === "전체" && i === 0 ? "(max-width: 767px) 100vw, 66vw" : "(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 400px"}
                    alt=""
                    loading={i < 3 ? "eager" : "lazy"}
                    decoding="async"
                  />
                  <span className={styles.play} aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18">
                      <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
                    </svg>
                  </span>
                </span>
                <span className={styles.cardMeta}>
                  <span className={styles.kind}>{w.series ? `${w.series} · ${kindOf(w.category)}` : kindOf(w.category)}</span>
                  <span className={styles.cardTitle}>{w.title}</span>
                  {w.client && <span className={styles.client}>{w.client}</span>}
                  {filter === "전체" && i === 0 && (
                    <span className={styles.featureDesc}>{CATEGORIES.find((c) => c.name === w.category)!.desc}</span>
                  )}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={dialogRef}
        className={styles.player}
        aria-labelledby="works-player-title"
        onClose={() => {
          setOpenId(null);
          returnFocus.current?.focus();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpenId(null); // 바깥(배경) 누르면 닫기
        }}
      >
        {current && (
          <div className={styles.playerInner}>
            {/* 맨 앞에 두어 열릴 때 포커스가 여기로 온다 */}
            <button type="button" className={styles.playerClose} onClick={() => setOpenId(null)}>
              <span className={styles.srOnly}>닫기</span>
              <span aria-hidden="true">×</span>
            </button>
            <div className={styles.playerFrame}>
              <iframe
                key={current.id}
                src={`https://www.youtube-nocookie.com/embed/${current.id}?autoplay=1&rel=0`}
                title={`${current.title} — 유튜브 영상`}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            </div>
            <div className={styles.playerInfo}>
              <div>
                <p className={styles.playerKind}>
                  {current.series ? `${current.series} · ` : ""}
                  {kindOf(current.category)}
                  {current.client ? ` · ${current.client}` : ""}
                </p>
                <h3 id="works-player-title" className={styles.playerTitle}>
                  {current.title}
                </h3>
              </div>
              <div className={styles.playerActions}>
                <a href={watchUrl(current.id)} target="_blank" rel="noopener noreferrer" className={styles.playerLink}>
                  유튜브에서 보기 <span aria-hidden="true">↗</span>
                </a>
                {list.length > 1 && (
                  <>
                    <button type="button" className={styles.playerNav} onClick={() => step(-1)} aria-label="이전 영상">
                      ←
                    </button>
                    <span className={styles.playerCount}>
                      {index + 1} / {list.length}
                    </span>
                    <button type="button" className={styles.playerNav} onClick={() => step(1)} aria-label="다음 영상">
                      →
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
