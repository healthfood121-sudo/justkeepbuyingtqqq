'use client'

import { Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/Header'
import { useRveData, KS, NAME, TYPE, pct, type K, type Trade, type Year } from '@/components/RuleVsEma'

function TradeTable({ rows }: { rows: Trade[] }) {
  if (!rows.length) return <p className="text-xs text-gray-400 py-3">매매 없음</p>
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs border-collapse">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400">
            {['신호일 (종가)', '매매일 (다음 거래일 종가)', '', '200일선 대비', '1년 최고가 대비', '판 값 대비 다시 산 값', '현금으로 있던 기간'].map((h, i) => (
              <th key={i} className="py-2 px-2 text-left font-medium whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300">
          {rows.map((r, i) => (
            <tr key={i}>
              <td className="py-1.5 px-2 font-mono whitespace-nowrap">{r.sig}</td>
              <td className="py-1.5 px-2 font-mono whitespace-nowrap">{r.d}</td>
              <td className={`py-1.5 px-2 font-semibold ${r.a === '매도' ? 'text-red-600 dark:text-red-400' : 'text-blue-600 dark:text-blue-400'}`}>{r.a}</td>
              <td className="py-1.5 px-2 font-mono">{pct(r.vsEma)}</td>
              <td className="py-1.5 px-2 font-mono">{pct(r.dd)}</td>
              <td className={`py-1.5 px-2 font-mono ${r.vsSell != null ? (r.vsSell > 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400') : 'text-gray-300 dark:text-gray-600'}`}>
                {r.vsSell != null ? `${pct(r.vsSell)} ${r.vsSell > 0 ? '(더 비싸게)' : '(더 싸게)'}` : '—'}
              </td>
              <td className="py-1.5 px-2 font-mono text-gray-500">{r.days != null ? `${r.days}거래일` : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Viewer() {
  const params = useSearchParams()
  const router = useRouter()
  const data = useRveData()
  const mq = params.get('m')
  const m: K = mq === 'S0' || mq === 'E1' ? mq : 'RULE25'
  const yq = params.get('y'), tq = params.get('t')
  const y = yq ? Number(yq) : null
  const t = tq === 'up' || tq === 'dip' || tq === 'crash' ? tq : null

  const go = (o: { m?: K; y?: number | null; t?: Year['type'] | null }) => {
    const q = new URLSearchParams()
    q.set('m', o.m ?? m)
    const ny = o.y === undefined ? y : o.y
    const nt = o.t === undefined ? t : o.t
    if (ny) q.set('y', String(ny))
    if (nt) q.set('t', nt)
    router.replace(`?${q.toString()}`, { scroll: false })
  }

  if (!data) return <p className="text-sm text-gray-400 py-10 text-center">불러오는 중…</p>
  const s = data.summary[m]
  const years = [...data.years].reverse().filter(x => !t || x.type === t)
  const full = years.filter(x => !x.partial)
  const worst = full.length ? full.reduce((a, b) => (b.r[m] < a.r[m] ? b : a)).y : null

  return (
    <>
      {/* 전략 탭 */}
      <div className="flex gap-1.5 mb-4 flex-wrap" role="tablist">
        {KS.map(k => (
          <button key={k} type="button" role="tab" aria-selected={m === k} onClick={() => go({ m: k })}
            className={`px-3 py-1.5 rounded-lg text-sm font-semibold border ${m === k
              ? 'bg-purple-600 border-purple-600 text-white dark:bg-purple-500 dark:border-purple-500'
              : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-300'}`}>
            {NAME[k]}
          </button>
        ))}
      </div>
      <div className="rounded-lg bg-gray-50 dark:bg-gray-900 px-4 py-3 mb-6 text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
        <p className="mb-1">{data.meta.strategies.find(x => x.k === m)?.rule}</p>
        <p className="text-gray-500 dark:text-gray-400">
          {data.meta.start} ~ {data.meta.end} · 연평균 {s.cagr.toFixed(1)}% (세금 뺀 뒤 {s.cagrTax?.toFixed(1)}%, 세금+수수료 {s.cagrNet?.toFixed(1)}%) ·
          최대 낙폭 {s.mdd.toFixed(0)}% · 매도 {s.sells}번 · 다시 산 {s.rebuys}번 중 판 값보다 비싸게 {s.whipsaw}번 · 보유한 날 {s.heldPct}%
        </p>
      </div>

      {/* 특정 연도: 세 전략 매매 나란히 */}
      {y && (
        <div className="mb-10">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-bold">{y}년 세 전략의 매매</h2>
            <button type="button" onClick={() => go({ y: null })} className="text-xs text-blue-500 hover:underline">연도 선택 해제</button>
          </div>
          {(() => {
            const yr = data.years.find(x => x.y === y)
            return yr && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                나스닥100 {pct(yr.ndx)} · 그해 최대 하락 {yr.dd.toFixed(0)}% ({TYPE[yr.type].label}) ·
                {KS.map(k => ` ${NAME[k]} ${pct(yr.r[k])}`).join(' ·')} · TQQQ 보유 {pct(yr.tq)}
              </p>
            )
          })()}
          {KS.map(k => (
            <div key={k} className="mb-4">
              <h3 className="text-sm font-semibold mb-1">{NAME[k]}</h3>
              <TradeTable rows={data.trades[k].filter(r => r.d.startsWith(String(y)))} />
            </div>
          ))}
        </div>
      )}

      {/* 연도별 */}
      <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
        <h2 className="text-lg font-bold">{NAME[m]} 연도별</h2>
        <div className="flex gap-1.5">
          {([null, 'up', 'dip', 'crash'] as const).map(x => (
            <button key={x ?? 'all'} type="button" onClick={() => go({ t: x })}
              className={`px-2 py-1 rounded text-xs font-semibold border ${t === x
                ? 'bg-gray-900 border-gray-900 text-white dark:bg-white dark:border-white dark:text-gray-900'
                : 'bg-white border-gray-200 text-gray-600 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-300'}`}>
              {x ? TYPE[x].label : '전체'}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto mb-10">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400">
              {['연도', '그해 최대 하락', '나스닥100', NAME[m], ...KS.filter(k => k !== m).map(k => NAME[k]), '보유한 날', '매매', ''].map((h, i) => (
                <th key={i} className="py-2 px-2 text-left font-medium whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300">
            {years.map(x => (
              <tr key={x.y} className={x.y === worst ? 'bg-red-50 dark:bg-red-500/10' : x.y === y ? 'bg-purple-50 dark:bg-purple-500/10' : ''}>
                <td className="py-1.5 px-2 font-mono">{x.y}{x.partial && '*'}</td>
                <td className="py-1.5 px-2 whitespace-nowrap">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold mr-1 ${TYPE[x.type].cls}`}>{TYPE[x.type].label}</span>
                  <span className="font-mono">{x.dd.toFixed(0)}%</span>
                </td>
                <td className="py-1.5 px-2 font-mono">{pct(x.ndx)}</td>
                <td className={`py-1.5 px-2 font-mono font-bold ${x.y === worst ? 'text-red-600 dark:text-red-400' : ''}`}>{pct(x.r[m])}</td>
                {KS.filter(k => k !== m).map(k => <td key={k} className="py-1.5 px-2 font-mono text-gray-500">{pct(x.r[k])}</td>)}
                <td className="py-1.5 px-2 font-mono text-gray-500">{x.held[m]}%</td>
                <td className="py-1.5 px-2 font-mono text-gray-500">{x.cnt[m]}</td>
                <td className="py-1.5 px-2">
                  <button type="button" onClick={() => { go({ y: x.y }); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                    className="text-xs text-blue-500 dark:text-blue-400 hover:underline whitespace-nowrap">매매 보기</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1.5">빨간 줄: 이 전략의 가장 나빴던 해 · * 1972년은 2월부터, 2026년은 10월 30일까지 · 보유한 날: 그해 TQQQ를 들고 있던 거래일 비율</p>
      </div>

      {/* 전체 매매 기록 */}
      <h2 className="text-lg font-bold mb-2">{NAME[m]} 전체 매매 기록 ({data.trades[m].length}번)</h2>
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
        &lsquo;판 값 대비 다시 산 값&rsquo;이 +면 판 값보다 비싸게 다시 산 것(헛매매)이다. 비율은 나스닥100 종가 기준.
      </p>
      <TradeTable rows={[...data.trades[m]].reverse()} />
    </>
  )
}

export default function RuleVsEmaDataPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-white">
      <Header activePage="posts" maxWidth="max-w-4xl" />
      <main className="max-w-4xl mx-auto px-6 py-16">
        <Link href="/posts/rule25-vs-ema200" className="text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 mb-6 inline-block">
          ← 글로 돌아가기
        </Link>
        <h1 className="text-2xl font-black mb-6">25% 룰 · S0 · 200일선 즉시 — 연도별·매매 데이터</h1>
        <Suspense fallback={<p className="text-sm text-gray-400 py-10 text-center">불러오는 중…</p>}>
          <Viewer />
        </Suspense>
      </main>
    </div>
  )
}
