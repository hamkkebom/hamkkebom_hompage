/* 날짜에 따라 바뀌는 홈 문구 — 서버(page.tsx)가 요청·재검증 때 서울 기준 오늘(todayInSeoul)로 한 번 계산해 props 로 내려 준다.
   렌더 중에 Date 를 읽지 않으므로 SSR 과 하이드레이션이 늘 같다. */

/** 별님 매칭설명회 기본 일정 (시간·장소는 신청 후 개별 안내).
    홈은 /join 과 같은 briefing_sessions 표(열린 일정 · 오늘 이후)에서 일정을 읽는다 — 이 목록은 그 표를 읽지 못할 때만 쓰는 대신값이다.
    표의 일정을 바꾸면 이 목록도 같게 맞춰 둔다 (2026-10-10 기준 표: 10/23 · 10/30 · 11/6) */
const BRIEFING_SESSIONS = ["2026-10-23", "2026-10-30", "2026-11-06"] as const;

/** "2026-10-23" → "10/23" (앞자리 0 없이) */
export function sessionLabel(isoDate: string): string {
  const [, m, d] = isoDate.split("-").map(Number);
  return m && d ? `${m}/${d}` : isoDate;
}

/** 오늘("YYYY-MM-DD", 서울) 이후의 기본 일정 날짜 라벨 — 당일까지는 보인다 */
export function upcomingBriefingDates(today: string): string[] {
  return BRIEFING_SESSIONS.filter((on) => on >= today).map(sessionLabel);
}

/** 다가오는 일정이 하나도 없을 때 날짜 줄에 놓는 문구 */
export const BRIEFING_NONE = "다음 일정 준비 중";

/** 헐버트 사진전 「고종의 밀사, 조선을 담다」 마지막 날 — 이 날이 지나면 「운영 중」이라 쓰지 않는다 */
const PHOTO_SHOW_END = "2026-11-30";

/** 사진전이 아직 열려 있는지 (마지막 날 당일까지 true) — #business 문화사업 카드의 「운영 중」 ↔ (11.30 이후) 「2026 전시」 */
export function photoShowLive(today: string): boolean {
  return today <= PHOTO_SHOW_END;
}
