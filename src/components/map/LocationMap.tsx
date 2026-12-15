"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

/* 지도만 그린다 — 제목·주소·길찾기 버튼은 감싸는 페이지(/about/location)가 맡는다 */
const HQ = { lat: 37.5786908, lng: 126.9731271, title: "함께봄" };

export default function LocationMap({ className }: { className?: string }) {
  const mapDivRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!mapDivRef.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const map = new maplibregl.Map({
      container: mapDivRef.current,
      // 무료 밝은 타일 (API 키 불필요) — 리뉴얼 종이색 바탕에 맞춘다
      style: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
      center: [HQ.lng, HQ.lat],
      zoom: reduce ? 16.5 : 11,
      // 페이지 스크롤이 지도에 붙잡히지 않게: 휠은 Ctrl/⌘ 와 함께, 터치는 두 손가락으로 움직인다
      cooperativeGestures: true,
      attributionControl: { compact: true },
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");

    const markerEl = document.createElement("div");
    markerEl.setAttribute("aria-hidden", "true");
    markerEl.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center">
        <div style="background:#17140f;color:#fff;padding:8px 14px;border-radius:999px;font:700 14px/1 Pretendard,sans-serif;margin-bottom:10px;white-space:nowrap;box-shadow:0 10px 24px -10px rgba(23,20,15,.6)">
          함께<span style="color:#f2a12e">봄</span>
        </div>
        <div style="width:18px;height:18px;background:#f2a12e;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 6px rgba(242,161,46,.28)"></div>
      </div>`;
    new maplibregl.Marker({ element: markerEl, anchor: "bottom" }).setLngLat([HQ.lng, HQ.lat]).addTo(map);

    let timer: ReturnType<typeof setTimeout> | undefined;
    map.on("load", () => {
      setLoaded(true);
      if (reduce) return;
      // 서울 전체에서 서촌으로 천천히 다가간다
      timer = setTimeout(() => {
        map.flyTo({ center: [HQ.lng, HQ.lat], zoom: 16.5, pitch: 45, bearing: -20, duration: 4000, essential: false });
      }, 400);
    });

    return () => {
      clearTimeout(timer);
      map.remove();
    };
  }, []);

  return (
    <div className={className} style={{ position: "relative" }}>
      {!loaded && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 1,
            display: "grid",
            placeItems: "center",
            background: "#f4efe5",
            color: "#5f5a52",
            fontSize: 15,
            fontWeight: 600,
          }}
        >
          지도를 불러오는 중…
        </div>
      )}
      <div
        ref={mapDivRef}
        role="region"
        aria-label="함께봄 위치 지도 — 서울 종로구 효자로7길 10"
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
}
