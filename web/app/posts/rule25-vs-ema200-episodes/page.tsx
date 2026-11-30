import Link from 'next/link'
import Header from '@/components/Header'
import { EpGroups, EpPhases, EpList, ChopList } from '@/components/RuleVsEmaEpisodes'

function Tag({ children }: { children: string }) {
  return <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full">{children}</span>
}

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="text-xl font-bold mt-14 mb-4 text-gray-900 dark:text-white">{children}</h2>
}

function P({ children }: { children: React.ReactNode }) {
  return <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">{children}</p>
}

function Callout({ color = 'blue', children }: { color?: 'blue' | 'yellow' | 'green' | 'purple'; children: React.ReactNode }) {
  const styles = {
    blue:   'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-500/10 dark:border-blue-500/30 dark:text-blue-200',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-800 dark:bg-yellow-500/10 dark:border-yellow-500/30 dark:text-yellow-200',
    green:  'bg-green-50 border-green-200 text-green-800 dark:bg-green-500/10 dark:border-green-500/30 dark:text-green-200',
    purple: 'bg-purple-50 border-purple-200 text-purple-800 dark:bg-purple-500/10 dark:border-purple-500/30 dark:text-purple-200',
  }
  return <div className={`border rounded-xl px-5 py-4 mb-6 text-sm leading-relaxed ${styles[color]}`}>{children}</div>
}

const L = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className="text-blue-600 dark:text-blue-400 underline">{children}</Link>
)

export default function EpisodesPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-white">
      <Header activePage="posts" maxWidth="max-w-4xl" />

      <main className="max-w-3xl mx-auto px-6 py-16">
        <div className="mb-12">
          <Link href="/posts" className="text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors mb-6 inline-block">
            ← 목록으로
          </Link>
          <h1 className="text-3xl font-black leading-tight mb-4">
            하락장 21번을 하나씩 — 급락·짧은 조정·긴 하락·출렁장에서 이긴 규칙
          </h1>
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-sm text-gray-400">2026-11-30</span>
            {['인출식', '25% 룰', 'S0', 'EMA200', '하락장', '백테스트'].map(t => <Tag key={t}>{t}</Tag>)}
          </div>
        </div>

        <P>
          <L href="/posts/rule25-vs-ema200">앞 글</L>에서 25% 룰 · S0 · 200일선 즉시를 해마다 비교했다.
          그런데 하락장은 달력에 맞춰 오지 않는다. 2008년 금융위기는 2007년 10월에 시작해 2008년 11월에 바닥을 쳤고, 2020년 코로나는 한 달 만에 끝났다.
          그래서 이번에는 1972년 이후 나스닥100이 15% 넘게 빠진 하락장 21번을 하나씩 떼어,
          <strong> 고점부터 바닥까지(지키기)</strong>와 <strong>바닥부터 1년(따라잡기)</strong>를 나눠 봤다.
          큰 하락 없이 200일 지수이동평균(EMA200, 이하 200일선) 근처를 오르내린 출렁장 해도 따로 모았다.
        </P>

        <Callout color="green">
          <strong>결론: 하락의 모양마다 이긴 규칙이 달랐다.</strong><br />
          · <strong>급락(4번)</strong> — 200일선 즉시가 4번 모두 이겼다. 가장 먼저 팔고 가장 먼저 다시 산다. S0는 바닥 근처에서 팔고 반등 뒤에 다시 사서 가장 나빴다.<br />
          · <strong>짧은 조정(11번)</strong> — 25% 룰이 이겼다(평균 +36%). 거의 팔지 않으니 반등을 다 탄다. 즉시는 평균 11번 사고팔다 반등을 놓쳤다.<br />
          · <strong>긴 하락(6번)</strong> — 25% 룰이 가장 크게 잃었다(평균 −47%). 즉시(−5%)와 S0(−10%)는 비슷하게 잘 지켰는데, <strong>S0는 매매가 즉시의 6분의 1</strong>이었다.<br />
          · <strong>출렁장(6번)</strong> — 25% 룰이 이겼고 즉시는 헛매매로 제자리(+0.3%)였다.
        </Callout>

        <H2>네 가지 구간 한눈에</H2>
        <P>
          하락장은 바닥까지 걸린 시간과 깊이로 나눴다. 3개월 안에 25% 넘게 빠지면 급락, 1년 넘게 빠지면 긴 하락, 나머지는 짧은 조정이다.
          수익률은 고점 종가에 들고 있던 1원이 바닥 1년 뒤에 얼마가 됐는지다.
        </P>
        <EpGroups />

        <P>
          같은 구간을 &lsquo;지키기&rsquo;와 &lsquo;따라잡기&rsquo;로 쪼개면 각 규칙의 성격이 그대로 드러난다.
        </P>
        <EpPhases />
        <P>
          200일선 즉시는 모든 구간에서 <strong>지키기</strong>가 가장 좋았다(급락 −44.5%, 짧은 조정 −41.4%, 긴 하락 −48.2%는 S0와 같음).
          25% 룰은 <strong>짧은 조정에서 따라잡기</strong>가 압도적이다(+186.4%). 팔지 않았으니 반등 첫날부터 다 탄다.
          반대로 긴 하락에서는 지키기가 −70.7%로 셋 중 가장 나빴다.
        </P>

        <H2>1. 급락 — 200일선 즉시가 4번 모두 이겼다</H2>
        <EpList group="fast" />
        <P>
          급락은 200일선을 깨는 순간부터 시간 싸움이다. 즉시는 깨진 다음 날 팔고, 회복해 200일선을 넘는 다음 날 다시 산다.
          2020년 코로나에서 즉시는 3월 10일에 팔고 4월 9일에 다시 사서 바닥 1년 뒤 +96%였다.
          25% 룰은 3월 13일에 팔고 4월 30일에 다시 사서 +25%, S0는 바닥(3월 20일)이 지난 4월 1일에야 팔고 4월 30일에 다시 사서 −10%였다.
          S0의 15일 기다림이 급락에서는 &lsquo;바닥에서 팔고 꼭대기에서 사는&rsquo; 결과가 됐다.
        </P>
        <P>
          다만 1987년 블랙 먼데이처럼 하루에 20% 넘게 빠지면 어떤 규칙도 지키지 못했다. 즉시도 폭락 당일 종가에 팔아 셋 다 −72~−80%였다.
        </P>

        <H2>2. 짧은 조정 — 25% 룰이 이겼다, 팔지 않았기 때문에</H2>
        <EpList group="short" />
        <P>
          11번 중 25% 룰이 판 것은 1989년 한 번뿐이다. 나머지는 −15~−23%에서 멈춰 25% 선에 닿지 않았다.
          그래서 25% 룰의 결과는 TQQQ를 그냥 들고 있는 것과 거의 같다(평균 +36.3% vs +38.0%).
          이런 조정은 대부분 몇 달 만에 V자로 돌아왔고, 바닥 1년 뒤 25% 룰은 평균 +186%를 탔다.
        </P>
        <P>
          즉시는 이 11번에서 평균 11번 사고팔았다. 1992년에는 22번이었다. 200일선을 깨고 팔았다가, 며칠 뒤 다시 넘으면 사고, 또 깨면 판다.
          2018년(25% 룰 +14.5% vs 즉시 −7.6%), 2025년 관세 전쟁(+8.7% vs +5.7%)이 그렇다.
          S0는 여기서 가장 나빴다. 바닥 근처에서 15일을 채워 팔고, 반등이 한참 진행된 뒤 15일을 채워 다시 산다(2018년 −17.6%, 2025년 −29.8%).
        </P>

        <H2>3. 긴 하락 — 25% 룰이 가장 크게 잃었다, S0는 적게 사고팔며 잘 지켰다</H2>
        <EpList group="long" />
        <P>
          25% 룰의 약점이 여기서 나온다. 1년 이상 이어지는 하락장에도 중간에 큰 반등이 있다. 25% 룰은 200일선 위로 15일만 버티면 다시 사는데,
          아직 1년 최고 종가가 옛 고점 그대로라 조금만 다시 빠져도 곧바로 −25% 아래가 되어 또 판다.
          닷컴 붕괴 때 25% 룰은 2000년 4월부터 10월까지 네 번 사고팔았고, 금융위기 때는 2008년 3월에 팔고 5월에 다시 샀다가 리먼 파산 직전인 9월에 또 팔았다.
          그사이 판 값보다 비싸게 다시 사서 손실이 커졌다. 6번 평균 −46.6%로 TQQQ를 그냥 들고 있는 것(−58.5%)보다 조금 나은 정도다.
        </P>
        <P>
          S0와 즉시는 비슷하게 잘 지켰다(−9.8% vs −5.0%). 차이는 매매 횟수다. 즉시는 평균 14.8번, S0는 2.5번 사고팔았다.
          닷컴 붕괴 때 S0는 2000년 10월에 한 번 팔고 2003년 5월에 다시 샀다. 2년 반 동안 아무것도 하지 않았다.
          2021~22년 물가·금리 급등장에서는 S0가 셋 중 1등이었다(+0.7% vs 즉시 −11.6% vs 25% 룰 −34.0%). 즉시는 20번 사고팔며 반등마다 걸렸다.
          천천히 길게 빠질수록 S0의 15일 기다림이 &lsquo;잡음 거르기&rsquo;로 작동한다. 매매가 적으니 세금도 훨씬 적게 낸다.
        </P>

        <H2>4. 출렁장 — 즉시는 헛매매로 제자리</H2>
        <P>
          큰 하락은 없었는데(그해 최대 하락 20% 미만) 나스닥100이 200일선 근처를 오르내려 즉시가 한 해 8번 이상 사고판 해다.
          하락장 기간과 겹치는 해는 뺐다.
        </P>
        <ChopList />
        <P>
          25% 룰은 이 6년 동안 한 번도 팔지 않았고 TQQQ를 그냥 들고 있는 것과 같았다(평균 +34.7%). 즉시는 평균 11.5번 사고팔아 +0.3%에 그쳤다.
          2011년이 가장 심했다. 즉시 16번 매매에 −50.6%, 25% 룰은 −10.7%였다.
        </P>

        <Callout color="yellow">
          <strong>정리 — 어느 규칙도 모든 하락에 강하지 않다</strong><br />
          · <strong>25% 룰</strong>: 짧은 조정·출렁장(17번)에 강하고, 긴 하락(6번)에 약하다. 55년 중 짧은 조정과 출렁장이 훨씬 자주 와서 전체 성적이 좋다.<br />
          · <strong>200일선 즉시</strong>: 급락·긴 하락(10번)을 가장 잘 막는다. 대신 짧은 조정·출렁장마다 평균 11번씩 사고팔아 수익을 내준다.<br />
          · <strong>S0</strong>: 긴 하락에서는 즉시만큼 지키면서 매매가 훨씬 적다. 하지만 급락과 짧은 조정에서는 바닥에서 팔고 반등 뒤에 사서 가장 나쁘다.<br />
          지금 하락이 어떤 모양일지는 그 하락이 끝나야 안다. 그래서 하나를 고른다면 &lsquo;자주 오는 하락&rsquo;에 강한 25% 룰이고,
          그 대가로 &lsquo;드물게 오는 긴 하락&rsquo;에서 크게 잃을 수 있다는 걸 받아들여야 한다.
        </Callout>

        <Callout color="blue">
          <strong>이 비교의 한계</strong><br />
          · 세전, 생활비 인출 없이 1원을 굴린 결과다. 매매가 많은 즉시는 세금을 내면 더 불리해진다(<L href="/posts/rule25-vs-ema200">앞 글</L> 참고).<br />
          · 하락장 목록과 고점·바닥 날짜는 지나고 나서 정한 것이다. 한창 빠질 때는 이게 급락인지 긴 하락인지 알 수 없다.<br />
          · 21번이라 묶음마다 4~11번뿐이다. 한두 번만 달라져도 평균이 크게 움직인다.<br />
          · 1970~2000년대 TQQQ는 합성 가격이다.
        </Callout>

        <P>
          하락장마다 세 규칙이 언제 사고팔았는지는 <L href="/posts/rule25-vs-ema200-episodes/data">데이터 페이지</L>에 있다.
          해마다 나눈 비교는 <L href="/posts/rule25-vs-ema200">25% 룰 · S0 · 200일선 즉시 — 어느 해에 어느 전략이 이겼나</L>,
          하락장의 원인과 그때 경제 지표는 하락장 분석 데이터(사이트의 하락장 유형 분류)에서 가져왔다.
        </P>
      </main>
    </div>
  )
}
