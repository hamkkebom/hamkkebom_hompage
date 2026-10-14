import type { Metadata } from "next";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";

const TITLE = "크리에이터 모집 · 매칭설명회";
const DESCRIPTION =
  "AI 영상 크리에이터와 프로젝트 단위(프리랜서·위탁 제작)로 함께 일하고 함께 창업할 기회를 엽니다. 함께봄 크리에이터 매칭설명회 일정과 진행 과정을 확인하고 신청하세요.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "https://hamkkebom.com/join" },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: "함께봄",
    url: "https://hamkkebom.com/join",
    title: `${TITLE} | 함께봄`,
    description: DESCRIPTION,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "함께봄 크리에이터 모집 · 매칭설명회",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${TITLE} | 함께봄`,
    description: DESCRIPTION,
    images: ["/opengraph-image"],
  },
};

export default function JoinLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "홈", url: "https://hamkkebom.com" },
          { name: "크리에이터 모집", url: "https://hamkkebom.com/join" },
        ]}
      />
      {children}
    </>
  );
}
