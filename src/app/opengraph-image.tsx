import { ImageResponse } from "next/og";
import { BUSINESSES, STORY_NAME } from "@/components/renewal/storyData";

export const alt = `함께봄 | 사람이 모이면, 봄이 됩니다 — ${STORY_NAME}: ${BUSINESSES.map((b) => b.short).join(" · ")}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/* 사이트 글꼴(Pretendard)의 굵기별 파일을 받아 넘긴다 — 글꼴을 주지 않으면 Satori 가 보통 굵기 한글 글꼴로 대신해
   「함께봄」·사업 줄이 가늘게 나온다. 받지 못하면(오프라인 빌드 등) 예전처럼 기본 글꼴로 그린다 */
const PRETENDARD = "https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/static/woff/Pretendard-";
const WEIGHTS = [
  { file: "Regular", weight: 400 },
  { file: "Bold", weight: 700 },
  { file: "ExtraBold", weight: 800 },
] as const;

async function loadFonts() {
  const got = await Promise.all(
    WEIGHTS.map(async ({ file, weight }) => {
      try {
        const res = await fetch(`${PRETENDARD}${file}.woff`);
        if (!res.ok) return null;
        return { name: "Pretendard", data: await res.arrayBuffer(), weight, style: "normal" as const };
      } catch {
        return null;
      }
    }),
  );
  return got.filter((f): f is NonNullable<typeof f> => f !== null);
}

export default async function Image() {
  const fonts = await loadFonts();
  const family = fonts.length ? "Pretendard" : "sans-serif";
  return new ImageResponse(
    (
      <div
        style={{
          background: "#17140f",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          padding: "80px 100px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Spring accent bar — left side */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: "6px",
            background: "#f2a12e",
          }}
        />

        {/* Background glow */}
        <div
          style={{
            position: "absolute",
            top: "-100px",
            left: "600px",
            width: "700px",
            height: "700px",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(242,161,46,0.12) 0%, transparent 70%)",
          }}
        />

        {/* Brand name */}
        <div
          style={{
            fontSize: 96,
            fontWeight: 800,
            color: "#ffffff",
            letterSpacing: "-0.04em",
            lineHeight: 1,
            marginBottom: 24,
            fontFamily: family,
          }}
        >
          함께봄
        </div>

        {/* Tagline */}
        <div
          style={{
            fontSize: 36,
            color: "rgba(255,255,255,0.65)",
            letterSpacing: "-0.01em",
            marginBottom: 44,
            fontFamily: family,
          }}
        >
          사람이 모이면, 봄이 됩니다
        </div>

        {/* Spring divider */}
        <div
          style={{
            width: "60px",
            height: "3px",
            background: "#f2a12e",
            marginBottom: 30,
          }}
        />

        {/* 함께봄의 네 가지 사업 */}
        <div
          style={{
            fontSize: 20,
            fontWeight: 700,
            color: "#f2a12e",
            letterSpacing: "0.01em",
            marginBottom: 12,
            fontFamily: family,
          }}
        >
          {STORY_NAME}
        </div>
        <div
          style={{
            fontSize: 34,
            fontWeight: 700,
            color: "rgba(255,255,255,0.9)",
            letterSpacing: "-0.02em",
            fontFamily: family,
          }}
        >
          {BUSINESSES.map((b) => b.short).join(" · ")}
        </div>

        {/* Domain */}
        <div
          style={{
            position: "absolute",
            left: 100,
            bottom: 56,
            fontSize: 20,
            color: "rgba(255,255,255,0.35)",
            letterSpacing: "0.08em",
            fontFamily: family,
          }}
        >
          hamkkebom.com
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined }
  );
}
