'use client'

import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import Header from '@/components/Header'
import {
  Chart as ChartJS,
  LinearScale,
  LogarithmicScale,
  LineElement,
  PointElement,
  Tooltip,
  Decimation,
  type ChartOptions,
  type Plugin,
} from 'chart.js'
import { Line } from 'react-chartjs-2'
import { useTheme } from '@/components/ThemeProvider'
import MarketHistorySimilar from '@/components/MarketHistorySimilar'

ChartJS.register(LinearScale, LogarithmicScale, LineElement, PointElement, Tooltip, Decimation)

/* ─── 타입 ───────────────────────────────────────────────────────────── */
type IndexKey = 'sp500' | 'ndx'

interface MHEvent {
  id: string
  name_ko: string
  kind: 'bear' | 'correction'
  peak_date: string
  trough_date: string
  recovery_date: string | null
  drawdown_pct: number
  duration_days: number
  recovery_days: number | null
  grade: string
  ongoing: boolean
  rallies: number
  category: string
  triggers_ko: string[]
  characteristics_ko: string[]
  fed_rate: number | null
  inflation_rate: number | null
  note?: string
  source: 'daily' | 'manual'
}

interface MHData {
  index: IndexKey
  asOf: string
  from: string
  minDecline: number
  events: MHEvent[]
  prices: [string, number][]
}

/* ─── 상수 ───────────────────────────────────────────────────────────── */
const INDEX_LABEL: Record<IndexKey, string> = { sp500: 'S&P500', ndx: '나스닥100' }
const GRADES_ORDER = ['S', 'A', 'B', 'C', 'D', 'E', 'F']
const SERIOUS_GRADES = new Set(['S', 'A', 'B', 'C', 'D', 'E'])

const GRADE_INFO: Record<string, { label: string; range: string; bg: string; text: string; border: string }> = {
  S: { label: '대공황급',      range: '-80% 이상',  bg: 'bg-red-900',    text: 'text-red-100',    border: 'border-red-700' },
  A: { label: '시스템 위기',   range: '-45~-80%',   bg: 'bg-red-700',    text: 'text-red-100',    border: 'border-red-500' },
  B: { label: '심각한 하락장', range: '-30~-45%',   bg: 'bg-orange-600', text: 'text-orange-100', border: 'border-orange-400' },
  C: { label: '하락장',        range: '-20~-30%',   bg: 'bg-amber-500',  text: 'text-amber-100',  border: 'border-amber-400' },
  D: { label: '깊은 조정',     range: '-15~-20%',   bg: 'bg-yellow-500', text: 'text-yellow-900', border: 'border-yellow-400' },
  E: { label: '중간 조정',     range: '-10~-15%',   bg: 'bg-blue-500',   text: 'text-blue-100',   border: 'border-blue-400' },
  F: { label: '소규모 조정',   range: '-5~-10%',    bg: 'bg-green-600',  text: 'text-green-100',  border: 'border-green-500' },
}

// 차트 오버레이 색상
const GRADE_FILL: Record<string, { light: string; dark: string }> = {
  S: { light: 'rgba(127,29,29,0.32)',  dark: 'rgba(185,28,28,0.42)' },
  A: { light: 'rgba(185,28,28,0.26)',  dark: 'rgba(220,38,38,0.32)' },
  B: { light: 'rgba(234,88,12,0.24)',  dark: 'rgba(251,146,60,0.28)' },
  C: { light: 'rgba(245,158,11,0.22)', dark: 'rgba(251,191,36,0.24)' },
  D: { light: 'rgba(234,179,8,0.20)',  dark: 'rgba(250,204,21,0.20)' },
  E: { light: 'rgba(59,130,246,0.16)', dark: 'rgba(96,165,250,0.18)' },
  F: { light: 'rgba(34,197,94,0.12)',  dark: 'rgba(74,222,128,0.12)' },
}

const CAT_GROUPS = [
  { key: 'all',      label: '전체' },
  { key: 'war',      label: '전쟁·지정학',  subs: ['war', 'terrorism', 'geopolitical'] },
  { key: 'economy',  label: '경제·금융',    subs: ['financial_crisis', 'financial_stress', 'recession', 'inflation', 'trade_war'] },
  { key: 'policy',   label: '통화정책',     subs: ['monetary_policy'] },
  { key: 'politics', label: '정치·사회',    subs: ['election', 'political_scandal', 'social', 'legislation'] },
  { key: 'disaster', label: '재해·팬데믹',  subs: ['natural_disaster', 'pandemic'] },
  { key: 'tech',     label: '기술·버블',    subs: ['technology', 'bubble', 'corporate_scandal', 'technical'] },
] as const

const DAY = 86400000
const toTs = (d: string) => Date.parse(`${d}T00:00:00Z`)

/* ─── 헬퍼 ───────────────────────────────────────────────────────────── */
function daysToText(days: number | null): string {
  if (days === null) return '미회복'
  if (days < 30) return `${days}일`
  const months = Math.round(days / 30.4)
  if (months < 12) return `${months}개월`
  const years = Math.floor(months / 12)
  const rem = months % 12
  return rem > 0 ? `${years}년 ${rem}개월` : `${years}년`
}

function yearOf(d: string) { return d.slice(0, 4) }

/* ─── 페이지 ─────────────────────────────────────────────────────────── */
export default function MarketHistoryPage() {
  const { theme } = useTheme()
  const dark = theme === 'dark'
  const chartRef = useRef<ChartJS<'line'> | null>(null)

  /* 데이터 */
  const [indexKey, setIndexKey] = useState<IndexKey>('sp500')
  const [data, setData] = useState<MHData | null>(null)
  const [pluginLoaded, setPluginLoaded] = useState(false)

  /* 차트 UI 상태 */
  const [chartGrades, setChartGrades] = useState<Set<string>>(new Set(GRADES_ORDER))
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null)

  /* 이벤트 목록 상태 */
  const [selectedGrades, setSelectedGrades] = useState<Set<string>>(new Set(GRADES_ORDER))
  const [catFilter, setCatFilter] = useState('all')
  const [sort, setSort] = useState<'date' | 'drawdown' | 'duration' | 'recovery'>('date')
  const [sortAsc, setSortAsc] = useState(false)
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const [showMinor, setShowMinor] = useState(false)

  /* 로드 */
  useEffect(() => {
    setData(null)
    setSelectedEventId(null)
    fetch(`/data/market_history_${indexKey}.json`).then(r => r.json()).then(setData)
  }, [indexKey])

  useEffect(() => {
    import('chartjs-plugin-zoom').then(({ default: z }) => {
      ChartJS.register(z)
      setPluginLoaded(true)
    })
  }, [])

  const allEvents = useMemo(() => data?.events ?? [], [data])
  const points = useMemo(() => (data?.prices ?? []).map(([d, p]) => ({ x: toTs(d), y: p, d })), [data])
  const firstTs = points[0]?.x ?? 0
  const lastTs = points[points.length - 1]?.x ?? 0

  /* 일별 가격 구간에 있는 사건만 차트에 칠한다 */
  const shaded = useMemo(
    () => allEvents
      .filter(e => toTs(e.peak_date) >= firstTs)
      .map(e => ({ id: e.id, grade: e.grade, name: e.name_ko, start: toTs(e.peak_date), end: toTs(e.trough_date) + DAY })),
    [allEvents, firstTs],
  )

  /* 보이는 구간에 맞춰 Y축 다시 맞추기 */
  const fitY = useCallback((chart: ChartJS) => {
    const xs = chart.scales.x
    if (!xs) return
    let min = Infinity
    let max = -Infinity
    for (const p of points) {
      if (p.x < xs.min || p.x > xs.max) continue
      if (p.y < min) min = p.y
      if (p.y > max) max = p.y
    }
    if (!Number.isFinite(min)) return
    const y = chart.options.scales!.y!
    y.min = min * 0.92
    y.max = max * 1.08
    chart.update('none')
  }, [points])

  const resetChartZoom = useCallback(() => {
    const chart = chartRef.current
    if (!chart) return
    chart.resetZoom('none')
    const y = chart.options.scales!.y!
    y.min = undefined
    y.max = undefined
    chart.update('none')
  }, [])

  /* 선택된 사건으로 차트 줌 */
  useEffect(() => {
    if (!selectedEventId || !chartRef.current || !pluginLoaded) return
    const ev = shaded.find(e => e.id === selectedEventId)
    if (!ev) return
    const span = Math.max(ev.end - ev.start, 60 * DAY)
    const chart = chartRef.current
    try {
      chart.zoomScale('x', { min: Math.max(firstTs, ev.start - span * 0.8), max: Math.min(lastTs, ev.end + span * 1.5) }, 'none')
      fitY(chart)
    } catch { /* zoom plugin이 초기화되지 않은 경우 무시 */ }
  }, [selectedEventId, shaded, pluginLoaded, firstTs, lastTs, fitY])

  /* 오버레이 인라인 플러그인 — 바뀌는 값은 ref로 읽어 옵션을 다시 만들지 않는다(줌 유지) */
  const overlayRef = useRef({ shaded, chartGrades, selectedEventId, dark })
  overlayRef.current = { shaded, chartGrades, selectedEventId, dark }

  const overlayPlugin = useMemo<Plugin<'line'>>(() => ({
    id: 'drawdownRegions',
    beforeDatasetsDraw(chart) {
      const { ctx, chartArea, scales } = chart
      const xScale = scales.x
      if (!xScale || !chartArea) return
      const { shaded: evts, chartGrades: grades, selectedEventId: selId, dark: isDark } = overlayRef.current
      ctx.save()
      for (const ev of evts) {
        if (!grades.has(ev.grade)) continue
        const x1 = xScale.getPixelForValue(ev.start)
        const x2 = xScale.getPixelForValue(ev.end)
        if (x2 < chartArea.left || x1 > chartArea.right) continue
        const left = Math.max(chartArea.left, x1)
        const width = Math.max(Math.min(chartArea.right, x2) - left, 1.5)
        const isSelected = ev.id === selId
        ctx.fillStyle = isSelected
          ? (isDark ? 'rgba(239,68,68,0.45)' : 'rgba(220,38,38,0.32)')
          : (isDark ? GRADE_FILL[ev.grade]?.dark : GRADE_FILL[ev.grade]?.light) ?? 'transparent'
        ctx.fillRect(left, chartArea.top, width, chartArea.height)
        if (isSelected) {
          ctx.strokeStyle = isDark ? 'rgba(239,68,68,1)' : 'rgba(185,28,28,1)'
          ctx.lineWidth = 2
          ctx.strokeRect(left, chartArea.top, width, chartArea.height)
        }
      }
      ctx.restore()
    },
  }), [])

  // 음영 상태가 바뀌면 다시 그리기만 한다
  useEffect(() => { chartRef.current?.draw() }, [chartGrades, selectedEventId, dark, shaded])

  /* 차트 옵션 */
  const gridColor = dark ? '#1f2937' : '#f3f4f6'
  const tickColor = dark ? '#9ca3af' : '#6b7280'
  const lineColor = dark ? '#60a5fa' : '#2563eb'
  const indexLabel = INDEX_LABEL[indexKey]

  const shadedRef = useRef(shaded)
  shadedRef.current = shaded
  const selectRef = useRef<(id: string) => void>(() => {})

  const chartOptions = useMemo<ChartOptions<'line'>>(() => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    parsing: false,
    normalized: true,
    interaction: { mode: 'index', intersect: false, axis: 'x' },
    onClick: (evt, _els, chart) => {
      const px = evt.x
      if (px == null) return
      const ts = chart.scales.x.getValueForPixel(px)
      if (ts == null) return
      const { chartGrades: grades } = overlayRef.current
      const hit = shadedRef.current.find(e => grades.has(e.grade) && ts >= e.start && ts < e.end)
      if (hit) selectRef.current(hit.id)
    },
    scales: {
      x: {
        type: 'linear',
        min: firstTs,
        max: lastTs,
        ticks: {
          color: tickColor,
          font: { size: 10 },
          maxRotation: 0,
          maxTicksLimit: 10,
          callback: (v: number | string) => {
            const d = new Date(Number(v))
            const span = (chartRef.current?.scales.x.max ?? lastTs) - (chartRef.current?.scales.x.min ?? firstTs)
            return span < 3 * 365 * DAY
              ? `${d.getUTCFullYear()}.${String(d.getUTCMonth() + 1).padStart(2, '0')}`
              : String(d.getUTCFullYear())
          },
        },
        grid: { color: gridColor },
        border: { color: gridColor },
      },
      y: {
        type: 'logarithmic',
        ticks: {
          color: tickColor,
          font: { size: 10 },
          callback: (v: number | string) => {
            const n = Number(v)
            const exp = Math.pow(10, Math.floor(Math.log10(n)))
            if (![1, 2, 5].some(k => Math.abs(n / exp - k) < 1e-6)) return ''
            return n >= 1000 ? `${n / 1000}k` : String(n)
          },
        },
        grid: { color: gridColor },
        border: { display: false },
      },
    },
    plugins: {
      legend: { display: false },
      decimation: { enabled: true, algorithm: 'lttb', samples: 1200, threshold: 2000 },
      tooltip: {
        backgroundColor: dark ? '#111827' : '#ffffff',
        borderColor: dark ? '#374151' : '#e5e7eb',
        borderWidth: 1,
        titleColor: tickColor,
        bodyColor: dark ? '#f9fafb' : '#111827',
        padding: 8,
        callbacks: {
          title: items => (items[0]?.raw as { d?: string })?.d ?? '',
          label: ctx => {
            const v = ctx.parsed.y
            return v == null ? '' : `${indexLabel} ${v.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
          },
          footer: items => {
            const ts = (items[0]?.raw as { x?: number })?.x
            if (ts === undefined) return ''
            const { chartGrades: grades } = overlayRef.current
            return shadedRef.current
              .filter(e => grades.has(e.grade) && ts >= e.start && ts < e.end)
              .map(e => `[${e.grade}] ${e.name}`)
          },
        },
      },
      ...(pluginLoaded ? {
        zoom: {
          limits: { x: { min: firstTs, max: lastTs, minRange: 30 * DAY } },
          pan: { enabled: true, mode: 'x' as const, onPanComplete: ({ chart }: { chart: ChartJS }) => fitY(chart) },
          zoom: {
            wheel: { enabled: true },
            pinch: { enabled: true },
            mode: 'x' as const,
            onZoomComplete: ({ chart }: { chart: ChartJS }) => fitY(chart),
          },
        },
      } : {}),
    },
  }), [tickColor, gridColor, dark, pluginLoaded, firstTs, lastTs, fitY, indexLabel])

  const chartData = useMemo(() => ({
    datasets: [{
      data: points,
      borderColor: lineColor,
      backgroundColor: 'transparent',
      borderWidth: 1.2,
      pointRadius: 0,
      tension: 0,
    }],
  }), [points, lineColor])

  /* 이벤트 목록 필터링 */
  const stats = useMemo(() => {
    const gc: Record<string, number> = {}
    allEvents.forEach(e => { gc[e.grade] = (gc[e.grade] ?? 0) + 1 })
    return gc
  }, [allEvents])

  const filtered = useMemo(() => {
    const catSubs = CAT_GROUPS.find(g => g.key === catFilter) as { subs?: readonly string[] } | undefined
    const subs: readonly string[] = catSubs?.subs ?? []
    const q = search.trim().toLowerCase()

    return allEvents
      .filter(e => {
        if (!showMinor && !SERIOUS_GRADES.has(e.grade)) return false
        if (!selectedGrades.has(e.grade)) return false
        if (catFilter !== 'all' && !subs.includes(e.category)) return false
        if (q && !e.name_ko.toLowerCase().includes(q) && !e.triggers_ko.join(' ').toLowerCase().includes(q)) return false
        return true
      })
      .sort((a, b) => {
        let diff = 0
        if (sort === 'date')     diff = a.peak_date.localeCompare(b.peak_date)
        if (sort === 'drawdown') diff = a.drawdown_pct - b.drawdown_pct
        if (sort === 'duration') diff = a.duration_days - b.duration_days
        if (sort === 'recovery') diff = (a.recovery_days ?? 99999) - (b.recovery_days ?? 99999)
        return sortAsc ? diff : -diff
      })
  }, [allEvents, selectedGrades, catFilter, sort, sortAsc, search, showMinor])

  /* 핸들러 */
  const toggleGrade = useCallback((g: string) => {
    setSelectedGrades(prev => {
      const next = new Set(prev)
      if (next.has(g)) next.delete(g); else next.add(g)
      return next
    })
  }, [])

  const toggleChartGrade = useCallback((g: string) => {
    setChartGrades(prev => {
      const next = new Set(prev)
      if (next.has(g)) next.delete(g); else next.add(g)
      return next
    })
  }, [])

  const toggleExpand = useCallback((id: string) => {
    setExpanded(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })
  }, [])

  function toggleSort(key: typeof sort) {
    if (sort === key) setSortAsc(v => !v)
    else { setSort(key); setSortAsc(false) }
  }

  function handleSelectEvent(id: string) {
    if (selectedEventId === id) {
      setSelectedEventId(null)
      resetChartZoom()
    } else {
      setSelectedEventId(id)
      if (!expanded.has(id)) toggleExpand(id)
    }
  }

  // 차트에서 음영을 누르면 목록에서 해당 사건을 열고 그 위치로 이동
  selectRef.current = (id: string) => {
    const ev = allEvents.find(e => e.id === id)
    if (!ev) return
    if (!SERIOUS_GRADES.has(ev.grade)) setShowMinor(true)
    setSelectedGrades(prev => (prev.has(ev.grade) ? prev : new Set(prev).add(ev.grade)))
    setCatFilter('all')
    setSearch('')
    setSelectedEventId(id)
    setExpanded(prev => new Set(prev).add(id))
    setTimeout(() => document.getElementById(`ev-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50)
  }

  /* 정렬 버튼 */
  const SortBtn = ({ k, label }: { k: typeof sort; label: string }) => (
    <button
      onClick={() => toggleSort(k)}
      className={`text-xs px-3 py-1 rounded-full border transition-colors ${
        sort === k
          ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 border-gray-900 dark:border-white'
          : 'border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-500'
      }`}
    >
      {label} {sort === k ? (sortAsc ? '↑' : '↓') : ''}
    </button>
  )

  const firstEventYear = allEvents[0]?.peak_date.slice(0, 4)
  const dailyFromYear = data?.from.slice(0, 4)

  /* ─── 렌더 ─────────────────────────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-white">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-12">

        {/* 제목 */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span className="text-xs bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-300 px-2 py-0.5 rounded-full font-medium">장기투자</span>
            <span className="text-xs bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full font-medium">적립식</span>
            <span className="text-xs bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-full font-medium">인출식</span>
          </div>
          <h1 className="text-3xl font-bold leading-tight mb-3">조정장 역사서</h1>
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
            {data
              ? <>{indexLabel}가 고점 대비 -5% 이상 빠진 사건 {allEvents.length}건 — {firstEventYear}년부터 {data.asOf.slice(0, 4)}년까지. </>
              : <>{indexLabel} 하락 사건을 불러오는 중. </>}
            전쟁, 금리 충격, 팬데믹, 스캔들, 버블 붕괴... 이 모든 것을 겪고도 시장은 우상향했다.
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
            종가 기준 · 가격 기준일 {data?.asOf ?? '–'} (매주 갱신)
            {indexKey === 'sp500' && ' · 1957년 이전은 S&P Composite 지수'}
          </p>

          {/* 지수 선택 */}
          <div className="flex gap-1.5 mt-4">
            {(['sp500', 'ndx'] as const).map(k => (
              <button
                key={k}
                onClick={() => setIndexKey(k)}
                className={`text-sm px-4 py-1.5 rounded-full border transition-colors ${
                  indexKey === k
                    ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 border-gray-900 dark:border-white font-medium'
                    : 'border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-500'
                }`}
              >
                {INDEX_LABEL[k]}
              </button>
            ))}
          </div>
        </div>

        {/* ── 장기 차트 ── */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-gray-700 dark:text-gray-300">
              {indexLabel} 장기 가격 ({dailyFromYear ?? '–'}–현재, 로그 스케일)
            </h2>
          </div>

          {/* 차트 오버레이 등급 토글 */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            <span className="text-xs text-gray-400 dark:text-gray-500 self-center mr-1">차트 표시:</span>
            {GRADES_ORDER.map(g => {
              const on = chartGrades.has(g)
              return (
                <button
                  key={g}
                  onClick={() => toggleChartGrade(g)}
                  className={`text-xs px-2 py-0.5 rounded-full border transition-colors ${
                    on
                      ? `${GRADE_INFO[g].bg} ${GRADE_INFO[g].text} border-transparent`
                      : 'bg-transparent border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600'
                  }`}
                >
                  {g}
                </button>
              )
            })}
          </div>

          {!data ? (
            <div className="h-80 flex items-center justify-center text-sm text-gray-400">불러오는 중…</div>
          ) : (
            <div className="relative">
              <button
                onClick={() => { resetChartZoom(); setSelectedEventId(null) }}
                className="absolute top-0 right-0 z-10 text-[10px] px-2 py-1 rounded bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 transition-colors"
              >
                줌 초기화
              </button>
              <div style={{ height: 420 }}>
                <Line key={indexKey} ref={chartRef} plugins={[overlayPlugin]} data={chartData} options={chartOptions} />
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-600 text-right mt-1">
                휠: 확대/축소 &nbsp;|&nbsp; 드래그: 이동 &nbsp;|&nbsp; 색칠된 구간을 누르면 그 사건으로 이동
              </p>
            </div>
          )}

          {/* 범례 */}
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-2 text-xs text-gray-500 dark:text-gray-400">
            {GRADES_ORDER.map(g => (
              <span key={g} className="flex items-center gap-1.5">
                <span className="inline-block w-3 h-3 rounded-sm" style={{ background: dark ? GRADE_FILL[g].dark : GRADE_FILL[g].light }} />
                {GRADE_INFO[g].label} ({g})
              </span>
            ))}
          </div>
          {indexKey === 'sp500' && (
            <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-2">
              1928년 이전 사건은 일별 가격이 없어 차트에는 칠하지 않고 아래 목록에만 넣었다.
            </p>
          )}
        </div>

        {/* ── 지금 하락과 비슷했던 과거 ── */}
        <div className="mb-12">
          <h2 className="text-xl font-bold mb-2">지금 하락은 과거 어떤 하락과 비슷하게 흘러가고 있나</h2>
          <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-5">
            지금 진행 중인 하락을 고점부터 하루하루 따라가며, 과거의 모든 하락 사건과 같은 날짜끼리 겹쳐 비교했다.
            움직임이 가장 비슷했던 순서대로 보여 주고, &lsquo;오늘&rsquo; 이후의 선은 그 과거 하락이 실제로 어떻게 이어졌는지다.
          </p>
          {data
            ? <MarketHistorySimilar key={indexKey} prices={data.prices} events={data.events} indexLabel={indexLabel} />
            : <div className="h-40 flex items-center justify-center text-sm text-gray-400">불러오는 중…</div>}
        </div>

        {/* ── 등급 범례 & 필터 ── */}
        <h2 className="text-xl font-bold mb-4">하락 사건 전체 목록</h2>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 mb-5">
          {GRADES_ORDER.map(g => {
            const info = GRADE_INFO[g]
            const count = stats[g] ?? 0
            const active = selectedGrades.has(g)
            const isMinorGrade = g === 'F'
            return (
              <button
                key={g}
                onClick={() => {
                  if (isMinorGrade && !showMinor) {
                    setShowMinor(true)
                    setSelectedGrades(prev => { const n = new Set(prev); n.add(g); return n })
                  } else {
                    toggleGrade(g)
                  }
                }}
                className={`rounded-xl px-2 py-2 text-center transition-all border ${
                  active && (showMinor || !isMinorGrade)
                    ? `${info.bg} ${info.text} ${info.border}`
                    : 'bg-gray-100 dark:bg-gray-900 text-gray-400 dark:text-gray-600 border-gray-200 dark:border-gray-800'
                }`}
              >
                <p className="text-sm font-black">{g}</p>
                <p className="text-[10px] leading-tight mt-0.5">{info.range}</p>
                <p className="text-xs font-bold mt-1">{count}건</p>
              </button>
            )
          })}
        </div>

        {/* F 숨김 토글 */}
        {!showMinor ? (
          <div className="mb-4 flex items-center gap-3">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              F등급 (소규모 조정 {stats['F'] ?? 0}건) 숨김 중
            </span>
            <button onClick={() => setShowMinor(true)} className="text-xs text-blue-500 dark:text-blue-400 hover:underline">
              전부 보기
            </button>
          </div>
        ) : (
          <div className="mb-4">
            <button
              onClick={() => { setShowMinor(false); setSelectedGrades(new Set(GRADES_ORDER)) }}
              className="text-xs text-blue-500 dark:text-blue-400 hover:underline"
            >
              소규모 조정 숨기기
            </button>
          </div>
        )}

        {/* 카테고리 필터 */}
        <div className="flex flex-wrap gap-2 mb-4">
          {CAT_GROUPS.map(g => (
            <button
              key={g.key}
              onClick={() => setCatFilter(g.key)}
              className={`text-sm px-3 py-1 rounded-full border transition-colors ${
                catFilter === g.key
                  ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 border-gray-900 dark:border-white font-medium'
                  : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-400'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        {/* 정렬 + 검색 */}
        <div className="flex flex-wrap items-center gap-2 mb-5">
          <div className="flex gap-1.5 flex-wrap">
            <SortBtn k="date"     label="날짜순" />
            <SortBtn k="drawdown" label="하락폭순" />
            <SortBtn k="duration" label="기간순" />
            <SortBtn k="recovery" label="회복기간순" />
          </div>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="이름·원인 검색"
            className="ml-auto text-sm px-3 py-1 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-gray-400 w-44"
          />
        </div>

        {/* 결과 수 */}
        <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">
          {filtered.length}건 표시 · 전체 {allEvents.length}건
          {selectedEventId && (
            <span className="ml-3 text-red-500 dark:text-red-400">
              · 선택됨 — 차트에서 해당 구간 강조 중
            </span>
          )}
        </p>

        {/* 이벤트 목록 */}
        {!data ? (
          <p className="text-sm text-gray-400 py-10 text-center">불러오는 중…</p>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-gray-400 py-10 text-center">조건에 맞는 사건이 없습니다.</p>
        ) : (
          <div className="space-y-2">
            {filtered.map(e => {
              const info = GRADE_INFO[e.grade]
              const isOpen = expanded.has(e.id)
              const isSelected = e.id === selectedEventId
              return (
                <div
                  key={e.id}
                  id={`ev-${e.id}`}
                  className={`border rounded-xl overflow-hidden transition-colors ${
                    isSelected
                      ? 'border-red-400 dark:border-red-500 shadow-sm shadow-red-100 dark:shadow-red-900/20'
                      : 'border-gray-100 dark:border-gray-800'
                  }`}
                >
                  <button
                    onClick={() => handleSelectEvent(e.id)}
                    className="w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-900/60 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <span className={`shrink-0 inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs font-black ${info.bg} ${info.text}`}>
                        {e.grade}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="text-sm font-semibold text-gray-900 dark:text-white leading-snug">{e.name_ko}</span>
                          <span className="text-xs text-gray-400 dark:text-gray-500">{yearOf(e.peak_date)}</span>
                          {e.ongoing && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-300 font-medium">진행 중</span>
                          )}
                          {isSelected && (
                            <span className="text-[10px] text-red-500 dark:text-red-400 font-medium">차트 표시 중</span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-1 text-xs text-gray-500 dark:text-gray-400">
                          <span className="font-mono font-semibold text-red-600 dark:text-red-400">{e.drawdown_pct.toFixed(1)}%</span>
                          <span>하락 {daysToText(e.duration_days)}</span>
                          <span>회복 {e.ongoing ? '진행 중' : daysToText(e.recovery_days)}</span>
                        </div>
                      </div>
                      <span className="text-gray-400 dark:text-gray-600 text-sm shrink-0 mt-0.5">{isOpen ? '▲' : '▼'}</span>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/40">
                      {(e.triggers_ko.length > 0 || e.characteristics_ko.length > 0) ? (
                        <div className="grid sm:grid-cols-2 gap-4 text-xs text-gray-600 dark:text-gray-300">
                          {e.triggers_ko.length > 0 && (
                            <div>
                              <p className="font-semibold text-gray-800 dark:text-gray-200 mb-1.5">원인</p>
                              <ul className="space-y-1">
                                {e.triggers_ko.map((t, i) => (
                                  <li key={i} className="flex gap-1.5"><span className="text-gray-400 shrink-0">·</span>{t}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {e.characteristics_ko.length > 0 && (
                            <div>
                              <p className="font-semibold text-gray-800 dark:text-gray-200 mb-1.5">특징</p>
                              <ul className="space-y-1">
                                {e.characteristics_ko.map((c, i) => (
                                  <li key={i} className="flex gap-1.5"><span className="text-gray-400 shrink-0">·</span>{c}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-gray-400">뚜렷한 단일 원인이 기록되지 않은 하락이다.</p>
                      )}
                      <div className="flex flex-wrap gap-x-6 gap-y-1 mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 text-xs text-gray-400 dark:text-gray-500">
                        <span>고점 {e.peak_date}</span>
                        <span>저점 {e.trough_date}</span>
                        {e.recovery_date && <span>회복 {e.recovery_date}</span>}
                        {e.rallies > 0 && <span>중간에 +20% 이상 반등했다가 다시 빠진 횟수 {e.rallies}번</span>}
                        {e.fed_rate !== null && e.fed_rate > 0 && <span>기준금리 {e.fed_rate}%</span>}
                        {e.inflation_rate !== null && e.inflation_rate !== 0 && <span>물가상승률 {e.inflation_rate}%</span>}
                        {e.source === 'manual' && <span className="italic">일별 가격이 없는 시기라 기록 자료 기준(월별 추정 포함)</span>}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* 푸터 */}
        <div className="mt-12 text-xs text-gray-400 dark:text-gray-600 border-t border-gray-100 dark:border-gray-800 pt-6 space-y-1">
          <p>
            1928년 이후(나스닥100은 1985년 10월 이후)는 매일 종가로 직접 계산했다. 고점 대비 -5% 이상 빠졌다가 고점을 다시 넘으면 사건 하나로 센다.
            -20% 이상 하락장은 시작 고점을 되찾기 전에 직전 저점을 다시 깨면 같은 하락장으로 보고, 중간의 반등은 하락장 중간 반등으로 묶었다.
            사건끼리는 겹치지 않는다.
          </p>
          <p>1928년 이전 S&P500 사건과 원인·특징 설명은 기록 자료(Yardeni Research, Hartford Funds, Wikipedia, FRED 등)를 바탕으로 했다. 나스닥100의 원인 설명은 같은 시기 S&P500 사건에서 가져왔다.</p>
          <p>등급: S(-80%+) A(-45~-80%) B(-30~-45%) C(-20~-30%) D(-15~-20%) E(-10~-15%) F(-5~-10%)</p>
        </div>
      </main>
    </div>
  )
}
