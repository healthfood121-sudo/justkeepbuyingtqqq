import Link from 'next/link'
import Header from '@/components/Header'
import { RveSummary, RveCurve, RveByType, RveYears } from '@/components/RuleVsEma'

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

export default function Rule25VsEma200Page() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-white">
      <Header activePage="posts" maxWidth="max-w-4xl" />

      <main className="max-w-3xl mx-auto px-6 py-16">
        <div className="mb-12">
          <Link href="/posts" className="text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors mb-6 inline-block">
            ← 목록으로
          </Link>
          <h1 className="text-3xl font-black leading-tight mb-4">
            25% 룰 · S0 · 200일선 즉시 — 어느 해에 어느 전략이 이겼나
          </h1>
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-sm text-gray-400">2026-11-30</span>
            {['인출식', '25% 룰', 'S0', 'EMA200', '연도별', '백테스트'].map(t => <Tag key={t}>{t}</Tag>)}
          </div>
        </div>

        <P>
          사이트의 매매 규칙은 모두 나스닥100 종가 하나로 판단한다. 그런데 &lsquo;언제 파느냐&rsquo;를 정하는 방법이 세 가지 있다.
          1년 최고 종가에서 25% 빠지면 파는 <strong>25% 룰</strong>, 200일 지수이동평균(EMA200, 이하 200일선) 아래로 15일 연속 마감하면 파는 <strong>S0</strong>,
          그리고 200일선 아래로 한 번만 마감해도 바로 파는 <strong>200일선 즉시</strong>다.
          전체 기간 결과 하나로 비교하면 어느 해에 무엇이 좋았는지가 묻힌다. 그래서 1972년부터 2026년까지 해마다 따로 나눠 봤다.
        </P>

        <div className="overflow-x-auto mb-6">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 text-xs">
                <th className="py-2 px-2 text-left font-medium">전략</th>
                <th className="py-2 px-2 text-left font-medium">파는 때</th>
                <th className="py-2 px-2 text-left font-medium">다시 사는 때</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300">
              <tr><td className="py-2 px-2 font-semibold text-purple-600 dark:text-purple-300 whitespace-nowrap">25% 룰</td><td className="py-2 px-2">1년 최고 종가보다 25% 아래로 마감</td><td className="py-2 px-2">200일선 위로 15일 연속 마감</td></tr>
              <tr><td className="py-2 px-2 font-semibold text-blue-600 dark:text-blue-300 whitespace-nowrap">S0</td><td className="py-2 px-2">200일선 아래로 15일 연속 마감</td><td className="py-2 px-2">200일선 위로 15일 연속 마감</td></tr>
              <tr><td className="py-2 px-2 font-semibold text-green-600 dark:text-green-300 whitespace-nowrap">200일선 즉시</td><td className="py-2 px-2">200일선 아래로 마감 (1일)</td><td className="py-2 px-2">200일선 위로 마감 (1일)</td></tr>
            </tbody>
          </table>
          <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1.5">
            셋 다 신호가 난 다음 거래일 종가에 TQQQ를 전부 사고판다(사이트 신호와 같은 방식). 판 돈은 현금(기준금리 −0.4%p, 이자소득세 뗀 뒤)으로 둔다.
            TQQQ는 운용보수와 스왑 비용을 넣은 합성 가격이다.
          </p>
        </div>

        <Callout color="green">
          <strong>결론: 해마다 이긴 전략이 달랐고, 갈린 기준은 &lsquo;그해 얼마나 깊이 빠졌나&rsquo;였다.</strong><br />
          · <strong>순탄한 해와 조정이 있던 해에는 25% 룰이 가장 많이 벌었다.</strong> 거의 팔지 않으니 상승을 다 탄다. 200일선 즉시는 이런 해에도 한 해 4~8번 사고팔다 수익을 깎았다.<br />
          · <strong>폭락한 해에는 200일선 즉시가 훨씬 덜 잃었다</strong>(평균 −5% vs 25% 룰 −26%). 25% 룰은 이미 25% 빠진 뒤에야 판다.<br />
          · <strong>55년 전체로는 세금 전에는 200일선 즉시(연 20.8%), 세금을 내면 25% 룰(연 18.0%)이 1등</strong>이다. 즉시는 158번 팔면서 이익이 날 때마다 세금을 낸다.<br />
          · <strong>S0는 어느 쪽에서도 1등이 아니었다.</strong> 세금을 내면 셋 중 가장 낮다(연 15.1%).
        </Callout>

        <H2>55년 전체 성적</H2>
        <P>
          1972년 2월에 1원을 넣고 2026년 10월까지 규칙대로만 사고팔았을 때다. 세금 전 숫자만 보면 200일선 즉시가 가장 높고 최대 낙폭도 가장 얕다(−80%).
          하지만 즉시는 55년 동안 158번 팔았다. 한 해 3번꼴이다. 판 해에 이익이 나 있으면 그해에 양도세(22%)를 낸다.
          세금을 넣으면 순서가 바뀌어 25% 룰이 1등이 된다. 매매 1번마다 수수료와 호가 차이 0.1%를 더 빼면 차이가 더 벌어진다.
        </P>
        <RveSummary />

        <RveCurve />
        <P>
          그래프에서 세 선은 1990년대까지 엎치락뒤치락하다가 두 번 크게 갈린다. 2000~2002년에는 셋 다 크게 잃었고, 2008년에는 200일선 즉시가 덜 잃으면서 앞서 나갔다.
          2020년 코로나 급락에서는 즉시가 빨리 팔고 빨리 다시 사서 한 해 +167%를 냈다. 회색 점선(TQQQ 계속 보유)이 아래에 처진 것을 보면 셋 다 매도 규칙 덕분에 살아남았다는 점은 같다.
        </P>

        <H2>해의 유형별로 보면 — 갈린 기준은 &lsquo;그해 얼마나 빠졌나&rsquo;</H2>
        <P>
          53년(1972·2026년 제외)을 나스닥100이 그해 안에서 가장 깊이 빠진 정도로 세 묶음으로 나눴다.
          그해 최대 하락이 15% 미만이면 순탄한 해, 15~25%면 조정이 있던 해, 25% 이상이면 폭락한 해다.
        </P>
        <RveByType />

        <P>
          <strong>순탄한 해(24번)</strong>에는 25% 룰이 평균 +74.9%로 가장 높았다. 25% 룰은 이런 해에 거의 팔지 않는다(한 해 0.2번).
          200일선 즉시는 주가가 200일선 근처를 오르내릴 때마다 사고팔아 한 해 평균 4.2번 매매했고, 평균 +69.0%에 그쳤다.
          1996년(25% 룰 +118.7% vs 즉시 +38.5%), 2012년(+45.4% vs +13.8%)이 그런 해다.
        </P>
        <P>
          <strong>조정이 있던 해(19번)</strong>에는 혼자 이긴 횟수는 200일선 즉시가 9번으로 가장 많았지만, 평균은 25% 룰(+26.5%)이 즉시(+22.9%)보다 높았다.
          즉시는 이기는 해가 잦은 대신 지는 해에 크게 졌다. 1992년(25% 룰 +5.0% vs 즉시 −28.0%, 즉시 18번 매매), 2011년(−10.7% vs −50.6%, 16번)이 그렇다.
          200일선을 살짝 깼다가 바로 회복하는 조정을 매번 따라다닌 결과다.
        </P>
        <P>
          <strong>폭락한 해(10번)</strong>는 정반대다. 200일선 즉시가 평균 −4.7%로 압도적으로 덜 잃었고, 25% 룰(−25.5%)과 S0(−22.3%)는 비슷하게 크게 잃었다.
          2008년 즉시 −35.9% vs 25% 룰 −69.4%, 2020년 즉시 +166.5% vs 25% 룰 +70.4% vs S0 +23.0%.
          25% 룰은 25% 빠진 뒤에야 팔고, S0는 15일을 기다리는 동안 더 빠진다. 다만 2022년처럼 천천히 길게 빠진 해에는 S0(−41.5%)가 가장 나았다.
        </P>

        <Callout color="yellow">
          <strong>200일선 즉시의 대가 — 헛매매</strong><br />
          즉시는 158번 판 뒤 다시 산 158번 중 <strong>119번을 판 값보다 비싸게</strong> 다시 샀다. 보통 팔고 5일 만에, 판 값보다 1.6% 높게 다시 산다.
          한 번은 작아도 55년이면 쌓인다. 순탄한 해에 25% 룰에 뒤진 이유가 이것이고, 세금까지 내면 전체 순위가 바뀌는 이유도 이것이다.
          실제로 따라 한다면 매일 종가를 확인하고 한 해 평균 6번(많은 해는 18번) 주문을 넣어야 한다. 25% 룰은 55년에 15번 팔았다.
        </Callout>

        <H2>연도별 전체</H2>
        <P>
          해마다 이긴 전략은 굵은 글씨와 왼쪽 색 줄로 표시했다. 셋 다 그해 내내 같은 상태였던 해(내내 들고 있었던 1995·1999·2014·2017·2021·2024년, 내내 현금이었던 1974·2001·2002년 등)는 결과가 같아 표시가 없다.
          줄 끝의 &lsquo;데이터 →&rsquo;를 누르면 그해 세 전략이 언제 사고팔았는지 볼 수 있다.
        </P>
        <RveYears />

        <H2>그래서 어떤 전략을 쓰나</H2>
        <P>
          앞으로 어느 해가 순탄할지 폭락할지는 미리 알 수 없다. 그러니 &lsquo;평균적으로 어떤 해가 더 많았나&rsquo;와 &lsquo;세금과 수고를 뺀 뒤에 무엇이 남나&rsquo;로 고를 수밖에 없다.
          55년 중 순탄하거나 조정만 있던 해가 43번, 폭락한 해가 10번이었다. 25% 룰은 많은 해에 이기고 드문 해에 크게 지는 전략이고,
          200일선 즉시는 드문 해를 잘 막는 대신 많은 해에 조금씩 내주는 전략이다. 세금을 내면 25% 룰이 남는 돈이 더 많다.
        </P>
        <ul className="space-y-2 mb-6 text-sm text-gray-600 dark:text-gray-300 leading-relaxed list-disc pl-5">
          <li><strong>25% 룰</strong>: 세금 낸 뒤 1등(연 18.0%), 55년에 15번 매도. 폭락한 해에는 크게 잃는다는 걸 받아들여야 한다. 사이트의 메인 전략이다.</li>
          <li><strong>200일선 즉시</strong>: 세금 전 1등(연 20.8%), 최대 낙폭이 가장 얕다(−80%). 대신 한 해 평균 3번 팔고 대부분은 헛매매다. 세금과 수수료를 내면 2등(연 16.6%).</li>
          <li><strong>S0</strong>: 세 전략 중 세금 낸 뒤 가장 낮다(연 15.1%). 15일을 기다리는 게 파는 쪽에서는 늦고, 사는 쪽에서는 비싸게 만들었다.</li>
        </ul>
        <Callout color="blue">
          <strong>이 비교의 한계</strong><br />
          · 생활비를 꺼내지 않고 1원을 굴린 결과다. 매달 생활비를 꺼내는 인출식 비교는 <Link href="/posts/withdrawal-full-period" className="underline">모든 인출 전략 전체 기간 비교</Link>에 있다.<br />
          · 세금은 기본공제(1년 250만 원)를 빼지 않았다. 굴리는 돈이 작으면 공제 덕에 매매가 잦은 즉시가 덜 손해 본다.<br />
          · 1970~2000년대 TQQQ는 합성 가격이다. 환율은 넣지 않았다.<br />
          · 해의 유형은 지나고 나서 나눈 것이다. 그해가 어떤 해일지 미리 알 수 있었다면 이 비교가 필요 없다.
        </Callout>

        <P>
          연도별·전략별 매매 기록 전체는 <Link href="/posts/rule25-vs-ema200/data" className="text-blue-600 dark:text-blue-400 underline">데이터 페이지</Link>에 있다.
          하락장을 달력 대신 고점·바닥으로 하나씩 떼어 본 비교는 <Link href="/posts/rule25-vs-ema200-episodes" className="text-blue-600 dark:text-blue-400 underline">하락장 21번을 하나씩</Link>에 있다.
          25% 룰의 기준값을 바꿔 본 검증은 <Link href="/posts/rule25-sensitivity" className="text-blue-600 dark:text-blue-400 underline">25% 룰, 왜 하필 25%인가</Link>에 있다.
        </P>
      </main>
    </div>
  )
}
