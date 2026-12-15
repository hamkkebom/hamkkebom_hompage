export const CATEGORY_LABELS: Record<string, string> = {
  guide: "가이드",
  insight: "인사이트",
  "case-study": "성공 사례",
  comparison: "비교 분석",
};

/** "2026-03-01" → "2026년 3월 1일" — 문자열을 그대로 읽어 서버 시간대와 무관하게 같은 날짜를 낸다 */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${y}년 ${m}월 ${d}일`;
}
