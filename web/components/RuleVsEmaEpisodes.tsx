'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { KS, NAME, pct, type K } from '@/components/RuleVsEma'

type G = 'fast' | 'short' | 'long' | 'chop'
type R = Record<K | 'TQ' | 'NDX', number>
export interface ETrade { sig: string; d: string; a: '매도' | '매수' }
export interface Episode {
  key: string; name: string; cause: string; group: Exclude<G, 'chop'>; peak: string; trough: string; end: string; partial: boolean
  months: number; depth: number; recoverMonths: number; down: R; up: R; total: R; win: K[]; cnt: Record<K, number>; trades: Record<K, ETrade[]>
}
export interface Chop { y: number; dd: number; total: R; win: K[]; cnt: Record<K, number>; near: number; trades: Record<K, ETrade[]> }
interface GroupSum { n: number; keys: string[]; down?: R; up?: R; total: R; wins: Record<K, number>; cnt: Record<K, number> }
export interface EpData { meta: { start: string; end: string; note: string }; groups: Record<G, GroupSum>; episodes: Episode[]; chop: Chop[] }

export const EP_URL = '/posts/rule25-vs-ema200-episodes/data'
export const GROUP: Record<G, { label: string; desc: string; cls: string }> = {
  fast:  { label: '급락', desc: '3개월 안에 −25% 이상', cls: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300' },
  short: { label: '짧은 조정', desc: '몇 달 안에 −15~−25%', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300' },
  long:  { label: '긴 하락', desc: '바닥까지 1년 이상', cls: 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300' },
  chop:  { label: '출렁장', desc: '큰 하락 없이 200일선 근처를 오르내림', cls: 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200' },
}
const CLR: Record<K, string> = { RULE25: '#7c3aed', S0: '#2563eb', E1: '#059669' }

export function useEpData() {
  const [data, setData] = useState<EpData | null>(null)
  useEffect(() => { fetch('/data/rule_vs_ema_episodes.json').then(r => r.json()).then(setData) }, [])
  return data
}
const Loading = () => <div className="text-xs text-gray-400 py-6 text-center">불러오는 중…</div>
const DataLink = ({ q }: { q: string }) => (
  <Link href={`${EP_URL}?${q}`} className="text-xs text-blue-500 dark:text-blue-400 hover:underline whitespace-nowrap">데이터 →</Link>
)
const th = 'py-2 px-2 text-left font-medium whitespace-nowrap'

function Cells({ r, win }: { r: R; win: K[] }) {
  return (
    <>
      {KS.map(k => {
        const w = win.includes(k)
        return (
          <td key={k} className={`py-1.5 px-2 font-mono whitespace-nowrap ${w ? 'font-bold text-gray-900 dark:text-white' : ''}`}
            style={w ? { boxShadow: `inset 3px 0 0 ${CLR[k]}` } : undefined}>{pct(r[k])}</td>
        )
      })}
    </>
  )
}

// ── 묶음별 요약 ───────────────────────────────────────
export function EpGroups() {
  const data = useEpData()
  if (!data) return <Loading />
  const gs: G[] = ['fast', 'short', 'long', 'chop']
  return (
    <div className="overflow-x-auto mb-3">
      <table className="w-full text-xs border-collapse">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400">
            <th className={th}>구간</th><th className={th}>횟수</th>
            {KS.map(k => <th key={k} className={th}>{NAME[k]}</th>)}
            <th className={th}>TQQQ 보유</th><th className={th}>평균 매매 (25%·S0·즉시)</th><th />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300">
          {gs.map(g => {
            const s = data.groups[g]
            const top = Math.max(...KS.map(k => s.total[k]))
            return (
              <tr key={g}>
                <td className="py-2 px-2 whitespace-nowrap">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold mr-1 ${GROUP[g].cls}`}>{GROUP[g].label}</span>
                  <span className="text-gray-400 dark:text-gray-500">{GROUP[g].desc}</span>
                </td>
                <td className="py-2 px-2 font-mono">{s.n}</td>
                {KS.map(k => (
                  <td key={k} className={`py-2 px-2 font-mono whitespace-nowrap ${s.total[k] === top ? 'font-bold text-gray-900 dark:text-white' : ''}`}>
                    {pct(s.total[k])} <span className="text-gray-400 font-normal">· {s.wins[k]}승</span>
                  </td>
                ))}
                <td className="py-2 px-2 font-mono text-gray-400">{pct(s.total.TQ)}</td>
                <td className="py-2 px-2 font-mono text-gray-500 whitespace-nowrap">{KS.map(k => s.cnt[k].toFixed(1)).join(' · ')}번</td>
                <td className="py-2 px-2"><DataLink q={`g=${g}`} /></td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1.5">
        하락장 칸: 고점 종가부터 바닥 1년 뒤까지 수익률 평균 · 출렁장 칸: 그해 수익률 평균 · ○승: 혼자 0.5%p 넘게 앞선 횟수 · 세전
      </p>
    </div>
  )
}

// ── 하락 구간 / 반등 1년 나눠 보기 (묶음 평균) ──────────
export function EpPhases() {
  const data = useEpData()
  if (!data) return <Loading />
  const gs: Exclude<G, 'chop'>[] = ['fast', 'short', 'long']
  return (
    <div className="overflow-x-auto mb-3">
      <table className="w-full text-xs border-collapse">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400">
            <th className={th}>구간</th><th className={th}>단계</th>
            {KS.map(k => <th key={k} className={th}>{NAME[k]}</th>)}
            <th className={th}>TQQQ 보유</th><th className={th}>나스닥100</th>
          </tr>
        </thead>
        <tbody className="text-gray-700 dark:text-gray-300">
          {gs.map(g => (['down', 'up'] as const).map((ph, i) => {
            const r = data.groups[g][ph]!
            const top = Math.max(...KS.map(k => r[k]))
            return (
              <tr key={g + ph} className={i === 1 ? 'border-b border-gray-200 dark:border-gray-700' : ''}>
                <td className="py-1.5 px-2 whitespace-nowrap">{i === 0 && <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${GROUP[g].cls}`}>{GROUP[g].label}</span>}</td>
                <td className="py-1.5 px-2 whitespace-nowrap text-gray-500">{ph === 'down' ? '고점 → 바닥 (지키기)' : '바닥 → 1년 (따라잡기)'}</td>
                {KS.map(k => <td key={k} className={`py-1.5 px-2 font-mono ${r[k] === top ? 'font-bold text-gray-900 dark:text-white' : ''}`}>{pct(r[k])}</td>)}
                <td className="py-1.5 px-2 font-mono text-gray-400">{pct(r.TQ)}</td>
                <td className="py-1.5 px-2 font-mono text-gray-400">{pct(r.NDX)}</td>
              </tr>
            )
          }))}
        </tbody>
      </table>
    </div>
  )
}

// ── 묶음별 하락장 목록 ────────────────────────────────
export function EpList({ group }: { group: Exclude<G, 'chop'> }) {
  const data = useEpData()
  if (!data) return <Loading />
  const es = data.episodes.filter(e => e.group === group)
  return (
    <div className="overflow-x-auto mb-3">
      <table className="w-full text-xs border-collapse">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400">
            <th className={th}>하락장</th><th className={th}>나스닥100</th>
            {KS.map(k => <th key={k} className={th}>{NAME[k]}</th>)}
            <th className={th}>TQQQ 보유</th><th className={th}>매매</th><th />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300">
          {es.map(e => (
            <tr key={e.key}>
              <td className="py-1.5 px-2 whitespace-nowrap font-semibold">{e.name}{e.partial && <span className="text-gray-400">*</span>}</td>
              <td className="py-1.5 px-2 font-mono whitespace-nowrap text-gray-500">{e.depth}% · {e.months}개월</td>
              <Cells r={e.total} win={e.win} />
              <td className="py-1.5 px-2 font-mono text-gray-400">{pct(e.total.TQ)}</td>
              <td className="py-1.5 px-2 font-mono text-gray-500 whitespace-nowrap">{KS.map(k => e.cnt[k]).join(' · ')}</td>
              <td className="py-1.5 px-2"><DataLink q={`e=${e.key}`} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1.5">
        나스닥100: 고점 대비 바닥 깊이 · 바닥까지 걸린 기간 · 전략 칸: 고점부터 바닥 1년 뒤까지 수익률 · 매매: 그 기간 매도+매수 횟수(25%·S0·즉시)
      </p>
    </div>
  )
}

// ── 출렁장 목록 ───────────────────────────────────────
export function ChopList() {
  const data = useEpData()
  if (!data) return <Loading />
  return (
    <div className="overflow-x-auto mb-3">
      <table className="w-full text-xs border-collapse">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400">
            <th className={th}>해</th><th className={th}>그해 최대 하락</th>
            {KS.map(k => <th key={k} className={th}>{NAME[k]}</th>)}
            <th className={th}>TQQQ 보유</th><th className={th}>매매</th><th />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300">
          {data.chop.map(c => (
            <tr key={c.y}>
              <td className="py-1.5 px-2 font-mono font-semibold">{c.y}</td>
              <td className="py-1.5 px-2 font-mono text-gray-500">{c.dd.toFixed(0)}%</td>
              <Cells r={c.total} win={c.win} />
              <td className="py-1.5 px-2 font-mono text-gray-400">{pct(c.total.TQ)}</td>
              <td className="py-1.5 px-2 font-mono text-gray-500 whitespace-nowrap">{KS.map(k => c.cnt[k]).join(' · ')}</td>
              <td className="py-1.5 px-2"><DataLink q={`c=${c.y}`} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
