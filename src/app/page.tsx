import SmoothScroll from "@/components/SmoothScroll";
import SiteHeader from "@/components/renewal/SiteHeader";
import ScrollStory from "@/components/renewal/ScrollStory";
import HomeSections from "@/components/renewal/HomeSections";
import SiteFooter from "@/components/renewal/SiteFooter";
import { photoShowLive, sessionLabel, upcomingBriefingDates } from "@/components/renewal/schedule";
import { todayInSeoul } from "@/lib/briefing";
import { createPublicClient } from "@/lib/supabase/public";
import styles from "@/components/renewal/site.module.css";

/* 날짜에 따라 바뀌는 문구(지난 매칭설명회 날짜 숨김 · 사진전 운영 표기)는 서버에서 서울 기준 오늘로 계산해 props 로 내려 준다.
   5분마다 다시 만든다(ISR) — 자정이 지나 지난 날짜가 사라지기까지 길어야 5분(설명회는 낮·저녁 행사, 사진전 끝은 날짜 경계라 충분하다).
   요청마다 서버 렌더(force-dynamic)를 하지 않아 첫 페이지가 CDN 캐시에서 바로 나간다. 클라이언트는 props 로만 그려 SSR 과 늘 같다 */
export const revalidate = 300;

/** 공개 일정은 /join 과 같은 곳(briefing_sessions: 열려 있고 오늘 이후)에서 읽는다 — 관리자가 일정을 닫거나 옮기면 두 페이지가 함께 바뀐다.
    읽지 못하면(환경 변수 없음 · 네트워크 · 1.5초 넘김) schedule.ts 의 기본 일정으로 대신한다 */
async function getBriefingDates(today: string): Promise<string[]> {
  try {
    const query = createPublicClient()
      .from("briefing_sessions")
      .select("starts_on")
      .eq("is_open", true)
      .gte("starts_on", today)
      .order("starts_on", { ascending: true });
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), 1500);
    });
    const res = await Promise.race([query, timeout]).finally(() => clearTimeout(timer));
    if (!res || res.error || !res.data) return upcomingBriefingDates(today);
    return res.data.map((s) => sessionLabel(s.starts_on));
  } catch {
    return upcomingBriefingDates(today);
  }
}

export default async function Home() {
  // 서버에서 한 번만 읽는다 — 클라이언트 렌더는 이 값을 props 로 받아 SSR 과 똑같이 그린다
  const today = todayInSeoul();
  const briefingDates = await getBriefingDates(today);
  const photoLive = photoShowLive(today);

  return (
    <div className={styles.page}>
      <SiteHeader />
      <SmoothScroll>
        <main id="main-content">
          <ScrollStory briefingDates={briefingDates} photoLive={photoLive} />
          <HomeSections briefingDates={briefingDates} photoLive={photoLive} />
        </main>
        <SiteFooter />
      </SmoothScroll>
    </div>
  );
}
