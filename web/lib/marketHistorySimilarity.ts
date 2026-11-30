/**
 * 조정장 역사서 — 지금 하락과 과거 하락의 경로 비교 (marketcycleview와 같은 계산)
 *
 * - 경로: 고점 대비 등락률(%)을 거래일 단위로 나열 (고점일 = 0일)
 * - 현재 경로 길이(L)만큼 과거 이벤트의 같은 구간과 비교
 *   · 형태 거리: RMSE (현재 하락 깊이로 정규화)
 *   · 방향 일치: 상관계수
 * - 유사도 = 100 × (0.65 × exp(-RMSE / 기준폭) + 0.35 × max(0, 상관계수))
 * - 이후 경로(L일 이후)는 "현재 시점 대비 등락률"로 환산해 시나리오로 사용
 */

export interface SimilarityEvent {
  id: string;
  name_ko: string;
  peak_date: string;
  trough_date: string;
  recovery_date: string | null;
  drawdown_pct: number;
  grade: string;
  kind?: string;
  ongoing?: boolean;
  source?: string;
}

export interface CurrentEpisode {
  peakDate: string;
  peakPrice: number;
  latestDate: string;
  latestPrice: number;
  days: number; // 고점 포함 거래일 수
  path: number[]; // 고점 대비 %
  drawdownNow: number;
  maxDrawdown: number;
  event?: SimilarityEvent; // -5% 이상이면 해당 진행 중 이벤트
}

export interface SimilarScenario {
  event: SimilarityEvent;
  similarity: number;
  rmse: number;
  correlation: number;
  path: number[]; // 고점 대비 %, 최대 L + horizon
  valueToday: number; // 같은 거래일 시점의 고점 대비 %
  alreadyBottomed: boolean; // 같은 시점에 이미 최저점을 지났는지
  troughDay: number; // 고점부터 저점까지 거래일
  recoveryDay: number | null; // 고점부터 회복까지 거래일
  forward: Record<number, number | null>; // 현재 시점 대비 +N거래일 등락률
  furtherDecline: number; // 현재 시점 이후 horizon 내 최저 (현재 대비 %)
}

export interface SimilarSummary {
  count: number;
  medianForward: Record<number, number | null>;
  positiveShare: Record<number, number | null>;
  medianFurtherDecline: number | null;
  medianFinalDrawdown: number | null;
  bearShare: number | null; // -20% 이상까지 간 비율
  recoveredWithinHorizonShare: number | null;
}

export const FORWARD_DAYS = [5, 21, 63, 126, 252];

const median = (arr: number[]) => {
  if (arr.length === 0) return null;
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

function correlation(a: number[], b: number[]) {
  const n = a.length;
  if (n < 3) return 0;
  const ma = a.reduce((s, v) => s + v, 0) / n;
  const mb = b.reduce((s, v) => s + v, 0) / n;
  let num = 0, da = 0, db = 0;
  for (let i = 0; i < n; i++) {
    num += (a[i] - ma) * (b[i] - mb);
    da += (a[i] - ma) ** 2;
    db += (b[i] - mb) ** 2;
  }
  return da === 0 || db === 0 ? 0 : num / Math.sqrt(da * db);
}

/**
 * 현재 진행 중인 하락 구간 찾기
 * 진행 중 이벤트(-5% 이상)가 있으면 그 고점, 없으면 마지막 이벤트 회복 이후 최고점
 */
export function findCurrentEpisode(
  prices: [string, number][],
  events: SimilarityEvent[]
): CurrentEpisode | null {
  if (prices.length < 2) return null;
  const idxOf = new Map(prices.map(([d], i) => [d, i]));
  const ongoing = [...events].reverse().find(e => e.ongoing && idxOf.has(e.peak_date));

  let peakIdx: number;
  if (ongoing) {
    peakIdx = idxOf.get(ongoing.peak_date)!;
  } else {
    const last = [...events].reverse().find(e => e.recovery_date && idxOf.has(e.recovery_date));
    const from = last ? idxOf.get(last.recovery_date!)! : 0;
    peakIdx = from;
    for (let i = from; i < prices.length; i++) if (prices[i][1] >= prices[peakIdx][1]) peakIdx = i;
  }

  const peakPrice = prices[peakIdx][1];
  const path = prices.slice(peakIdx).map(([, c]) => (c / peakPrice - 1) * 100);
  const latest = prices[prices.length - 1];
  return {
    peakDate: prices[peakIdx][0],
    peakPrice,
    latestDate: latest[0],
    latestPrice: latest[1],
    days: path.length,
    path,
    drawdownNow: path[path.length - 1],
    maxDrawdown: Math.min(...path),
    event: ongoing
  };
}

export function findSimilarScenarios(
  prices: [string, number][],
  events: SimilarityEvent[],
  current: CurrentEpisode,
  options: { horizon: number; minFinalDrawdown?: number }
): SimilarScenario[] {
  const idxOf = new Map(prices.map(([d], i) => [d, i]));
  const L = current.days;
  const cur = current.path;
  const scale = Math.max(3, Math.abs(current.maxDrawdown) * 0.5);
  const results: SimilarScenario[] = [];

  for (const e of events) {
    if (e.peak_date === current.peakDate) continue;
    if (e.source === 'manual') continue; // 1928년 이전 수기 목록은 일별 가격이 없어 비교 불가
    if (options.minFinalDrawdown !== undefined && e.drawdown_pct > options.minFinalDrawdown) continue;
    const p = idxOf.get(e.peak_date);
    const tr = idxOf.get(e.trough_date);
    if (p === undefined || tr === undefined) continue;
    if (p + L > prices.length) continue; // 비교할 만큼 데이터가 없음

    const base = prices[p][1];
    const end = Math.min(prices.length, p + L + options.horizon);
    const path = prices.slice(p, end).map(([, c]) => (c / base - 1) * 100);
    const head = path.slice(0, L);

    let sq = 0;
    for (let i = 0; i < L; i++) sq += (head[i] - cur[i]) ** 2;
    const rmse = Math.sqrt(sq / L);
    const corr = correlation(head, cur);
    const similarity = 100 * (0.65 * Math.exp(-rmse / scale) + 0.35 * Math.max(0, corr));

    const valueToday = path[L - 1];
    const level = 1 + valueToday / 100;
    const forward: Record<number, number | null> = {};
    for (const k of FORWARD_DAYS) {
      const v = path[L - 1 + k];
      forward[k] = v === undefined ? null : ((1 + v / 100) / level - 1) * 100;
    }
    const after = path.slice(L - 1);
    const minAfter = Math.min(...after);
    const recIdx = e.recovery_date ? idxOf.get(e.recovery_date) : undefined;

    results.push({
      event: e,
      similarity,
      rmse,
      correlation: corr,
      path,
      valueToday,
      alreadyBottomed: tr - p < L,
      troughDay: tr - p,
      recoveryDay: recIdx !== undefined ? recIdx - p : null,
      forward,
      furtherDecline: ((1 + minAfter / 100) / level - 1) * 100
    });
  }

  return results.sort((a, b) => b.similarity - a.similarity);
}

export function summarize(scenarios: SimilarScenario[], horizon: number, currentDays: number): SimilarSummary {
  const medianForward: Record<number, number | null> = {};
  const positiveShare: Record<number, number | null> = {};
  for (const k of FORWARD_DAYS) {
    const vals = scenarios.map(s => s.forward[k]).filter((v): v is number => v !== null);
    medianForward[k] = median(vals);
    positiveShare[k] = vals.length ? (vals.filter(v => v > 0).length / vals.length) * 100 : null;
  }
  const n = scenarios.length;
  return {
    count: n,
    medianForward,
    positiveShare,
    medianFurtherDecline: median(scenarios.map(s => s.furtherDecline)),
    medianFinalDrawdown: median(scenarios.map(s => s.event.drawdown_pct)),
    bearShare: n ? (scenarios.filter(s => s.event.drawdown_pct <= -20).length / n) * 100 : null,
    recoveredWithinHorizonShare: n
      ? (scenarios.filter(s => s.recoveryDay !== null && s.recoveryDay <= currentDays + horizon).length / n) * 100
      : null
  };
}
