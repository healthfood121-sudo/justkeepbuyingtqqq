'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  Chart as ChartJS,
  CategoryScale,
  LogarithmicScale,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
} from 'chart.js'
import { Line } from 'react-chartjs-2'
import { useTheme } from '@/components/ThemeProvider'

ChartJS.register(CategoryScale, LogarithmicScale, LineElement, PointElement, Tooltip, Legend)

export type K = 'RULE25' | 'S0' | 'E1'
interface Sum {
  cagr: number; cagrTax?: number; cagrNet?: number; mdd: number; multiple: number
  sells?: number; heldPct?: number; winYears?: number; whipsaw?: number; rebuys?: number
}
export interface Year {
  y: number; partial: boolean; ndx: number; dd: number; type: 'up' | 'dip' | 'crash'
  r: Record<K, number>; tq: number; cnt: Record<K, number>; win: K[]; held: Record<K, number>
}
export interface Trade { sig: string; d: string; a: '매도' | '매수'; vsEma: number; dd: number; vsSell?: number; days?: number }
interface TypeSum { n: number; avg: Record<K | 'tq', number>; wins: Record<K, number>; tie: number; trades: Record<K, number> }
export interface Data {
  meta: { start: string; end: string; years: number; strategies: { k: K; name: string; rule: string }[] }
  summary: Record<K | 'TQ' | 'NDX', Sum>
  byType: Record<'up' | 'dip' | 'crash', TypeSum>
  years: Year[]
  curve: ({ d: string } & Record<K | 'TQ' | 'NDX', number>)[]
  trades: Record<K, Trade[]>
}

export const DATA_URL = '/posts/rule25-vs-ema200/data'
export const KS: K[] = ['RULE25', 'S0', 'E1']
export const NAME: Record<K, string> = { RULE25: '25% 룰', S0: 'S0 (15일)', E1: '200일선 즉시' }
export const TYPE: Record<Year['type'], { label: string; desc: string; cls: string }> = {
  up:    { label: '순탄', desc: '그해 최대 하락 15% 미만', cls: 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300' },
  dip:   { label: '조정', desc: '그해 최대 하락 15~25%', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300' },
  crash: { label: '폭락', desc: '그해 최대 하락 25% 이상', cls: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300' },
}
const COLOR: Record<K | 'TQ' | 'NDX', [string, string]> = {
  RULE25: ['#7c3aed', '#a78bfa'], S0: ['#2563eb', '#60a5fa'], E1: ['#059669', '#34d399'],
  TQ: ['#9ca3af', '#6b7280'], NDX: ['#d97706', '#fbbf24'],
}

export function useRveData() {
  const [data, setData] = useState<Data | null>(null)
  useEffect(() => { fetch('/data/rule_vs_ema_yearly.json').then(r => r.json()).then(setData) }, [])
  return data
}

export const Loading = () => <div className="text-xs text-gray-400 py-6 text-center">불러오는 중…</div>
export const pct = (v: number, d = 1) => `${v > 0 ? '+' : ''}${v.toFixed(d)}%`

function DataLink({ q }: { q: string }) {
  return <Link href={`${DATA_URL}?${q}`} className="text-xs text-blue-500 dark:text-blue-400 hover:underline whitespace-nowrap">데이터 →</Link>
}

// ── 전체 기간 요약 ──────────────────────────────────────
export function RveSummary() {
  const data = useRveData()
  if (!data) return <Loading />
  const s = data.summary
  const best = (f: (x: Sum) => number | undefined) => Math.max(...KS.map(k => f(s[k]) ?? -1e9))
  const b1 = best(x => x.cagr), b2 = best(x => x.cagrTax), b3 = best(x => x.cagrNet), b4 = best(x => x.mdd)
  const hi = (v: number | undefined, b: number) => v === b ? 'font-bold text-gray-900 dark:text-white' : ''
  return (
    <div className="overflow-x-auto mb-3">
      <table className="w-full text-xs border-collapse">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400">
            {['전략', '연평균 (세전)', '세금 뺀 뒤', '세금+수수료', '최대 낙폭', '매도 횟수', '혼자 이긴 해', ''].map((h, i) => (
              <th key={i} className="py-2 px-2 text-left font-medium whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300">
          {KS.map(k => (
            <tr key={k}>
              <td className="py-2 px-2 font-semibold whitespace-nowrap" style={{ color: COLOR[k][0] }}>{NAME[k]}</td>
              <td className={`py-2 px-2 font-mono ${hi(s[k].cagr, b1)}`}>{s[k].cagr.toFixed(1)}%</td>
              <td className={`py-2 px-2 font-mono ${hi(s[k].cagrTax, b2)}`}>{s[k].cagrTax?.toFixed(1)}%</td>
              <td className={`py-2 px-2 font-mono ${hi(s[k].cagrNet, b3)}`}>{s[k].cagrNet?.toFixed(1)}%</td>
              <td className={`py-2 px-2 font-mono ${hi(s[k].mdd, b4)}`}>{s[k].mdd.toFixed(0)}%</td>
              <td className="py-2 px-2 font-mono">{s[k].sells}번</td>
              <td className="py-2 px-2 font-mono">{s[k].winYears}년</td>
              <td className="py-2 px-2"><DataLink q={`m=${k}`} /></td>
            </tr>
          ))}
          <tr className="text-gray-400 dark:text-gray-500">
            <td className="py-2 px-2 whitespace-nowrap">TQQQ 계속 보유</td>
            <td className="py-2 px-2 font-mono">{s.TQ.cagr.toFixed(1)}%</td>
            <td className="py-2 px-2 font-mono">{s.TQ.cagrTax?.toFixed(1)}%</td>
            <td className="py-2 px-2 font-mono">—</td>
            <td className="py-2 px-2 font-mono">{s.TQ.mdd.toFixed(0)}%</td>
            <td className="py-2 px-2">0번</td><td /><td />
          </tr>
          <tr className="text-gray-400 dark:text-gray-500">
            <td className="py-2 px-2 whitespace-nowrap">나스닥100 1배 보유</td>
            <td className="py-2 px-2 font-mono">{s.NDX.cagr.toFixed(1)}%</td>
            <td className="py-2 px-2">—</td><td className="py-2 px-2">—</td>
            <td className="py-2 px-2 font-mono">{s.NDX.mdd.toFixed(0)}%</td>
            <td className="py-2 px-2">0번</td><td /><td />
          </tr>
        </tbody>
      </table>
      <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1.5">
        {data.meta.start} ~ {data.meta.end} ({data.meta.years}년). 굵은 글씨가 그 칸 1등. 세금: 같은 해 실현 이익의 22% · 수수료: 매매 1번에 0.1%.
        혼자 이긴 해: 셋 중 한 전략만 0.5%p 넘게 앞선 해(1972·2026년 제외).
      </p>
    </div>
  )
}

// ── 누적 그래프 (로그) ─────────────────────────────────
export function RveCurve() {
  const data = useRveData()
  const { theme } = useTheme()
  const dark = theme === 'dark'
  const chartRef = useRef<ChartJS<'line'> | null>(null)
  const [pluginLoaded, setPluginLoaded] = useState(false)
  useEffect(() => {
    import('chartjs-plugin-zoom').then(({ default: z }) => { ChartJS.register(z); setPluginLoaded(true) })
  }, [])
  if (!data) return <Loading />
  const grid = dark ? '#1f2937' : '#f3f4f6'
  const tick = dark ? '#9ca3af' : '#6b7280'
  const series: { k: K | 'TQ' | 'NDX'; label: string }[] = [
    { k: 'RULE25', label: '25% 룰' }, { k: 'S0', label: 'S0 (200일선 15일)' }, { k: 'E1', label: '200일선 즉시' },
    { k: 'TQ', label: 'TQQQ 계속 보유' }, { k: 'NDX', label: '나스닥100 1배' },
  ]
  const fmt = (v: number) => v >= 1000 ? `${(v / 1000).toLocaleString('en-US', { maximumFractionDigits: 0 })}천배` : v >= 1 ? `${v.toFixed(v < 10 ? 1 : 0)}배` : `${v.toFixed(2)}배`
  return (
    <div className="mb-3">
      <div className="relative">
        <button onClick={() => chartRef.current?.resetZoom()}
          className="absolute top-0 right-0 z-10 text-xs px-2 py-1 rounded bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700">
          줌 초기화
        </button>
        <div style={{ height: 320 }}>
          <Line
            ref={chartRef}
            data={{
              labels: data.curve.map(c => c.d),
              datasets: series.map(s => ({
                label: s.label,
                data: data.curve.map(c => c[s.k]),
                borderColor: COLOR[s.k][dark ? 1 : 0],
                backgroundColor: COLOR[s.k][dark ? 1 : 0],
                borderWidth: s.k === 'RULE25' ? 2.2 : s.k === 'TQ' || s.k === 'NDX' ? 1 : 1.6,
                borderDash: s.k === 'TQ' || s.k === 'NDX' ? [4, 3] : undefined,
                pointRadius: 0, tension: 0,
              })),
            }}
            options={{
              responsive: true, maintainAspectRatio: false, animation: false,
              interaction: { mode: 'index', intersect: false },
              scales: {
                x: { ticks: { color: tick, maxTicksLimit: 10, autoSkip: true, font: { size: 11 } }, grid: { color: grid } },
                y: {
                  type: 'logarithmic',
                  ticks: { color: tick, font: { size: 11 }, callback: (v: number | string) => {
                    const n = Number(v); const l = Math.log10(n)
                    return Math.abs(l - Math.round(l)) < 1e-6 ? fmt(n) : ''
                  } },
                  grid: { color: grid },
                },
              },
              plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: (c: { dataset: { label?: string }; parsed: { y: number } }) => `${c.dataset.label}: ${fmt(c.parsed.y)}` } },
                ...(pluginLoaded ? { zoom: { pan: { enabled: true, mode: 'x' as const }, zoom: { wheel: { enabled: true }, pinch: { enabled: true }, mode: 'x' as const } } } : {}),
              },
            } as Parameters<typeof Line>[0]['options']}
          />
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-600 text-right mt-1">휠: 확대/축소 &nbsp;|&nbsp; 드래그: 이동</p>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-gray-500 dark:text-gray-400">
        {series.map(s => (
          <span key={s.k} className="flex items-center gap-1.5">
            <span className="inline-block w-3 h-0.5" style={{ background: COLOR[s.k][dark ? 1 : 0] }} />{s.label}
          </span>
        ))}
        <span>· 1972년 2월 = 1배, 세전, 세로축 로그</span>
      </div>
    </div>
  )
}

// ── 해 유형별 ─────────────────────────────────────────
export function RveByType() {
  const data = useRveData()
  if (!data) return <Loading />
  const rows: Year['type'][] = ['up', 'dip', 'crash']
  return (
    <div className="overflow-x-auto mb-3">
      <table className="w-full text-xs border-collapse">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400">
            <th className="py-2 px-2 text-left font-medium whitespace-nowrap">그해 나스닥100</th>
            <th className="py-2 px-2 text-left font-medium whitespace-nowrap">해</th>
            {KS.map(k => <th key={k} className="py-2 px-2 text-left font-medium whitespace-nowrap">{NAME[k]}</th>)}
            <th className="py-2 px-2 text-left font-medium whitespace-nowrap">TQQQ 보유</th>
            <th className="py-2 px-2 text-left font-medium whitespace-nowrap">한 해 매매 (25%·S0·즉시)</th>
            <th />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300">
          {rows.map(t => {
            const b = data.byType[t]
            const top = Math.max(...KS.map(k => b.avg[k]))
            return (
              <tr key={t}>
                <td className="py-2 px-2 whitespace-nowrap">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold mr-1 ${TYPE[t].cls}`}>{TYPE[t].label}</span>
                  <span className="text-gray-400 dark:text-gray-500">{TYPE[t].desc}</span>
                </td>
                <td className="py-2 px-2 font-mono">{b.n}</td>
                {KS.map(k => (
                  <td key={k} className={`py-2 px-2 font-mono whitespace-nowrap ${b.avg[k] === top ? 'font-bold text-gray-900 dark:text-white' : ''}`}>
                    {pct(b.avg[k])} <span className="text-gray-400 font-normal">· {b.wins[k]}승</span>
                  </td>
                ))}
                <td className="py-2 px-2 font-mono text-gray-400">{pct(b.avg.tq)}</td>
                <td className="py-2 px-2 font-mono text-gray-500 whitespace-nowrap">{KS.map(k => b.trades[k].toFixed(1)).join(' · ')}번</td>
                <td className="py-2 px-2"><DataLink q={`t=${t}`} /></td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1.5">
        칸 숫자: 그 유형 해들의 한 해 수익률 평균 · ○승: 혼자 0.5%p 넘게 앞선 해 수. &lsquo;그해 최대 하락&rsquo;은 전년 말부터 그해 안에서 최고점 대비 가장 깊었던 하락.
      </p>
    </div>
  )
}

// ── 연도별 표 ─────────────────────────────────────────
export function RveYears() {
  const data = useRveData()
  const [f, setF] = useState<'all' | Year['type']>('all')
  if (!data) return <Loading />
  const ys = [...data.years].reverse().filter(y => f === 'all' || y.type === f)
  return (
    <div className="mb-3">
      <div className="flex gap-1.5 mb-2 flex-wrap">
        {(['all', 'up', 'dip', 'crash'] as const).map(t => (
          <button key={t} type="button" onClick={() => setF(t)}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${f === t
              ? 'bg-gray-900 border-gray-900 text-white dark:bg-white dark:border-white dark:text-gray-900'
              : 'bg-white border-gray-200 text-gray-600 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-300'}`}>
            {t === 'all' ? `전체 ${data.years.length}년` : `${TYPE[t].label} ${data.years.filter(y => y.type === t).length}년`}
          </button>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400">
              {['연도', '나스닥100', '그해 최대 하락', ...KS.map(k => NAME[k]), 'TQQQ 보유', '매매 (25%·S0·즉시)', ''].map((h, i) => (
                <th key={i} className={`py-2 px-2 text-left font-medium whitespace-nowrap ${i === 0 ? 'sticky left-0 bg-white dark:bg-gray-950' : ''}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300">
            {ys.map(y => (
              <tr key={y.y}>
                <td className="py-1.5 px-2 font-mono whitespace-nowrap sticky left-0 bg-white dark:bg-gray-950">
                  {y.y}{y.partial && <span className="text-gray-400">*</span>}
                </td>
                <td className={`py-1.5 px-2 font-mono ${y.ndx < 0 ? 'text-red-600 dark:text-red-400' : ''}`}>{pct(y.ndx)}</td>
                <td className="py-1.5 px-2 whitespace-nowrap">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold mr-1 ${TYPE[y.type].cls}`}>{TYPE[y.type].label}</span>
                  <span className="font-mono">{y.dd.toFixed(0)}%</span>
                </td>
                {KS.map(k => {
                  const w = y.win.includes(k)
                  return (
                    <td key={k} className={`py-1.5 px-2 font-mono whitespace-nowrap ${w ? 'font-bold text-gray-900 dark:text-white' : ''}`}
                      style={w ? { boxShadow: `inset 3px 0 0 ${COLOR[k][0]}` } : undefined}>
                      {pct(y.r[k])}
                    </td>
                  )
                })}
                <td className="py-1.5 px-2 font-mono text-gray-400">{pct(y.tq)}</td>
                <td className="py-1.5 px-2 font-mono text-gray-500 whitespace-nowrap">{KS.map(k => y.cnt[k]).join(' · ')}</td>
                <td className="py-1.5 px-2"><DataLink q={`y=${y.y}`} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1.5">
        굵은 글씨·왼쪽 색 줄: 그해 이긴 전략(0.5%p 안은 같은 것으로 봄, 셋 다 같으면 표시 없음) · 매매: 그해 매도+매수 횟수 ·
        * 1972년은 2월부터, 2026년은 10월 30일까지.
      </p>
    </div>
  )
}
