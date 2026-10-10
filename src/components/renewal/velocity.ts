/* 속도 신호 — 순수 계산만 (DOM·gsap 없음). spec §1.2
   유일한 원천은 「보이는」 재생 위치 tl.time() 의 dt 정규화 미분이다 (Lenis 부드러움·네이티브 관성·scrub 를 이미 거친 값). */

export const sstep = (a: number, b: number, x: number) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

/** 프레임 속도와 무관한 지수 이동 평균 */
export const ema = (cur: number, x: number, dt: number, tau: number) => cur + (x - cur) * (1 - Math.exp(-dt / tau));

export type Spring = { x: number; v: number; w: number; z: number };
export const spring = (w: number, z: number): Spring => ({ x: 0, v: 0, w, z });

/** 한 프레임 동안 목표가 일정하다고 보고 스프링을 dt 만큼 진행한다.
    감쇠가 1 보다 작으면(모든 손맛 스프링) 닫힌 해로 정확히 적분한다 — 60/90/120Hz 에서 같은 곡선, 킥의 정점도 식 그대로
    (반암시적 오일러는 킥 직후 첫 하위 단계의 감쇠 때문에 1/120 과 1/180 단계 사이에서 정점이 3–4% 달랐다).
    ζ ≥ 1 이면 반암시적 오일러, 하위 단계 h ≤ 1/120 s */
export function stepSpring(s: Spring, target: number, dt: number) {
  if (dt <= 0) return;
  if (s.z < 1) {
    const zw = s.z * s.w,
      wd = s.w * Math.sqrt(1 - s.z * s.z);
    const A = s.x - target,
      B = (s.v + zw * A) / wd;
    const e = Math.exp(-zw * dt),
      c = Math.cos(wd * dt),
      sn = Math.sin(wd * dt);
    s.x = target + e * (A * c + B * sn);
    s.v = e * ((B * wd - zw * A) * c - (A * wd + zw * B) * sn);
    return;
  }
  const n = Math.max(1, Math.ceil(dt * 120)),
    h = dt / n,
    k = s.w * s.w,
    c = 2 * s.z * s.w;
  for (let i = 0; i < n; i++) {
    s.v += (k * (target - s.x) - c * s.v) * h;
    s.x += s.v * h;
  }
}

export const springAtRest = (s: Spring, eps = 1e-3) => Math.abs(s.x) < eps && Math.abs(s.v) < eps;

/** 덜 감쇠된 스프링을 v0 로 걷어찼을 때의 첫 정점 ≈ (v0/ω)·exp(−ζ·atan(√(1−ζ²)/ζ)/√(1−ζ²)) — spec §1.4 */
export const kickPeak = (w: number, z: number) => {
  const r = Math.sqrt(1 - z * z);
  return Math.exp((-z * Math.atan(r / z)) / r) / w;
};
/** 원하는 첫 정점(정규화)을 내는 킥 속도 */
export const kickFor = (peak: number, w: number, z: number) => peak / kickPeak(w, z);

export type SignalParams = { perUnit: number; D: number; S: number };

export const SIGNAL = {
  fine: { D: 0.8, S: 3.6 }, // 화면/초
  coarse: { D: 1.2, S: 5.0 }, // 터치·굵은 포인터 (튕기기가 더 빠르다)
} as const;

export type Signal = {
  /** 재생 위치 속도, unit/s (부호 있음) */
  vU: number;
  /** 화면/초 (부호 있음, 날값) */
  vs: number;
  /** 다듬은 화면/초 (빠른 상승·느린 감쇠) */
  s: number;
  /** 0..1 에너지 (읽는 속도 이하 0) × gain */
  E: number;
  Es: number;
  acc: number;
  /** 최근 150ms 의 E 최댓값 (충돌 순간 래치) */
  peak: number;
  /** 0..1 (이동 억제 × 마무리 봉투) */
  gain: number;
};

export function createSignal(p: SignalParams) {
  const st: Signal = { vU: 0, vs: 0, s: 0, E: 0, Es: 0, acc: 0, peak: 0, gain: 1 };
  let tPrev = NaN,
    sPrev = 0,
    peakT = 0,
    navGain = 1;
  const api = {
    state: st as Readonly<Signal>,
    get navGain() {
      return navGain;
    },
    reset(t: number) {
      tPrev = t;
      st.vU = st.vs = st.s = st.E = st.Es = st.acc = st.peak = 0;
      sPrev = 0;
    },
    /** 이 프레임이 리셋이면 false (호출 쪽은 이 프레임의 충격을 건너뛴다) */
    update(t: number, dtRaw: number, nowMs: number, nav: boolean, envelope: number): boolean {
      if (!(dtRaw <= 0.25) || Number.isNaN(tPrev)) {
        api.reset(t); // 탭 전환 · 첫 프레임
        return false;
      }
      const dt = Math.min(Math.max(dtRaw, 1 / 240), 1 / 20);
      const dU = t - tPrev;
      tPrev = t;
      if (Math.abs(dU) > 0.9) {
        api.reset(t); // 순간 이동 (즉시 점프 · 건너뛰기 · 새로고침)
        return false;
      }
      st.vU = dU / dt;
      st.vs = (st.vU * p.perUnit) / 100;
      st.s = ema(st.s, st.vs, dt, Math.abs(st.vs) > Math.abs(st.s) ? 0.06 : 0.24);
      st.acc = ema(st.acc, (st.s - sPrev) / dt, dt, 0.1);
      sPrev = st.s;
      navGain = ema(navGain, nav ? 0 : 1, dt, nav ? 0.1 : 0.3);
      st.gain = navGain * envelope;
      st.E = st.gain * sstep(p.D, p.S, Math.abs(st.s));
      st.Es = Math.sign(st.s) * st.E;
      if (st.E >= st.peak || nowMs - peakT > 150) {
        st.peak = st.E;
        peakT = nowMs;
      }
      return true;
    },
  };
  return api;
}

/* ── 숫자 릴 (spec §3.4): 왼쪽 자리가 먼저 멈추고, 오른쪽 자리일수록 더 많이 돈다. p = 1 이면 정확히 최종값 ── */
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** k 번째 자리(0 = 맨 왼쪽)의 위치 0..10 (10 = 11번째 칸의 0) */
export function reelPos(p: number, k: number, n: number, from: number, to: number) {
  if (p >= 1) return to;
  if (p <= 0) return from;
  const pk = clamp01((p - 0.1 * k) / (1 - 0.1 * (n - 1)));
  const delta = ((((to - from) % 10) + 10) % 10) + 10 * k;
  const e = 1 - Math.pow(1 - pk, 3);
  return (from + delta * e) % 10;
}
