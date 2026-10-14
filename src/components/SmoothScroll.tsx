"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let current: Lenis | null = null;

/** 현재 Lenis 인스턴스 (움직임 줄이기 설정이면 null — 기본 스크롤을 쓴다) */
export function getLenis() {
    return current;
}

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
    useEffect(() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
        let stop: (() => void) | null = null;

        const start = () => {
            const isMobile = window.innerWidth <= 768;
            // ?feel=a — 예전 값(데스크톱 1.5초 · 작은 창 휠 1.5배)으로 나란히 비교 (홈 손맛 spec §4.2)
            const legacy = new URLSearchParams(window.location.search).get("feel") === "a";

            const lenis = new Lenis({
                // 데스크톱 1.2초(같은 expo 곡선): 무게는 그대로, 반응은 더 또렷하게. 작은 창은 1.0초 그대로
                duration: isMobile ? 1.0 : legacy ? 1.5 : 1.2,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                orientation: "vertical",
                gestureOrientation: "vertical",
                smoothWheel: true,
                // 1.5배는 작은 창의 휠에만 걸려 지나치게 빨랐다 — 1 로 통일
                wheelMultiplier: isMobile && legacy ? 1.5 : 1,
                // inert: syncTouch=false → native touch (lenis.mjs onVirtualScroll). Do NOT enable syncTouch.
                touchMultiplier: isMobile ? 5 : 2,
                // 고정 헤더(68px) 아래로 앵커 이동. nav 표시: 이동 중에는 홈 이야기의 속도 반응·충격이 울리지 않는다
                anchors: { offset: -68, userData: { nav: true } },
            });
            current = lenis;
            if (process.env.NODE_ENV !== "production") (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

            // ★ 핵심: Lenis 스크롤 이벤트를 GSAP ScrollTrigger에 전달 ★
            lenis.on("scroll", ScrollTrigger.update);

            // ★ 핵심: GSAP ticker에 Lenis의 raf loop을 연결 ★
            // 맨 앞에(prioritize) 둔다: 한 틱 안에서 Lenis 가 먼저 스크롤 위치를 쓰고(window.scrollTo) → ScrollTrigger 가 읽은 뒤 →
            // GSAP 가 타임라인을 그린다(스타일 쓰기). 순서가 거꾸로면 방금 쓴 스타일 때문에 scrollTo 가 매 프레임 강제 레이아웃을 일으킨다
            const tick = (time: number) => {
                lenis.raf(time * 1000); // GSAP ticker는 초 단위, Lenis는 밀리초 단위
            };
            gsap.ticker.add(tick, false, true);
            gsap.ticker.lagSmoothing(0); // Lag smoothing 비활성화로 더 정확한 동기화

            return () => {
                gsap.ticker.remove(tick);
                lenis.destroy();
                if (current === lenis) current = null;
                if (process.env.NODE_ENV !== "production") delete (window as unknown as { __lenis?: Lenis }).__lenis;
            };
        };

        // 움직임 줄이기: 부드러운 스크롤도 끈다 — 사용 중에 설정을 바꿔도 따라간다
        const apply = () => {
            if (reduce.matches) {
                stop?.();
                stop = null;
            } else if (!stop) {
                stop = start();
            }
        };
        apply();
        reduce.addEventListener("change", apply);

        return () => {
            reduce.removeEventListener("change", apply);
            stop?.();
            stop = null;
        };
    }, []);

    return <>{children}</>;
}
