// 조정장 역사서(/posts/market-history) 데이터 — 일별 종가로 하락 사건을 계산해
// public/data/market_history_sp500.json, market_history_ndx.json 으로 쓴다.
// next build 직전(prebuild)에 자동 실행 + 주간 가격 갱신 워크플로에서도 실행한다.
//
// 기준
// - 하락장(-20% 이상): 고점 대비 -20% 하락 시 시작. 시작 고점을 회복하기 전에 직전 저점을 다시 깨면
//   같은 하락장으로 본다(중간의 +20% 반등은 하락장 중간 반등으로 처리)
// - 조정(-5% 이상 ~ -20% 미만): 고점 대비 -5% 이상 하락, 고점을 다시 넘으면 끝. 하락장 안에서 생긴 조정은 제외
// - 원인·특징 설명은 public/data/sp500_corrections_history.json(수기 목록)에서 기간이 맞는 사건을 찾아 붙인다
// - 1928년 이전(일별 가격 없음)은 수기 목록을 그대로 쓴다 (S&P500만)
import fs from 'node:fs'
import path from 'node:path'

const root = path.dirname(path.dirname(new URL(import.meta.url).pathname))
const pub = path.join(root, 'public')

const MIN_DECLINE = 5
const BEAR = 0.8
const BULL = 1.2
const NDX_START = '1985-10-01' // 그 이전은 공식 나스닥100 지수가 아님
const DAY = 86400000

const readCsv = file =>
  fs.readFileSync(path.join(pub, file), 'utf8').trim().split('\n').slice(1)
    .map(l => l.split(','))
    .map(([d, c]) => ({ date: d, close: Number(c) }))
    .filter(p => p.date && Number.isFinite(p.close))

const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY)
const round = (v, n = 2) => Math.round(v * 10 ** n) / 10 ** n

function gradeOf(dd) {
  if (dd <= -80) return 'S'
  if (dd <= -45) return 'A'
  if (dd <= -30) return 'B'
  if (dd <= -20) return 'C'
  if (dd <= -15) return 'D'
  if (dd <= -10) return 'E'
  if (dd <= -5) return 'F'
  return 'G'
}

/* ─── 하락 사건 계산 ───────────────────────────────────────────────── */

// 표준 방식: -20% 하락장 / +20% 반등 시 종료, 조정은 고점 회복 시 종료
function detectSwings(prices) {
  const c = prices.map(p => p.close)
  const bears = []
  const corrections = []
  const corrThreshold = 1 - MIN_DECLINE / 100
  let inBear = false
  let peak = 0
  let low = 0
  for (let i = 1; i < c.length; i++) {
    if (!inBear) {
      if (c[i] > c[peak]) {
        if (c[low] <= c[peak] * corrThreshold) corrections.push({ peak, trough: low, recovered: true })
        peak = i
        low = i
      } else if (c[i] < c[low]) {
        low = i
      }
      if (c[low] <= c[peak] * BEAR) inBear = true
    } else {
      if (c[i] < c[low]) low = i
      if (c[i] >= c[low] * BULL) {
        bears.push({ peak, trough: low, rallies: 0 })
        inBear = false
        peak = i
        low = i
      }
    }
  }
  if (inBear) bears.push({ peak, trough: low, rallies: 0 })
  else if (c[low] <= c[peak] * corrThreshold) corrections.push({ peak, trough: low, recovered: false })
  return { bears, corrections }
}

// 하락장 중간 반등 병합: 시작 고점 회복 전에 직전 저점을 깨면 같은 하락장
function mergeBears(prices, raw) {
  const c = prices.map(p => p.close)
  const recovered = (b, upTo) => {
    for (let i = b.trough; i <= upTo; i++) if (c[i] > c[b.peak]) return true
    return false
  }
  let merged = []
  for (const r of raw) {
    const k = merged.findIndex(b => c[r.trough] < c[b.trough] && !recovered(b, r.trough))
    if (k >= 0) {
      const base = merged[k]
      const absorbed = merged.slice(k + 1)
      merged = merged.slice(0, k + 1)
      base.rallies += 1 + absorbed.reduce((s, b) => s + b.rallies + 1, 0) + r.rallies
      base.trough = r.trough
    } else {
      merged.push({ ...r })
    }
  }
  // +20% 반등 뒤 -20% 미만으로 다시 빠져 만든 새 저점도 흡수 (예: 2002-10-09)
  for (let n = 0; n < merged.length; n++) {
    const b = merged[n]
    const stop = n + 1 < merged.length ? merged[n + 1].peak : c.length - 1
    let extended = false
    for (let i = b.trough; i <= stop; i++) {
      if (c[i] > c[b.peak]) break
      if (c[i] < c[b.trough]) { b.trough = i; extended = true }
    }
    if (extended) b.rallies += 1
  }
  return merged
}

/* ─── 설명 데이터 매칭 ─────────────────────────────────────────────── */

const manualAll = JSON.parse(fs.readFileSync(path.join(pub, 'data/sp500_corrections_history.json'), 'utf8')).corrections

function findMetadata(peak, trough, dd) {
  let best = null
  let bestScore = Infinity
  for (const m of manualAll) {
    if (m.peak_date < '1928-01-01') continue
    const dPeak = Math.abs(daysBetween(peak, m.peak_date))
    const dTrough = Math.abs(daysBetween(trough, m.trough_date))
    const overlaps = m.peak_date <= trough && m.trough_date >= peak
    if (!overlaps && (dPeak > 20 || dTrough > 20)) continue
    const span = Math.max(30, daysBetween(peak, trough))
    if (dPeak > span * 0.5 + 30 || dTrough > span * 0.5 + 30) continue
    const ddRatio = Math.abs(Math.abs(m.drawdown_pct) - Math.abs(dd)) / Math.abs(dd)
    if (ddRatio > 0.6) continue
    const score = dPeak + dTrough + ddRatio * 100 + (m.parent_id ? 15 : 0)
    if (score < bestScore) { bestScore = score; best = m }
  }
  return best
}

// S&P500 하락장 이름 (병합된 긴 하락장은 수기 목록의 이름이 일부 구간만 가리키므로 직접 지정)
const SP500_BEAR_NAMES = {
  '1929-09-16': '대공황',
  '1932-09-07': '1933년 은행 위기',
  '1933-07-18': '뉴딜 정책기 하락',
  '1937-03-10': '1937년 불황 · 2차 세계대전',
  '1946-05-29': '2차 세계대전 종전 후 하락',
  '1956-08-02': '1957년 경기침체',
  '1961-12-12': '케네디 슬라이드',
  '1966-02-09': '1966년 신용경색',
  '1968-11-29': '1968~70년 베트남전 · 물가 상승',
  '1973-01-11': '1차 석유파동 · 워터게이트',
  '1980-11-28': '볼커 금리 인상 · 이중 침체',
  '1987-08-25': '블랙먼데이',
  '2000-03-24': '닷컴 버블 붕괴',
  '2007-10-09': '글로벌 금융위기',
  '2020-02-19': '코로나19 폭락',
  '2022-01-03': '2022년 금리 인상 하락장',
}

const fedRows = JSON.parse(fs.readFileSync(path.join(pub, 'data/fed_funds_rate.json'), 'utf8'))
const fed = new Map(fedRows.map(r => [r.date.slice(0, 7), r.rate]))
function fedAt(date) {
  const d = new Date(`${date.slice(0, 7)}-01T00:00:00Z`)
  for (let i = 0; i < 12; i++) {
    const k = d.toISOString().slice(0, 7)
    if (fed.has(k)) return fed.get(k)
    d.setUTCMonth(d.getUTCMonth() - 1)
  }
  return null
}

const stripPct = name => name.replace(/\s*\(-?[\d.]+%\)\s*$/, '')
const normCategory = c => (c === 'monetary' ? 'monetary_policy' : c)

/* ─── 지수별 생성 ──────────────────────────────────────────────────── */

function build(index) {
  const prices = index === 'ndx'
    ? readCsv('ndx.csv').filter(p => p.date >= NDX_START)
    : readCsv('sp500.csv').filter(p => p.date >= '1928-01-01')
  const c = prices.map(p => p.close)
  const { bears: rawBears, corrections: rawCorr } = detectSwings(prices)
  const bears = mergeBears(prices, rawBears)
  const corrections = rawCorr.filter(x => !bears.some(b => x.peak > b.peak && x.trough <= b.trough))

  const recoveryOf = (peak, trough) => {
    for (let i = trough + 1; i < c.length; i++) if (c[i] > c[peak]) return i
    return null
  }

  const events = [
    ...bears.map(b => ({ kind: 'bear', ...b })),
    ...corrections.map(x => ({ kind: 'correction', ...x, rallies: 0 })),
  ].sort((a, b) => a.peak - b.peak).map(r => {
    const peak = prices[r.peak]
    const trough = prices[r.trough]
    const dd = round((trough.close / peak.close - 1) * 100)
    const rec = recoveryOf(r.peak, r.trough)
    const meta = findMetadata(peak.date, trough.date, dd)
    const special = index === 'sp500' && r.kind === 'bear' ? SP500_BEAR_NAMES[peak.date] : null
    const baseName = special ?? (meta ? stripPct(meta.name_ko) : `${peak.date.slice(0, 4)}년 ${Number(peak.date.slice(5, 7))}월 ${r.kind === 'bear' ? '하락장' : '조정'}`)
    return {
      id: `${index}_${peak.date}`,
      name_ko: baseName,
      kind: r.kind,
      peak_date: peak.date,
      trough_date: trough.date,
      recovery_date: rec !== null ? prices[rec].date : null,
      drawdown_pct: dd,
      duration_days: daysBetween(peak.date, trough.date),
      recovery_days: rec !== null ? daysBetween(trough.date, prices[rec].date) : null,
      grade: gradeOf(dd),
      ongoing: rec === null,
      rallies: r.rallies,
      category: meta ? normCategory(meta.category) : 'technical',
      triggers_ko: meta?.triggers_ko ?? [],
      characteristics_ko: meta?.characteristics_ko ?? [],
      fed_rate: fedAt(peak.date) ?? meta?.fed_rate ?? null,
      inflation_rate: meta?.inflation_rate ?? null,
      source: 'daily',
    }
  })

  // 1928년 이전: 수기 목록 (하위 사건·중복·-5% 미만 제외)
  const early = []
  if (index === 'sp500') {
    const seen = new Set()
    for (const m of manualAll) {
      if (m.peak_date >= '1928-01-01' || m.parent_id || m.drawdown_pct > -MIN_DECLINE) continue
      const key = `${m.peak_date}_${m.trough_date}`
      if (seen.has(key)) continue
      seen.add(key)
      early.push({
        id: m.id,
        name_ko: stripPct(m.name_ko),
        kind: m.drawdown_pct <= -20 ? 'bear' : 'correction',
        peak_date: m.peak_date,
        trough_date: m.trough_date,
        recovery_date: m.recovery_date,
        drawdown_pct: m.drawdown_pct,
        duration_days: m.duration_days,
        recovery_days: m.recovery_days,
        grade: gradeOf(m.drawdown_pct),
        ongoing: false,
        rallies: 0,
        category: normCategory(m.category),
        triggers_ko: m.triggers_ko ?? [],
        characteristics_ko: m.characteristics_ko ?? [],
        fed_rate: m.fed_rate ?? null,
        inflation_rate: m.inflation_rate ?? null,
        note: m.note,
        source: 'manual',
      })
    }
  }

  const out = {
    index,
    asOf: prices[prices.length - 1].date,
    from: prices[0].date,
    minDecline: MIN_DECLINE,
    events: [...early, ...events],
    // 날짜는 시작일 + 거래일 순서로 복원할 수 있게 그대로 두고, 종가만 소수 둘째 자리로 줄인다
    prices: prices.map(p => [p.date, round(p.close)]),
  }
  fs.writeFileSync(path.join(pub, `data/market_history_${index}.json`), JSON.stringify(out))
  const g = {}
  out.events.forEach(e => { g[e.grade] = (g[e.grade] ?? 0) + 1 })
  console.log(`market history ${index}: ${out.events.length} events (as of ${out.asOf})`, JSON.stringify(g))
}

build('sp500')
build('ndx')
