'use client'

import { Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/Header'
import { KS, NAME, pct } from '@/components/RuleVsEma'
import { useEpData, GROUP, type ETrade, type Episode } from '@/components/RuleVsEmaEpisodes'

function Trades({ rows }: { rows: ETrade[] }) {
  if (!rows.length) return <p className="text-xs text-gray-400 py-2">매매 없음 (계속 같은 상태)</p>
  return (
    <div className="flex flex-wrap gap-1.5 py-1">
      {rows.map((r, i) => (
        <span key={i} className={`text-[11px] font-mono px-1.5 py-0.5 rounded ${r.a === '매도'
          ? 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300' : 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300'}`}>
          {r.d} {r.a}
        </span>
      ))}
    </div>
  )
}

const row = 'py-1.5 px-2 font-mono whitespace-nowrap'

function EpisodeDetail({ e }: { e: Episode }) {
  const parts: { k: 'down' | 'up' | 'total'; label: string }[] = [
    { k: 'down', label: `고점 → 바닥 (${e.peak} → ${e.trough})` },
    { k: 'up', label: `바닥 → 1년 (→ ${e.end})` },
    { k: 'total', label: '합계' },
  ]
  return (
    <div className="mb-8">
      <h2 className="text-lg font-bold mb-1">{e.name}</h2>
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold mr-1 ${GROUP[e.group].cls}`}>{GROUP[e.group].label}</span>
        나스닥100 {e.depth}% · 바닥까지 {e.months}개월 · 고점 회복까지 {e.recoverMonths}개월 · {e.cause}
      </p>
      <div className="overflow-x-auto mb-3">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400">
              <th className="py-2 px-2 text-left font-medium">구간</th>
              {KS.map(k => <th key={k} className="py-2 px-2 text-left font-medium whitespace-nowrap">{NAME[k]}</th>)}
              <th className="py-2 px-2 text-left font-medium whitespace-nowrap">TQQQ 보유</th>
              <th className="py-2 px-2 text-left font-medium whitespace-nowrap">나스닥100</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300">
            {parts.map(p => {
              const r = e[p.k]
              const top = Math.max(...KS.map(k => r[k]))
              return (
                <tr key={p.k} className={p.k === 'total' ? 'font-semibold' : ''}>
                  <td className="py-1.5 px-2 whitespace-nowrap text-gray-500">{p.label}</td>
                  {KS.map(k => <td key={k} className={`${row} ${r[k] === top ? 'text-gray-900 dark:text-white font-bold' : ''} ${r[k] <= -50 ? 'text-red-600 dark:text-red-400' : ''}`}>{pct(r[k])}</td>)}
                  <td className={`${row} text-gray-400`}>{pct(r.TQ)}</td>
                  <td className={`${row} text-gray-400`}>{pct(r.NDX)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {KS.map(k => (
        <div key={k} className="mb-2">
          <p className="text-xs font-semibold">{NAME[k]} <span className="font-normal text-gray-400">· {e.cnt[k]}번</span></p>
          <Trades rows={e.trades[k]} />
        </div>
      ))}
    </div>
  )
}

function Viewer() {
  const params = useSearchParams()
  const router = useRouter()
  const data = useEpData()
  if (!data) return <p className="text-sm text-gray-400 py-10 text-center">불러오는 중…</p>
  const e = params.get('e'), c = params.get('c'), g = params.get('g')
  const go = (q: string) => router.replace(`?${q}`, { scroll: false })

  const ep = data.episodes.find(x => x.key === e) ?? (!c && !g ? data.episodes.find(x => x.key === '2007') : undefined)
  const ch = c ? data.chop.find(x => String(x.y) === c) : g === 'chop' ? data.chop[0] : undefined
  const list = data.episodes.filter(x => !g || g === 'chop' || x.group === g)
  const worst = data.episodes.reduce((a, b) => (b.total.RULE25 < a.total.RULE25 ? b : a)).key

  return (
    <>
      {/* 고르기 */}
      <div className="flex flex-wrap gap-1.5 mb-6">
        {data.episodes.map(x => (
          <button key={x.key} type="button" onClick={() => go(`e=${x.key}`)}
            className={`text-[11px] px-2 py-1 rounded border ${ep?.key === x.key && !ch
              ? 'bg-purple-600 border-purple-600 text-white' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
            {x.name}
          </button>
        ))}
        {data.chop.map(x => (
          <button key={x.y} type="button" onClick={() => go(`c=${x.y}`)}
            className={`text-[11px] px-2 py-1 rounded border ${ch?.y === x.y
              ? 'bg-gray-800 border-gray-800 text-white dark:bg-white dark:text-gray-900' : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
            출렁장 {x.y}
          </button>
        ))}
      </div>

      {ep && !ch && <EpisodeDetail e={ep} />}
      {ch && (
        <div className="mb-8">
          <h2 className="text-lg font-bold mb-1">출렁장 {ch.y}년</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
            그해 최대 하락 {ch.dd.toFixed(0)}% · 200일선 ±3% 안에 있던 날 {ch.near}% ·
            {KS.map(k => ` ${NAME[k]} ${pct(ch.total[k])}`).join(' ·')} · TQQQ 보유 {pct(ch.total.TQ)}
          </p>
          {KS.map(k => (
            <div key={k} className="mb-2">
              <p className="text-xs font-semibold">{NAME[k]} <span className="font-normal text-gray-400">· {ch.cnt[k]}번</span></p>
              <Trades rows={ch.trades[k]} />
            </div>
          ))}
        </div>
      )}

      {/* 전체 표 */}
      <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
        <h2 className="text-lg font-bold">하락장 21번 전체</h2>
        <div className="flex gap-1.5">
          {([null, 'fast', 'short', 'long'] as const).map(x => (
            <button key={x ?? 'all'} type="button" onClick={() => go(x ? `g=${x}` : '')}
              className={`px-2 py-1 rounded text-xs font-semibold border ${(g ?? null) === x
                ? 'bg-gray-900 border-gray-900 text-white dark:bg-white dark:border-white dark:text-gray-900'
                : 'bg-white border-gray-200 text-gray-600 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-300'}`}>
              {x ? GROUP[x].label : '전체'}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400">
              {['하락장', '구간', '고점', '바닥', '깊이', ...KS.map(k => `${NAME[k]} 합계`), '매매', ''].map((h, i) => (
                <th key={i} className="py-2 px-2 text-left font-medium whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300">
            {list.map(x => (
              <tr key={x.key} className={x.key === worst ? 'bg-red-50 dark:bg-red-500/10' : x.key === ep?.key ? 'bg-purple-50 dark:bg-purple-500/10' : ''}>
                <td className="py-1.5 px-2 whitespace-nowrap font-semibold">{x.name}</td>
                <td className="py-1.5 px-2 whitespace-nowrap"><span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold whitespace-nowrap ${GROUP[x.group].cls}`}>{GROUP[x.group].label}</span></td>
                <td className={row}>{x.peak}</td>
                <td className={row}>{x.trough}</td>
                <td className={row}>{x.depth}%</td>
                {KS.map(k => <td key={k} className={`${row} ${x.win.includes(k) ? 'font-bold text-gray-900 dark:text-white' : ''}`}>{pct(x.total[k])}</td>)}
                <td className={`${row} text-gray-500`}>{KS.map(k => x.cnt[k]).join(' · ')}</td>
                <td className="py-1.5 px-2">
                  <button type="button" onClick={() => { go(`e=${x.key}`); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                    className="text-xs text-blue-500 dark:text-blue-400 hover:underline whitespace-nowrap">자세히</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1.5">
          합계: 고점 종가부터 바닥 1년 뒤까지 · 굵은 글씨: 그 하락장에서 이긴 규칙 · 빨간 줄: 25% 룰이 가장 크게 잃은 하락장 · 매매: 25%·S0·즉시 · 세전
        </p>
      </div>
    </>
  )
}

export default function EpisodesDataPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-white">
      <Header activePage="posts" maxWidth="max-w-4xl" />
      <main className="max-w-4xl mx-auto px-6 py-16">
        <Link href="/posts/rule25-vs-ema200-episodes" className="text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 mb-6 inline-block">
          ← 글로 돌아가기
        </Link>
        <h1 className="text-2xl font-black mb-6">하락장·출렁장별 세 규칙 데이터</h1>
        <Suspense fallback={<p className="text-sm text-gray-400 py-10 text-center">불러오는 중…</p>}>
          <Viewer />
        </Suspense>
      </main>
    </div>
  )
}
