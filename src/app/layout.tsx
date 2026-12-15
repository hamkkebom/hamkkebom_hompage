import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

/* 글꼴: 브랜드 글꼴은 Pretendard 하나다 (아래 <link> 의 jsDelivr 동적 서브셋).
   예전 next/font/google(Noto Sans KR · Outfit · Noto Serif KR)은 쓰지 않는다 — Turbopack 개발 서버의
   「next/font/google queries have exactly one entry」 오류 원인이었고, 홈은 Pretendard 만 쓴다.
   다른 페이지가 참조하는 --font-noto-kr / --font-outfit 은 globals.css 에서 Pretendard 스택으로 정의한다. */

/* 함께봄의 네 가지 사업 — 사업 이름(일반어) 옆에 대표 프로젝트(고유명사)를 붙여 검색에 걸리게 한다 */
const BUSINESS_LINE =
  "문화사업(헐버트 프로젝트) · 공모전사업(꿈꾸는 아리랑 AI 영상 공모전) · AI 콘텐츠사업(AI 영상 · 홈페이지 · 마케팅 제작, AI 개발 · 영상제작 교육) · 일자리창출사업(AI 영상 크리에이터 매칭설명회)";

const SITE_DESCRIPTION = `사람이 모이면, 봄이 됩니다. 함께봄은 ${BUSINESS_LINE}으로 사람을 모읍니다.`;

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "함께봄",
  url: "https://hamkkebom.com",
  logo: "https://hamkkebom.com/logo.png",
  description: `사람이 모이는 곳, 함께봄. ${BUSINESS_LINE} — 네 가지 사업으로 사람을 모읍니다.`,
  email: "info@hamkkebom.com",
  telephone: "+82-10-4493-4413",
  sameAs: [
    "https://www.instagram.com/hamkkebom_official",
    "https://www.youtube.com/@hamkkessong",
    "https://hamkkebom.kr",
  ],
  address: {
    "@type": "PostalAddress",
    streetAddress: "효자로7길 10 1층",
    addressLocality: "종로구",
    addressRegion: "서울특별시",
    addressCountry: "KR",
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "함께봄",
  url: "https://hamkkebom.com",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://hamkkebom.com"),
  title: {
    template: "%s | 함께봄",
    default: "함께봄 | 사람이 모이면, 봄이 됩니다",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "함께봄",
    "헐버트 프로젝트",
    "헐버트 사진전",
    "아리랑 전시",
    "꿈꾸는 아리랑",
    "AI 영상 공모전",
    "AI꿈",
    "AI 영상 제작",
    "AI 홈페이지 제작",
    "AI 마케팅",
    "AI 교육",
    "AI 개발 교육",
    "AI 영상제작 교육",
    "별님",
    "매칭설명회",
    "AI 영상 크리에이터",
    "노래광고영상",
  ],
  authors: [{ name: "함께봄", url: "https://hamkkebom.com" }],
  creator: "함께봄",
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: "https://hamkkebom.com",
    siteName: "함께봄",
    title: "함께봄 | 사람이 모이면, 봄이 됩니다",
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "함께봄 — 사람이 모이면, 봄이 됩니다",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "함께봄 | 사람이 모이면, 봄이 됩니다",
    description: SITE_DESCRIPTION,
    images: ["/opengraph-image"],
    site: "@hamkkebom_official",
  },
  alternates: {
    canonical: "https://hamkkebom.com",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION,
    other: {
      "naver-site-verification": ["cc5029b2a4ab2c6cda70d3520165c6338db2c2d7"],
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <noscript>
          {/* 추적 픽셀(1×1, 보이지 않음) — next/image 대상이 아니다 */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt=""
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=3886881221608564&ev=PageView&noscript=1"
          />
        </noscript>
      </head>
      <body className="antialiased">
        <a href="#main-content" className="skip-to-content">본문으로 건너뛰기</a>
        {GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}',{page_path:window.location.pathname});`}
            </Script>
          </>
        )}
        {children}
        {/* Meta Pixel — 첫 화면(하이드레이션·워드마크 연출)과 메인 스레드를 다투지 않게 load 뒤 한가할 때 붙인다 */}
        <Script id="meta-pixel" strategy="lazyOnload">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','3886881221608564');fbq('track','PageView');`}
        </Script>
      </body>
    </html>
  );
}
