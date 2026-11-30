'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Chart as ChartJS,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartOptions,
  type Plugin,
  type TooltipItem,
} from 'chart.js'
import { Line } from 'react-chartjs-2'
import { useTheme } from '@/components/ThemeProvider'
import {
  findCurrentEpisode,
  findSimilarScenarios,
  summarize,
  FORWARD_DAYS,
  type SimilarityEvent,
  type SimilarScenario,
} from '@/lib/marketHistorySimilarity'

ChartJS.register(LinearScale, LineElement, PointElement, Tooltip)

const PALETTE = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#06b6d4', '#6366f1', '#a855f7', '#ec4899', '#78716c',
]

const FWD_LABEL: Record<number, string> = { 5: '+1주', 21: '+1개월', 63: '+3개월', 126: '+6개월', 252: '+1년' }

function pct(v: number | null | undefined, digits = 1) {
  if (v === null || v === undefined || !Number.isFinite(v)) return '–'
  return `${v > 0 ? '+' : ''}${v.toFixed(digits)}%`
}

interface Props {
  prices: [string, number][]
  events: SimilarityEvent[]
  indexLabel: string
}

export default function MarketHistorySimilar({ prices, events, indexLabel }: Props) {
  const { theme } = useTheme()
  const dark = theme === 'dark'

  const chartRef = useRef<ChartJS<'line'> | null>(null)
  const [pluginLoaded, setPluginLoaded] = useState(false)
  useEffect(() => {
    import('chartjs-plugin-zoom').then(({ default: z }) => { ChartJS.register(z); setPluginLoaded(true) })
  }, [])

  const [topN, setTopN] = useState<5 | 10 | 20>(10)
  const [horizon, setHorizon] = useState<63 | 126 | 252 | 504>(252)
  const [candidate, setCandidate] = useState<'all' | '10' | '20'>('all')
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const [highlight, setHighlight] = useState<string | null>(null)

  const current = useMemo(() => findCurrentEpisode(prices, events), [prices, events])

  const scenarios = useMemo<SimilarScenario[]>(() => {
    if (!current || current.days < 2) return []
    const minFinal = candidate === '10' ? -10 : candidate === '20' ? -20 : undefined
    return findSimilarScenarios(prices, events, current, { horizon, minFinalDrawdown: minFinal }).slice(0, topN)
  }, [prices, events, current, horizon, candidate, topN])

  const summary = useMemo(() => (current ? summarize(scenarios, horizon, current.days) : null), [scenarios, horizon, current])

  useEffect(() => { setHidden(new Set()); setHighlight(null) }, [topN, horizon, candidate, indexLabel])

  const L = current?.days ?? 0
  const fwdKeys = FORWARD_DAYS.slice(1).filter(k => k <= horizon)

  // "오늘" 세로선 + 0% 가로선
  const todayLine = useMemo<Plugin<'line'>>(() => ({
    id: 'todayLine',
    afterDatasetsDraw(chart) {
      const { ctx, chartArea, scales } = chart
      if (!chartArea || !scales.x || !scales.y) return
      ctx.save()
      const y0 = scales.y.getPixelForValue(0)
      if (y0 >= chartArea.top && y0 <= chartArea.bottom) {
        ctx.strokeStyle = dark ? '#4b5563' : '#d1d5db'
        ctx.lineWidth = 1
        ctx.beginPath(); ctx.moveTo(chartArea.left, y0); ctx.lineTo(chartArea.right, y0); ctx.stroke()
      }
      const x = scales.x.getPixelForValue(L - 1)
      if (x >= chartArea.left && x <= chartArea.right) {
        ctx.strokeStyle = '#dc2626'
        ctx.setLineDash([6, 4])
        ctx.lineWidth = 1.5
        ctx.beginPath(); ctx.moveTo(x, chartArea.top); ctx.lineTo(x, chartArea.bottom); ctx.stroke()
        ctx.setLineDash([])
        ctx.fillStyle = '#dc2626'
        ctx.font = '11px sans-serif'
        ctx.fillText('오늘', x + 4, chartArea.top + 12)
      }
      ctx.restore()
    },
  }), [L, dark])

  const data = useMemo(() => {
    const ds = scenarios.map((s, i) => {
      const color = PALETTE[i % PALETTE.length]
      const isHi = highlight === s.event.id
      return {
        label: `${i + 1}. ${s.event.name_ko}`,
        data: s.path.map((y, x) => ({ x, y })),
        borderColor: highlight && !isHi ? `${color}33` : color,
        borderWidth: isHi ? 2.5 : 1.2,
        borderDash: i >= PALETTE.length ? [5, 3] : [],
        pointRadius: 0,
        pointHoverRadius: 3,
        tension: 0,
        hidden: hidden.has(s.event.id),
        order: 2,
      }
    })
    if (current) {
      ds.push({
        label: '지금',
        data: current.path.map((y, x) => ({ x, y })),
        borderColor: dark ? '#ffffff' : '#111827',
        borderWidth: 3,
        borderDash: [],
        pointRadius: 0,
        pointHoverRadius: 4,
        tension: 0,
        hidden: false,
        order: 1,
      })
    }
    return { datasets: ds }
  }, [scenarios, current, hidden, highlight, dark])

  const gridColor = dark ? '#1f2937' : '#f3f4f6'
  const tickColor = dark ? '#9ca3af' : '#6b7280'

  const options = useMemo<ChartOptions<'line'>>(() => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    interaction: { mode: 'nearest', intersect: false, axis: 'x' },
    scales: {
      x: {
        type: 'linear',
        min: 0,
        max: L - 1 + horizon,
        title: { display: true, text: '고점 이후 거래일', color: tickColor, font: { size: 11 } },
        ticks: { color: tickColor, font: { size: 10 } },
        grid: { color: gridColor },
      },
      y: {
        title: { display: true, text: '고점 대비 %', color: tickColor, font: { size: 11 } },
        ticks: { color: tickColor, font: { size: 10 }, callback: v => `${Number(v).toFixed(0)}%` },
        grid: { color: gridColor },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: dark ? '#111827' : '#ffffff',
        borderColor: dark ? '#374151' : '#e5e7eb',
        borderWidth: 1,
        titleColor: tickColor,
        bodyColor: dark ? '#f9fafb' : '#111827',
        callbacks: {
          title: (items: TooltipItem<'line'>[]) => `고점 이후 ${items[0]?.parsed.x}거래일`,
          label: (item: TooltipItem<'line'>) => `${item.dataset.label}: ${pct(item.parsed.y)}`,
        },
      },
      ...(pluginLoaded ? {
        zoom: {
          limits: { x: { min: 0, max: L - 1 + horizon, minRange: 10 } },
          pan: { enabled: true, mode: 'xy' as const },
          zoom: { wheel: { enabled: true }, pinch: { enabled: true }, mode: 'xy' as const },
        },
      } : {}),
    },
  }), [L, horizon, dark, gridColor, tickColor, pluginLoaded])

  if (!current || current.days < 2) {
    return <p className="text-sm text-gray-400">비교할 데이터가 부족합니다.</p>
  }

  const toggle = (id: string) => setHidden(h => {
    const n = new Set(h)
    if (n.has(id)) n.delete(id); else n.add(id)
    return n
  })

  const pill = (active: boolean) =>
    `text-xs px-3 py-1 rounded-full border transition-colors ${
      active
        ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 border-gray-900 dark:border-white'
        : 'border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-500'
    }`

  return (
    <div>
      {/* 지금 하락 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        <div className="rounded-xl border border-gray-100 dark:border-gray-800 p-3">
          <p className="text-[11px] text-gray-400">고점</p>
          <p className="text-sm font-semibold">{current.peakDate}</p>
          <p className="text-[11px] text-gray-400">{current.peakPrice.toLocaleString('en-US', { maximumFractionDigits: 2 })}</p>
        </div>
        <div className="rounded-xl border border-gray-100 dark:border-gray-800 p-3">
          <p className="text-[11px] text-gray-400">지금 ({current.latestDate})</p>
          <p className="text-lg font-bold text-red-600 dark:text-red-400">{pct(current.drawdownNow)}</p>
        </div>
        <div className="rounded-xl border border-gray-100 dark:border-gray-800 p-3">
          <p className="text-[11px] text-gray-400">가장 많이 빠졌을 때</p>
          <p className="text-lg font-bold text-red-700 dark:text-red-300">{pct(current.maxDrawdown)}</p>
        </div>
        <div className="rounded-xl border border-gray-100 dark:border-gray-800 p-3">
          <p className="text-[11px] text-gray-400">진행</p>
          <p className="text-sm font-semibold">고점 이후 {current.days - 1}거래일째</p>
        </div>
      </div>
      {current.maxDrawdown > -5 && (
        <p className="text-xs text-amber-600 dark:text-amber-400 mb-3">지금은 고점 근처라 비교할 구간이 아주 짧습니다.</p>
      )}

      {/* 옵션 */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-4">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs text-gray-400">보기</span>
          {([5, 10, 20] as const).map(n => (
            <button key={n} onClick={() => setTopN(n)} className={pill(topN === n)}>상위 {n}개</button>
          ))}
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs text-gray-400">이후 기간</span>
          {([[63, '3개월'], [126, '6개월'], [252, '1년'], [504, '2년']] as const).map(([h, label]) => (
            <button key={h} onClick={() => setHorizon(h)} className={pill(horizon === h)}>{label}</button>
          ))}
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs text-gray-400">비교 대상</span>
          {([['all', '전체 (-5% 이상)'], ['10', '-10% 이상만'], ['20', '하락장 (-20% 이상)']] as const).map(([c, label]) => (
            <button key={c} onClick={() => setCandidate(c)} className={pill(candidate === c)}>{label}</button>
          ))}
        </div>
      </div>

      {/* 요약 */}
      {summary && summary.count > 0 && (
        <div className="mb-5">
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            가장 비슷한 {summary.count}개는 그 뒤 어떻게 됐나 <span className="text-xs font-normal text-gray-400">(오늘 가격 기준, 중간값)</span>
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {fwdKeys.map(k => (
              <div key={k} className="rounded-xl border border-gray-100 dark:border-gray-800 p-3">
                <p className="text-[11px] text-gray-400">{FWD_LABEL[k]}</p>
                <p className={`text-base font-bold ${(summary.medianForward[k] ?? 0) >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {pct(summary.medianForward[k])}
                </p>
                {summary.positiveShare[k] !== null && (
                  <p className="text-[10px] text-gray-400">{Math.round(summary.positiveShare[k]!)}%가 올라 있었다</p>
                )}
              </div>
            ))}
            <div className="rounded-xl border border-gray-100 dark:border-gray-800 p-3">
              <p className="text-[11px] text-gray-400">오늘보다 더 빠진 폭</p>
              <p className="text-base font-bold text-red-600 dark:text-red-400">{pct(summary.medianFurtherDecline)}</p>
            </div>
            <div className="rounded-xl border border-gray-100 dark:border-gray-800 p-3">
              <p className="text-[11px] text-gray-400">하락장(-20%)까지 간 비율</p>
              <p className="text-base font-bold">{summary.bearShare !== null ? `${Math.round(summary.bearShare)}%` : '–'}</p>
              <p className="text-[10px] text-gray-400">최종 하락폭 중간값 {pct(summary.medianFinalDrawdown)}</p>
            </div>
          </div>
        </div>
      )}

      {/* 차트 */}
      <div className="relative">
        <button
          onClick={() => chartRef.current?.resetZoom()}
          className="absolute top-0 right-0 z-10 text-[10px] px-2 py-1 rounded bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100"
        >
          줌 초기화
        </button>
        <div style={{ height: 420 }}>
          <Line ref={chartRef} data={data as never} options={options} plugins={[todayLine]} />
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-600 text-right mt-1">휠: 확대/축소 &nbsp;|&nbsp; 드래그: 이동</p>
      </div>

      {/* 선 켜고 끄기 */}
      <div className="flex flex-wrap gap-1.5 mt-2 mb-4">
        {scenarios.map((s, i) => (
          <button
            key={s.event.id}
            onClick={() => toggle(s.event.id)}
            onMouseEnter={() => setHighlight(s.event.id)}
            onMouseLeave={() => setHighlight(null)}
            className={`flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border ${
              hidden.has(s.event.id) ? 'border-dashed border-gray-300 dark:border-gray-700 opacity-50' : 'border-gray-200 dark:border-gray-700'
            } text-gray-600 dark:text-gray-300`}
          >
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: PALETTE[i % PALETTE.length] }} />
            {i + 1}. {s.event.peak_date.slice(0, 7)} {pct(s.event.drawdown_pct, 0)} · {s.similarity.toFixed(0)}%
          </button>
        ))}
      </div>

      {/* 표 */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-800 text-gray-400">
              <th className="px-2 py-2 text-left">순위</th>
              <th className="px-2 py-2 text-left">사건</th>
              <th className="px-2 py-2 text-right">유사도</th>
              <th className="px-2 py-2 text-right">같은 날</th>
              <th className="px-2 py-2 text-right">최종</th>
              <th className="px-2 py-2 text-center">그때 바닥을 지났나</th>
              {fwdKeys.map(k => <th key={k} className="px-2 py-2 text-right">{FWD_LABEL[k]}</th>)}
              <th className="px-2 py-2 text-right">회복까지</th>
            </tr>
          </thead>
          <tbody>
            {scenarios.map((s, i) => (
              <tr
                key={s.event.id}
                onMouseEnter={() => setHighlight(s.event.id)}
                onMouseLeave={() => setHighlight(null)}
                className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900/60"
              >
                <td className="px-2 py-1.5">
                  <span className="inline-block w-2.5 h-2.5 rounded-full mr-1 align-middle" style={{ backgroundColor: PALETTE[i % PALETTE.length] }} />
                  {i + 1}
                </td>
                <td className="px-2 py-1.5">
                  <p className="font-medium text-gray-800 dark:text-gray-200">{s.event.name_ko}</p>
                  <p className="text-[10px] text-gray-400">{s.event.peak_date} → {s.event.trough_date}</p>
                </td>
                <td className="px-2 py-1.5 text-right font-semibold text-blue-600 dark:text-blue-400">{s.similarity.toFixed(1)}%</td>
                <td className="px-2 py-1.5 text-right">{pct(s.valueToday)}</td>
                <td className="px-2 py-1.5 text-right text-red-600 dark:text-red-400">{pct(s.event.drawdown_pct)}</td>
                <td className="px-2 py-1.5 text-center">{s.alreadyBottomed ? '지났음' : '아직'}</td>
                {fwdKeys.map(k => (
                  <td key={k} className={`px-2 py-1.5 text-right ${(s.forward[k] ?? 0) >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {pct(s.forward[k])}
                  </td>
                ))}
                <td className="px-2 py-1.5 text-right">{s.recoveryDay !== null ? `${s.recoveryDay}거래일` : '미회복'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[11px] text-gray-400 dark:text-gray-500 leading-relaxed">
        유사도는 고점부터 오늘까지의 가격 움직임(얼마나 빠졌는지, 어떤 모양으로 움직였는지)만 비교한 값이다.
        과거 흐름은 예측이 아니라, 비슷하게 시작했던 하락들이 그 뒤 어디까지 갈 수 있었는지 범위를 보는 용도다.
      </p>
    </div>
  )
}
