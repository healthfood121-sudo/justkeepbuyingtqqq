import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'

// 에르메스 역대 경영자 인터뷰 모음 — 언론 인터뷰·방송·기자회견·주주총회·실적 발표 자리에서 한 말을 날짜순으로.
// 원문 기사 대부분은 이 작업 환경에서 직접 열 수 없어, 검색으로 확인한 보도 내용을 정리했다(출처 링크를 단다).
// 원문을 직접 확인하지 못한 말은 (보도), 날짜가 엇갈리는 것은 그 사실을 적었다. 서버에서 로그인 확인 뒤에만 그린다.

type Src = { label: string; url: string }
type Q = { en: string; ko: string }
type Item = {
  date: string        // 화면에 보이는 날짜
  kind: string        // 인터뷰·방송·기자회견 등
  outlet: string      // 매체·자리
  ctx: string         // 그때 상황
  why: string         // 왜 이 말을 했나(어떤 자리였나)
  said: string[]      // 무슨 말을 했나(우리말 요약)
  q?: Q[]             // 짧은 원문 인용
  src: Src[]
  note?: string       // 확인 수준·주의
}
type Letter = {
  year: string        // 어느 해 보고서인가
  pub: string         // 언제 나왔나
  title: string       // 편지 제목(그해 주제)
  by: string          // 누가 썼나
  ctx: string         // 그해 상황
  gist: string[]      // 무슨 말을 했나
  q?: Q               // 짧은 원문 인용
  url: string
}
type Era = { id: string; name: string; years: string; who: string; intro: string[]; items: Item[]; letters?: Letter[]; lettersNote?: string; undated?: { t: string; src: Src }[] }

const ERAS: Era[] = [
  {
    id: 'founders', name: '창업 가문 — 티에리·샤를에밀·에밀모리스 에르메스', years: '1837~1951', who: '1~3대',
    intro: [
      '1837년 티에리 에르메스가 파리에 말 마구 공방을 열었다. 1880년 아들 샤를에밀이 지금의 본점 자리(포부르 생토노레 24번지)로 옮겨 가게를 냈고, 이어 손자 에밀모리스가 회사를 이끌며 자동차 시대에 맞춰 가죽 가방·여행용품으로 사업을 넓혔다. 1922년에는 지퍼(당시 이름 "클로즈올") 독점 사용권을 따냈다(공식 역사).',
      '**이 시기에는 신문·방송 인터뷰 기록을 찾지 못했다.** 세 사람의 말로 전해지는 것은 회사 역사책에 남은 철학 정도다 — 에밀모리스는 회사의 정체성을 "가죽, 스포츠, 그리고 세련된 우아함의 전통"으로 요약했다고 전해진다(위키백과, 실제 발언 여부는 확인 못 함).',
    ],
    items: [],
  },
  {
    id: 'robert', name: '로베르 뒤마', years: '1951~1978', who: '4대(에밀모리스의 사위)',
    intro: [
      '에밀모리스에게 딸만 있어, 사위 로베르 뒤마가 1951년 회사를 이어받았다. 뒤마 가문이 에르메스를 이끌기 시작한 출발점이다. 켈리 백(1930년대 디자인, 1956년 그레이스 켈리 사진으로 유명해짐), 첫 실크 스카프, 앵커 체인(샹닥크르) 팔찌 같은 대표 상품을 직접 만들었다(공식 역사).',
      '**언론 인터뷰 기록은 찾지 못했다.** 1970년대 에르메스는 지금보다 훨씬 작은 가족 회사였고, 경영자가 언론에 나서는 일이 드물었다. 1978년 그가 세상을 떠나자 아들 장루이가 회장이 됐다.',
    ],
    items: [],
  },
  {
    id: 'jld', name: '장루이 뒤마', years: '1978~2006', who: '5대(로베르의 아들)',
    intro: [
      '작은 파리 가죽 공방을 세계 명품 회사로 키운 사람. 1982년 매출 약 8,200만 달러에서 은퇴 무렵 약 20억 달러로 키웠고(위키백과), 1984년 버킨 백을 만들었으며, 1993년 주식시장에 상장했다. 인터뷰를 많이 하지 않았고, 영어 인터뷰는 특히 드물었다.',
    ],
    items: [
      {
        date: '1984년', kind: '일화(기내 대화)', outlet: '파리발 런던행 비행기',
        ctx: '장루이 뒤마가 회장이 된 지 6년째. 에르메스는 아직 프랑스 밖에서 크게 알려지지 않은 회사였다.',
        why: '인터뷰가 아니라 우연한 대화다. 옆자리에 앉은 배우 제인 버킨이 "아기 엄마가 쓸 만큼 크고 실용적인 가방이 없다"고 하자, 뒤마가 그 자리에서 가방을 스케치했다는 이야기로 전해진다.',
        said: ['이 대화에서 버킨 백이 나왔다(1984년 출시). 세부 내용(누가 먼저 스케치했는지 등)은 전하는 사람마다 조금씩 다르다.'],
        src: [{ label: '위키백과 — 버킨 백', url: 'https://en.wikipedia.org/wiki/Birkin_bag' }, { label: '에르메스 공식 역사', url: 'https://www.hermes.com/us/en/content/235056-six-generations-of-artisans/' }],
      },
      {
        date: '1993년(방송일 12월 8일, 8월이라는 자료도 있음)', kind: '방송 인터뷰', outlet: '미국 PBS 「찰리 로즈」',
        ctx: '그해 6월 에르메스가 파리 증시에 상장했다. 가문이 지분 대부분을 그대로 가진 채 일부만 시장에 내놓았다.',
        why: '상장 직후 미국 시청자에게 회사를 소개하는 자리. 장루이 뒤마가 영어로 한 보기 드문 인터뷰로 꼽힌다.',
        said: ['찰리 로즈 쪽 소개에 따르면 "회사의 성공"에 대해 이야기했다. 영상(약 15분)은 찰리 로즈 사이트에 있다 — 이 페이지는 녹취를 직접 확인하지 못해 발언 내용을 옮기지 않는다.'],
        src: [{ label: '찰리 로즈 — 영상', url: 'https://charlierose.com/videos/150' }, { label: 'FashionUnited 프랑스판 소개', url: 'https://fashionunited.fr/actualite/video/interview-de-jean-louis-dumas-par-charlie-rose/2021020225830' }],
        note: '방송일은 찰리 로즈 사이트 기준 1993년 12월 8일. FashionUnited는 1993년 8월 자료라고 소개했다.',
      },
      {
        date: '1993년', kind: '잡지 인터뷰', outlet: '미국 「포브스」',
        ctx: '같은 해 상장. "왜 상장했나"가 관심사였다 — 해외 확장 자금이 꼭 필요한 회사가 아니었기 때문이다.',
        why: '상장 이유를 설명하는 자리.',
        said: ['상장 덕분에 친척들 일부가 지분을 팔 수 있게 돼, 가족끼리 주식 값을 두고 다툴 일이 줄었다고 말했다(보도).', '정리하면 상장은 돈을 모으려는 것보다 **가문 안의 현금 필요와 갈등을 풀면서도 경영권은 지키는 방법**이었다.'],
        src: [{ label: 'Encyclopedia.com — Hermès S.A. 회사 역사(포브스 인용)', url: 'https://www.encyclopedia.com/books/politics-and-business-magazines/hermes-sa' }],
        note: '포브스 원문 날짜와 문장은 확인하지 못했다(회사 역사 자료가 인용한 내용).',
      },
      {
        date: '1997년 2월', kind: '방송 인터뷰', outlet: '프랑스 3 렌(지역 방송), 파리 에밀 에르메스 박물관에서 촬영',
        ctx: '에르메스가 실크·향수·시계로 사업을 넓히던 시기. 그래도 회사의 뿌리는 말 마구(馬具)라는 점을 강조하던 때다.',
        why: '회사의 정체성을 소개하는 문화 방송.',
        said: ['말과 마구간의 세계가 에르메스의 역사와 깊이 이어져 있다고 시적으로 이야기했다. 방송 제목: "에르메스의 마법의 묘약은 마구간이다"(프랑스 국립시청각연구소 보관).'],
        src: [{ label: 'INA 미디어클립 — 영상 정보', url: 'https://mediaclip.ina.fr/en/r21071847-jean-louis-dumas-ceo-of-hermes-the-magic-potion-of-hermes-is-the-stable.html' }],
      },
      {
        date: '2002년', kind: '신문 인터뷰', outlet: '미국 패션 업계지 「WWD」',
        ctx: 'LVMH·구찌 그룹(지금의 케링) 같은 대형 그룹이 유럽의 가족 명품 회사를 잇달아 사들이던 때. 1999년에는 LVMH와 구찌가 인수전을 벌였다.',
        why: '"에르메스도 큰 그룹에 들어가나"라는 질문에 답하는 자리.',
        said: ['독립이 가장 중요하다고 했다. 큰 그룹들에 둘러싸여 있지만 거리를 두려 한다는 것.', '같은 시기 인터뷰에서 품질에 대해, 에르메스 물건은 눈으로만이 아니라 다른 감각으로도 느끼는 물건이라고 말했다.'],
        q: [
          { en: 'Independence is the key word. We are surrounded by big groups. We try to stay at a distance.', ko: '독립이 핵심 단어다. 우리는 큰 그룹들에 둘러싸여 있다. 거리를 두려고 한다.' },
          { en: 'You look with your eyes at an Hermès product, but you can also feel a product in other ways.', ko: '에르메스 물건은 눈으로 보지만, 다른 방식으로도 느낄 수 있다.' },
        ],
        src: [{ label: 'WWD — 장루이 뒤마 부고(2010년, 2002년 인터뷰 인용)', url: 'https://wwd.com/business-news/business-features/feature/jean-louis-dumas-dies-at-72-3056860-1324762/' }],
        note: '2002년 원문 기사는 찾지 못했다. 2010년 WWD 부고 기사가 인용한 문장이다.',
      },
      {
        date: '2004~2006년', kind: '경영권 이양', outlet: '—',
        ctx: '장루이 뒤마의 건강이 나빠졌다. 2004년 파트리크 토마가 공동 경영자가 됐고, 2006년 장루이가 물러나며 토마가 단독 경영자가 됐다(토마 본인의 2013년 인터뷰). 장루이 뒤마는 2010년 5월 1일 72세로 세상을 떠났다.',
        why: '인터뷰는 아니다. 가문 밖 사람에게 처음으로 회사를 맡긴 결정이라 다음 시대를 이해하는 데 필요해 적었다.',
        said: ['물러나기 몇 년 전부터 조용히 승계를 준비했다는 보도도 있다(WWD).'],
        src: [{ label: 'WWD — 은퇴 기사', url: 'https://wwd.com/fashion-news/fashion-features/handing-over-the-reins-ceo-jean-louis-dumas-set-to-retire-at-hermes-562222/' }, { label: '위키백과 — 장루이 뒤마', url: 'https://en.wikipedia.org/wiki/Jean-Louis_Dumas' }],
      },
    ],
    lettersNote: '장루이 뒤마 시절(1978~2006년)의 연차보고서는 에르메스 공식 투자자 사이트에서 찾지 못했다(공개된 가장 오래된 보고서가 2010년판이다).',
    undated: [
      { t: '"우리는 이미지 정책이 아니라 제품 정책을 갖고 있다(We don\'t have a policy of image, we have a policy of product)." — 가장 많이 인용되는 말이지만 어느 인터뷰인지 확인하지 못했다.', src: { label: 'Martin Roll — 에르메스 전략 글', url: 'https://martinroll.com/resources/articles/strategy/hermes-the-strategy-behind-the-global-luxury-success/' } },
      { t: '"시간이 우리의 가장 큰 무기다(Time is our greatest weapon)." — 포브스가 그의 말로 소개했다. 날짜·매체 원문은 확인 못 함.', src: { label: 'Forbes(2024년 글)', url: 'https://www.forbes.com/sites/gustavlundbergtoresson/2024/07/06/what-makes-herms-a-tapestry-woven-in-leather-and-legacy/' } },
    ],
  },
  {
    id: 'thomas', name: '파트리크 토마', years: '2004(공동)·2006(단독)~2014년 1월', who: '가문 밖 첫 경영자',
    intro: [
      '프랑스 주류 회사 출신. 1989~1997년 에르메스에서 일한 적이 있고, 2003년 다시 돌아왔다. 가문이 아닌 사람이 에르메스를 이끈 유일한 시기다. 그의 임기는 **LVMH가 에르메스 지분을 몰래 모은 사건(2010~2014년)** 으로 기억된다. 평소에는 말을 아끼다가 이 사건 때 아주 거친 말을 공개적으로 쏟아냈다.',
    ],
    items: [
      {
        date: '2010년 10월 말', kind: '전화(인터뷰 아님)', outlet: '베르나르 아르노 LVMH 회장의 전화',
        ctx: '토마가 오베르뉴 지방에서 자전거를 타던 중, 아르노가 전화로 "LVMH가 에르메스 지분 약 14~17%를 갖게 됐고 더 살 수 있다"고 알렸다. 두 시간 뒤 언론에 발표됐다(보도). LVMH는 주가에 연동된 파생상품(주식 스와프)으로 공시 없이 지분을 모았다.',
        why: '이후 모든 인터뷰의 출발점이라 적었다.',
        said: ['LVMH는 "인수할 뜻은 없다"고 했지만, 에르메스 쪽은 이를 공격으로 받아들였다.'],
        src: [{ label: 'The Fashion Law — 사건 연표', url: 'https://www.thefashionlaw.com/hermes-vs-lvmh-a-timeline-of-the-drama/' }],
      },
      {
        date: '2010년 11월 초', kind: '신문 인터뷰(공동)', outlet: '프랑스 「르 피가로」 — 베르트랑 퓌에슈(가문 대표)와 함께',
        ctx: '지분 공개 직후. 시장에서는 "LVMH가 결국 에르메스를 삼킬 것"이라는 관측이 나왔다.',
        why: '가문과 경영진이 한목소리로 입장을 밝히려고 나선 첫 인터뷰.',
        said: ['아르노가 정말 우호적이라면 물러나야 한다고 요구했다.', 'LVMH의 지분 매입을 우호적인 행동으로 보지 않는다고 분명히 했다.'],
        q: [{ en: 'We told him that we did not consider this intervention to be friendly.', ko: '우리는 그에게 이 개입을 우호적으로 보지 않는다고 말했다.' }],
        src: [{ label: 'FashionNetwork 프랑스판 — "가문이 아르노에게 물러나라고 요구"', url: 'https://fr.fashionnetwork.com/news/Hermes-la-famille-demande-a-bernard-arnault-de-se-retirer,133312.html' }, { label: 'nss magazine — 사건 정리', url: 'https://www.nssmag.com/en/fashion/37679/battle-hermes-lvmh-control-independence' }],
      },
      {
        date: '2011년 3월(연간 실적 발표 자리, 보도 날짜 3월 4~7일)', kind: '기자·애널리스트 설명회', outlet: '2010년 연간 실적 발표',
        ctx: 'LVMH 지분이 약 20%로 늘었다. 시장에 도는 에르메스 주식(유통 주식)이 약 7%까지 줄었다.',
        why: '실적 발표 자리에서 LVMH에 대한 질문이 쏟아지자 답했다.',
        said: [
          '아름다운 여성을 유혹하려면 뒤에서 덮치는 것으로 시작하지 않는다는 거친 비유로 LVMH의 방식을 비난했다 — 회장에서 탄식이 나왔다(보도).',
          'LVMH는 "잠자는 주주 이상"이며 에르메스는 LVMH와 어떤 접촉도 할 생각이 없다고 했다.',
          '유통 주식이 줄었지만 상장 폐지는 "전혀 검토하지 않는다"고 했다.',
        ],
        q: [{ en: "If you want to seduce a beautiful woman, you don't start by raping her from behind.", ko: '아름다운 여성을 유혹하고 싶다면, 뒤에서 덮치는 것으로 시작하지 않는다.' }],
        src: [{ label: 'WWD — "에르메스 대표, 아르노를 공격하다"', url: 'https://wwd.com/business-news/financial/feature/herms-ceo-raises-prospect-of-delisting-3535880-921650/' }, { label: 'The Fashion Law — 사건 연표', url: 'https://www.thefashionlaw.com/hermes-vs-lvmh-a-timeline-of-the-drama/' }],
        note: '정확한 날짜는 자료마다 3월 4·6·7일로 다르다. 프랑스어 원문은 확인 못 했고 영어 보도 문장이다.',
      },
      {
        date: '2011년(주주총회, 보도)', kind: '주주총회 발언', outlet: '에르메스 주주총회',
        ctx: '아르노는 "주가 흐름을 보고 산 것"이라고 설명해 왔다.',
        why: '주주들 앞에서 LVMH의 해명을 반박했다.',
        said: ['LVMH가 실수로 회사를 살 만큼 엉망인 조직이거나, 아니면 거짓말을 하는 것 — 둘 중 하나라고 했다. 어느 쪽인지는 말하지 않았다.'],
        src: [{ label: 'nss magazine — 사건 정리', url: 'https://www.nssmag.com/en/fashion/37679/battle-hermes-lvmh-control-independence' }, { label: 'Family Business Magazine', url: 'https://www.familybusinessmagazine.com/uncategorized/hermes-ceo-and-chairman-decry-lvmhs-attack/' }],
        note: '주주총회 날짜는 자료에서 확인하지 못했다.',
      },
      {
        date: '2013년 6월', kind: '통신사 인터뷰', outlet: '프랑스 AFP',
        ctx: '물러날 뜻을 밝히고 악셀 뒤마가 공동 경영자로 들어온 직후. 프랑스 금융감독원(AMF)이 LVMH의 지분 매입을 문제 삼는 결론을 낸 시기다.',
        why: '임기를 돌아보는 인터뷰.',
        said: ['2004년 공동 경영자, 2006년 단독 경영자가 된 뒤를 돌아봤다.', '에르메스는 마음속으로는 여전히 가족 회사이며 "중소기업으로 남아 있다"고 했다.', '금융감독원 조사가 "LVMH가 부당하게 지분에 들어왔다"는 에르메스 입장을 뒷받침했다고 말했다.'],
        q: [{ en: 'Hermès reste une PME.', ko: '에르메스는 (지금도) 중소기업으로 남아 있다.' }],
        src: [{ label: 'FashionNetwork 프랑스판 — 토마 인터뷰', url: 'https://fr.fashionnetwork.com/news/Patrick-thomas-lvmh-est-entre-dans-le-capital-de-hermes-de-maniere-frauduleuse-,333577.html' }],
      },
      {
        date: '2013년 10월 21일', kind: '강연', outlet: '프랑스 학술원(도덕정치과학 아카데미)',
        ctx: '은퇴를 몇 달 앞두고, 10년 동안 이끈 회사를 학계 앞에서 소개했다.',
        why: '"인간을 중심에 둔 회사"라는 에르메스 경영 철학을 설명하는 강연(인터뷰가 아니라 연설).',
        said: ['강연 제목은 "에르메스, 인간 중심의 회사". 장인과 시간을 중시하는 경영을 설명했다.'],
        src: [{ label: '아카데미 강연 기록', url: 'https://academiesciencesmoralesetpolitiques.fr/2013/10/21/hermes-entreprise-humaniste/' }],
      },
      {
        date: '2013년 11월 22일', kind: '신문 인터뷰', outlet: '캐나다 「글로브 앤 메일」',
        ctx: '임기 마지막 몇 달. 금융위기 뒤에도 값을 내리지 않고 성장한 비결이 관심사였다.',
        why: '가문 회사를 가문 밖 사람이 어떻게 이끌었나를 묻는 인터뷰.',
        said: ['자기 역할은 창작이 아니라 경영이라며, 자기가 스카프를 디자인하면 회사가 망할 것이라고 웃으며 말했다.', '갈등을 좋아하는 사람은 아니지만 필요하면 싸울 수 있다고 했다 — LVMH와의 싸움을 두고 한 말.'],
        q: [
          { en: 'If you ask me to design the Hermès scarves, Hermès will go bankrupt.', ko: '나더러 에르메스 스카프를 디자인하라고 하면 에르메스는 파산할 것이다.' },
          { en: "I'm not a man of conflict, but I can fight from time to time, if necessary.", ko: '나는 싸움을 좋아하는 사람은 아니지만, 필요하면 가끔 싸울 수 있다.' },
        ],
        src: [{ label: '글로브 앤 메일 — 원문', url: 'https://www.theglobeandmail.com/report-on-business/careers/careers-leadership/hermes-patrick-thomas-a-high-fashion-balancing-act/article15574314/' }, { label: 'The Fashion Law(두 번째 인용)', url: 'https://www.thefashionlaw.com/case-study-the-battle-over-hermes-page/' }],
        note: '두 번째 문장은 다른 매체가 이 인터뷰에서 인용한 것으로, 원문과 직접 대조하지 못했다.',
      },
    ],
    letters: [
      { year: '2010년', pub: '2011년 봄', title: '"들려줄 이야기들(Tales to be told)"', by: '파트리크 토마·베르트랑 퓌에슈(감독이사회 의장)', ctx: '그해 10월 LVMH의 몰래 지분 매입이 드러났다. 보고서가 나오기 직전(2011년 3월 11일) 일본 대지진이 일어났다.', gist: ['2009년이 신중한 해였다면 2010년은 각 사업과 매장에 마음껏 표현할 자유를 준 해였다고 했다. 홈 컬렉션, 업사이클링 공방 "프티 아쉬", 중국 회사 샹샤를 새로 시작했다.', '"에르메스 역사상 가장 좋은 해"였다며, 좋은 실적이 **독립을 지키는 가장 좋은 보증**이라고 했다. LVMH를 이름으로 부르지 않고 "자본 구조의 움직임"에 맞서 가문이 회사를 계속 이끌 뜻을 다시 밝혔다고 적었다.', '별도 글로 일본 대지진 피해자를 위로하고 일본 시장에 대한 장기 약속을 재확인했다.'], q: { en: 'the finest year in Hermès\' history so far … the best possible guarantee of our independence', ko: '에르메스 역사상 가장 좋은 해 … 우리 독립의 가장 확실한 보증' }, url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2020-06/hermes_2010_rapportannuel_en.pdf' },
      { year: '2011년', pub: '2012년 봄', title: '"현대의 장인"', by: '파트리크 토마·베르트랑 퓌에슈', ctx: 'LVMH 지분이 20%를 넘었다. 12월 가문이 지분 50% 이상을 묶은 지주회사(H51)를 세웠다.', gist: ['장애물을 가볍게 넘는 말처럼 한 해를 지났다며, 역대 가장 생산적인 해 중 하나였다고 했다.', '가문이 회사 지분 50% 넘게를 가진 지주회사를 세워 독립을 지키려는 오랜 결심을 눈에 보이게 보여 줬다고 적었다. 2012년 주제는 "시간의 선물".'], q: { en: 'The Hermès family established a holding company that possesses over 50% … tangibly demonstrating its long-standing determination to preserve the Group\'s independence.', ko: '에르메스 가문은 지분 50% 이상을 가진 지주회사를 세워 회사의 독립을 지키려는 오랜 결심을 분명히 보여 줬다.' }, url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2020-06/hermes_2011_rapportannuel_en.pdf' },
      { year: '2012년', pub: '2013년 봄', title: '"필요한 시간을 들였다"', by: '파트리크 토마(마지막 편지)·에밀 에르메스 SARL', ctx: '중국·중동 같은 새 시장과 미국·유럽 모두 좋았다. 유로 위기가 이어졌다.', gist: ['새 매장을 여는 속도를 일부러 늦추고 기존 매장을 넓히는 데 집중했다고 했다.', '빠르게 변하는 시장에서도 뿌리를 지키며 깊이 변해 왔다고 했다.', '2013년은 경제·환율 여건이 어렵고 고객 기대가 더 높아지는 "스포츠 같은" 해가 될 것이라며 자신 있게 맞서겠다고 했다.'], q: { en: 'In 2012, Hermès continued to grow. Taking all the time it needed.', ko: '2012년 에르메스는 계속 성장했다. 필요한 시간을 모두 들이면서.' }, url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2020-06/hermes_2012_rapportannuel_en.pdf' },
    ],
    lettersNote: '2006~2009년 연차보고서는 에르메스 공식 투자자 사이트에서 찾지 못했다.',
    undated: [
      { t: '"가문이 이익을 두 배로 늘리라고 하면 나는 할 수 있다. LVMH는 필요 없다." — LVMH 사건 중의 말로 전해진다. 날짜·매체 확인 못 함.', src: { label: 'Creaghan McConnell Gould 글', url: 'https://cmgpartners.ca/hermes_family/' } },
    ],
  },
  {
    id: 'axel', name: '악셀 뒤마', years: '2013년 6월(공동)·2014년 2월(단독)~지금', who: '6대(장루이의 조카)',
    intro: [
      '철학과 정치학을 공부하고 투자은행(파리바)에서 베이징·파리·뉴욕을 거쳐 일했다. 2003년 에르메스에 들어와 보석·가죽 부문을 맡았고, 2013년 6월 공동 경영자, 2014년 초 단독 경영자가 됐다. 공식 직함은 집행 회장(Executive Chairman). 첫 과제는 LVMH로부터 독립을 지키는 것이었고, 그 뒤 매출을 약 4배로 키웠다.',
    ],
    items: [
      {
        date: '2012년 10월 22일', kind: '신문 인터뷰', outlet: '「차이나데일리」',
        ctx: '경영자가 되기 전, 부사장 시절. 중국 명품 시장이 빠르게 크던 때다.',
        why: '중국 진출 전략을 설명.',
        said: ['에르메스는 길게 본다며, 한 해에 도시 하나에 매장 하나씩 천천히 연다는 원칙을 이야기했다(보도).'],
        src: [{ label: '차이나데일리 — "Hermes homes in"', url: 'https://www.chinadaily.com.cn/entertainment/2012-10/22/content_15835870.htm' }],
      },
      {
        date: '2014년 3월 25일(보도)', kind: '신문 인터뷰', outlet: '미국 「월스트리트저널」',
        ctx: '단독 경영자가 된 지 한 달. 취임 2주 만에 에르메스가 LVMH를 상대로 지분 스와프 무효 소송을 냈다. LVMH는 여전히 약 23%를 갖고 있었다.',
        why: '새 경영자가 LVMH 문제와 자기 선임 과정을 처음으로 설명.',
        said: ['에르메스의 독립을 지키기 위해 싸우고 있다고 했다.', '경영자의 일은 모든 주주의 이익을 생각하며 회사를 최대한 키우는 것이라고 말했다. 가문이 지분을 한데 묶은 것은 "건드리지 말라"는 강한 메시지라고 했다.'],
        q: [{ en: 'We are fighting to keep Hermès independent.', ko: '우리는 에르메스의 독립을 지키기 위해 싸우고 있다.' }],
        src: [{ label: 'Family Business Magazine(WSJ 인터뷰 소개)', url: 'https://familybusinessmagazine.com/herm%C3%A8s-ceo-says-family-wants-lvmh-sell-its-stake' }],
        note: 'WSJ 원문은 확인하지 못했다. 소개 기사의 문장이다.',
      },
      {
        date: '2014년', kind: '신문 인터뷰', outlet: '영국 「파이낸셜타임스」',
        ctx: 'LVMH와의 법정 다툼이 이어지던 해. 그해 9월 법원 중재로 LVMH가 지분을 자기 주주들에게 나눠 주기로 하며 사건이 끝났다.',
        why: 'LVMH 사건의 의미를 묻는 인터뷰.',
        said: ['LVMH와의 싸움을 "우리 세대의 전투"라고 불렀다.'],
        q: [{ en: 'the battle of our generation', ko: '우리 세대의 전투' }],
        src: [{ label: '위키백과 — 악셀 뒤마(FT 인용)', url: 'https://en.wikipedia.org/wiki/Axel_Dumas' }],
        note: '정확한 게재일은 확인하지 못했다.',
      },
      {
        date: '2014년 8월 20일', kind: '잡지 인터뷰', outlet: '미국 「포브스」 — "에르메스: 명품의 비밀 제국"',
        ctx: 'LVMH 문제가 끝나기 직전. 에르메스의 비공개적인 경영 방식이 관심사였다.',
        why: '회사 전체를 소개하는 장문 기사.',
        said: ['에르메스는 팔 물건이 아니며 독립을 지키기 위해 싸우겠다고 했다.'],
        q: [{ en: 'Hermès is not for sale, and we are going to fight to stay independent.', ko: '에르메스는 팔지 않는다. 독립을 지키기 위해 싸울 것이다.' }],
        src: [{ label: '포브스 원문', url: 'https://www.forbes.com/sites/susanadams/2014/08/20/inside-hermes-luxury-secret-empire/' }],
      },
      {
        date: '2014년(보도)', kind: '잡지 인터뷰', outlet: '홍콩 「사우스차이나모닝포스트」 스타일',
        ctx: '다른 명품 회사들이 광고·마케팅을 크게 늘리던 때.',
        why: '에르메스는 어떻게 마케팅 없이 팔리나를 묻는 인터뷰.',
        said: ['에르메스에는 마케팅 부서가 없고, 시장 조사도 하지 않으며, 사람들에게 무엇을 원하는지 묻거나 남이 뭘 하는지 보지 않는다고 했다.', '마케팅이 필요한 게 아니라 자기 스타일에 충실해야 한다고 했다.', '물건의 완성도를 바꿔 가며 생산을 늘리지는 않겠다고 했다.'],
        q: [{ en: "You don't need to have marketing - you need to be true to your style.", ko: '마케팅이 필요한 게 아니다. 자기 스타일에 충실해야 한다.' }],
        src: [{ label: 'SCMP 원문', url: 'https://www.scmp.com/magazines/style/article/1581182/axel-dumas-ceo-hermes-says-true-luxury-does-not-always-have-depend' }],
        note: '게재일은 검색 결과에서 확인하지 못했다(기사 번호로 보아 2014년 무렵).',
      },
      {
        date: '2017년 3월 24일', kind: '신문 인터뷰', outlet: '영국 「데일리 텔레그래프」',
        ctx: '다른 명품 회사들이 유명 브랜드·예술가와의 협업 상품을 앞다퉈 내던 때.',
        why: '런던 행사 즈음의 인터뷰(보도).',
        said: ['에르메스는 협업 상품을 하지 않는다고 했다(애플 워치 에르메스 같은 예외는 있다).'],
        q: [{ en: "We don't do collaborations.", ko: '우리는 협업을 하지 않는다.' }],
        src: [{ label: '텔레그래프 지면(PressReader)', url: 'https://www.pressreader.com/uk/the-daily-telegraph/20170324/282119226368288' }],
      },
      {
        date: '2020년 2월 26일', kind: '실적 발표 기자회견', outlet: '2019년 연간 실적 발표',
        ctx: '코로나가 중국에서 퍼지던 때. 에르메스는 중국 매장을 한때 11곳(자료에 따라 15곳까지) 닫았다.',
        why: '중국 매장과 공급망에 대한 질문에 답했다.',
        said: ['열흘 전까지는 매장을 닫고 있었는데 이제는 다시 여는 단계라고 했다. 정상으로 돌아왔다고 말하기는 이르다고 덧붙였다.', '생산의 약 80%가 프랑스에 있어 공급 차질은 크지 않다고 했다.'],
        q: [{ en: 'Until 10 days ago we were in a situation of closing stores, now we are in a situation of re-opening them.', ko: '열흘 전까지는 매장을 닫는 상황이었는데, 이제는 다시 여는 상황이다.' }],
        src: [{ label: 'Bloomberg 기사', url: 'https://www.bloomberg.com/news/articles/2020-02-26/hermes-maintains-double-digit-earnings-growth-thanks-to-fashion' }, { label: 'Yahoo(로이터)', url: 'https://news.yahoo.com/birkin-bag-maker-hermes-starting-084829823.html' }],
      },
      {
        date: '2021년 2월 19일', kind: '실적 발표 기자회견', outlet: '2020년 연간 실적 발표',
        ctx: '코로나 첫해. 매출이 환율 제외 6% 줄었는데, 명품 회사 중 가장 적게 줄어든 편이었다.',
        why: '관광객이 사라진 해를 어떻게 버텼나 설명.',
        said: ['관광객이 사라진 빈자리를 현지 단골 손님의 충성도와 크게 늘어난 온라인 판매가 메웠다고 했다.'],
        q: [{ en: 'The absence of tourists was offset by the loyalty of our local customers and a strong increase in online sales.', ko: '관광객이 없어진 만큼 현지 고객의 충성도와 온라인 판매 급증이 메웠다.' }],
        src: [{ label: 'RetailDetail', url: 'https://www.retaildetail.eu/news/fashion/hermes-offers-most-resistance-coronavirus' }, { label: 'RTÉ', url: 'https://www.rte.ie/news/business/2021/0219/1198118-hermes-quarterly-results' }],
      },
      {
        date: '2024년 4월(주주총회, WWD 5월 1일자 지면)', kind: '주주총회 발언', outlet: '에르메스 주주총회',
        ctx: '명품 경기가 꺾이기 시작하고, 중국 소비가 식던 때.',
        why: '주주들에게 불확실한 시기의 전략을 설명.',
        said: ['세상이 불안정하니 회복력 있는 회사가 되는 것이 중요하다고 했다.'],
        q: [{ en: 'We live in an unstable world, and therefore it is important to be a resilient company.', ko: '우리는 불안정한 세상에 산다. 그래서 회복력 있는 회사가 중요하다.' }],
        src: [{ label: 'WWD 지면(PressReader)', url: 'https://pressreader.com/usa/wwd-digital-daily/20240501/281487871423683' }],
      },
      {
        date: '2024년 9월', kind: '신문 인터뷰', outlet: '영국 「파이낸셜타임스」',
        ctx: '에르메스 시가총액이 LVMH를 바짝 쫓던 때. "곧 LVMH를 넘어설 것"이라는 분석이 나왔다.',
        why: 'LVMH와 비교되는 것, 그리고 자신의 후계 문제를 묻는 인터뷰.',
        said: [
          '에르메스는 루이비통과 같은 물건을 팔지 않으니 LVMH보다 커지는 것은 목표가 아니며, 둘은 거의 비교할 게 없다고 했다.',
          '가문의 선대처럼 "경영자 자리에서 죽고 싶지는 않다"고 했다. 자기가 만든 것에 빠져 바꾸지 못하게 되는 게 위험이라며, 언젠가는 새로운 눈이 필요하다고 했다.',
        ],
        q: [
          { en: 'There is very little comparison between us.', ko: '우리 둘 사이에는 비교할 게 거의 없다.' },
          { en: "I don't want to be like my predecessors in the family, that is to say, to die in office.", ko: '가문의 선대들처럼 재임 중에 죽고 싶지는 않다.' },
        ],
        src: [{ label: 'Fortune(FT 인터뷰 소개)', url: 'https://fortune.com/europe/article/hermes-boss-compared-lvmh-birkin-bag/' }, { label: 'Yahoo(FT 인터뷰 소개)', url: 'https://finance.yahoo.com/news/herm-boss-doesn-t-company-070000423.html' }],
        note: 'FT 원문은 확인하지 못했다. 소개 기사의 문장이다.',
      },
      {
        date: '2025년 2월 14일', kind: '실적 발표 기자회견', outlet: '2024년 연간 실적 발표',
        ctx: '명품 업계 전체가 역성장하는 가운데 에르메스만 매출 +15%(환율 제외). 미국 관세 이야기가 나오던 때.',
        why: '"왜 에르메스만 잘 되나"라는 질문에 답했다.',
        said: ['일을 제대로, 진정성 있게 한다는 것 말고는 설명할 게 없다고 했다.', '에르메스는 마케팅을 하지 않는다며, 에르메스가 성공한 게 아니라 세상이 에르메스로 왔다고 했다.', '미국 고객은 값이 올라도 계속 찾을 것이라고 했다.'],
        q: [{ en: "We don't do marketing … I also believe it's not the success of Hermès, but the world came to us.", ko: '우리는 마케팅을 하지 않는다… 에르메스가 성공했다기보다 세상이 우리에게 온 것이라고 믿는다.' }],
        src: [{ label: 'Fortune', url: 'https://fortune.com/europe/2025/02/14/hermes-2024-q4-results-luxury/' }, { label: '2024년 실적 발표문(공식)', url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2025-02/1739475049/hermes_20250214_pr_2024fullyearresults_va.pdf' }],
      },
      {
        date: '2025년 7월 30일', kind: '실적 발표 통화', outlet: '2025년 상반기 실적 발표',
        ctx: '3주 전(7월 10일) 제인 버킨의 원조 버킨 백이 소더비 파리 경매에서 약 1,010만 달러에 팔렸다. 미국은 유럽산 물건에 15% 관세를 매기기로 했고, 달러가 크게 약해졌다. 에르메스는 5월부터 미국 가격을 올렸다.',
        why: '중고 시장, 관세, 환율에 대한 질문에 답했다.',
        said: [
          '새 가방이 곧바로 중고 시장으로 가는 것을 보면 기분이 좋지 않다고 했다. 되팔려고 매장에 오는 "가짜 손님" 때문에 진짜 손님을 제대로 대접하지 못한다는 것.',
          '버킨 백을 사는 진짜 장소는 하나뿐이어야 하며, 에르메스는 중고 판매에 참여하지 않는다고 했다.',
          '관세는 정확한 규칙이 정해지는 것을 기다리겠다고 했다. 15%가 기존 10%에 5%를 더한 것이라면 값을 더 올릴 이유가 없고, 달러 약세가 관세만큼 아니 그 이상 영향을 준다고 했다.',
        ],
        q: [
          { en: "It doesn't make me feel in a good mood.", ko: '기분이 좋지 않다.' },
          { en: 'We have a dollar that has fallen a lot, that has as much impact, if not more, than tariffs.', ko: '달러가 많이 떨어졌는데, 그 영향이 관세만큼, 어쩌면 그보다 크다.' },
        ],
        src: [{ label: 'Fortune', url: 'https://fortune.com/2025/07/31/hermes-ceo-birkin-bag-secondhand-market-bad-mood/' }, { label: 'TheStreet', url: 'https://www.thestreet.com/retail/birkin-bag-maker-raises-red-flag-about-a-disruptive-customer-trend' }, { label: 'NBC News — 버킨 백 경매', url: 'https://www.nbcnews.com/pop-culture/pop-culture-news/jane-birkins-original-birkin-bag-sells-10-million-auction-rcna218077' }],
        note: '"기분" 관련 문장은 매체마다 표현이 조금씩 다르다(녹취 원문 미확인).',
      },
      {
        date: '2026년 2월 12일', kind: '실적 발표 기자회견', outlet: '2025년 연간 실적 발표',
        ctx: '미국 법무부가 공개한 제프리 엡스타인 문서에 에르메스 비서실과 주고받은 이메일이 나왔다. 실적은 매출 160억 유로(+9%, 환율 제외)를 넘었지만 중국 성장은 느려졌다.',
        why: '엡스타인과의 관계, 중국 시장에 대한 질문에 답했다.',
        said: [
          '엡스타인과는 2013년 3월 팡탱 공방 행사에서 단 한 번 만났다고 했다. 초대 명단에 없었는데 우디 앨런 일행에 끼어 들어왔다는 것("파티에 불쑥 끼어들었다"). 그 뒤 만나자는 요청은 비서를 통해 모두 거절했고, 개인 비행기 내부를 꾸며 달라는 요청도 거절했다.',
          '엡스타인을 "금융 포식자"라 부르며, LVMH 사건 한가운데 있던 젊은 경영자였던 자신이 표적이었던 것 같다고 했다.',
          '중국에서는 예전보다 조금 느리지만 해마다 늘고 있으며, 상황이 나빠지고 있다고 보지는 않는다고 했다.',
        ],
        q: [
          { en: 'I had one single contact with Jeffrey Epstein, it was in March 2013.', ko: '제프리 엡스타인과의 접촉은 단 한 번, 2013년 3월이었다.' },
          { en: "I don't see the situation deteriorating.", ko: '(중국) 상황이 나빠지고 있다고 보지 않는다.' },
        ],
        src: [{ label: 'FashionUnited — 엡스타인 해명', url: 'https://fashionunited.com/news/people/the-epstein-files-hermes-ceo-clarifies-2013-encounter-and-subsequent-rejections/2026021270551' }, { label: 'CTV(AP)', url: 'https://www.ctvnews.ca/world/article/hermes-chief-says-jeffrey-epstein-visited-workshop-with-woody-allen/' }, { label: 'Inside Retail Asia — 중국', url: 'https://insideretail.asia/2026/02/20/inside-hermes-strategy-for-profitable-growth-in-a-slower-china/' }],
      },
      {
        date: '2026년 4월(2일 매장 개장, 28일 기사)', kind: '신문 인터뷰', outlet: '「차이나데일리」',
        ctx: '베이징 싼리툰에 베이징 4번째이자 가장 큰 단독 매장을 열었다(중국 본토 31번째). 중국 명품 소비가 식은 상황에서 낸 매장이라 "중국에 대한 자신감"으로 해석됐다. 장루이 뒤마가 꿈꾸던 매장이라는 보도도 있다.',
        why: '새 매장 개장에 맞춘 인터뷰.',
        said: ['말(馬)은 지금 중국에서 특히 강하게 울리는 상징이라고 했다.', '어느 나라에서든 그 나라 사람처럼 느끼고 싶다며, 나라마다 맞춰 가는 방식을 설명했다.', '1995년 은행원으로 베이징에 와서 싼리툰에 살았던 개인적 인연도 이야기했다.'],
        q: [{ en: 'We want to feel local in every country.', ko: '우리는 어느 나라에서든 현지처럼 느끼고 싶다.' }],
        src: [{ label: '차이나데일리 — "A new silhouette for the city"', url: 'https://www.chinadaily.com.cn/a/202604/28/WS69eff9dfa310d6866eb45d82.html' }, { label: 'CGTN — 개장 보도', url: 'https://news.cgtn.com/news/2026-04-03/French-luxury-giant-signals-confidence-in-China-1M2cCyJN4L6/share_amp.html' }, { label: 'WWD — 개장 기사', url: 'https://wwd.com/business-news/retail/hermes-sanlitun-beijing-opening-1238839837/' }],
      },
      {
        date: '2026년 4월 17일', kind: '주주총회 발언', outlet: '에르메스 주주총회(파리)',
        ctx: '관세·환율·중동 불안·중국 둔화가 겹친 해.',
        why: '주주들에게 경영 원칙을 설명.',
        said: [
          '지금은 변덕스럽고, 불확실하고, 복잡하고, 모호한 세상이라고 했다(영어 머리글자로 "VUCA").',
          '위기는 피할 수 없고 예측할 수도 없다며, 바꿀 수 없는 것에 매달리기보다 통제할 수 있는 것(생산·유통·속도)을 통제하겠다고 했다.',
          '적은 물량·희소성·품질이 핵심이며, 가장 큰 마케팅 수단은 가격이라고 했다(보도).',
        ],
        q: [{ en: "We're living in a VUCA world.", ko: '우리는 변덕스럽고 불확실하고 복잡하고 모호한 세상에 살고 있다.' }],
        src: [{ label: 'The Impression', url: 'https://theimpression.com/hermes-agm-2026-strategy-growth-volatility/' }, { label: 'Journal du Luxe(프랑스어)', url: 'https://www.journalduluxe.fr/fr/mode/axel-dumas-art-fatalisme-enjoue-hermes' }],
      },
      {
        date: '2026년 7월 29일', kind: '실적 발표 통화·발표문', outlet: '2026년 상반기 실적 발표',
        ctx: '상반기 매출 82억 유로(+6%, 환율 제외), 중동만 감소. 2분기 성장률이 시장 기대에 못 미쳐 주가가 떨어졌다.',
        why: '성장 둔화와 중국에 대한 질문에 답했다.',
        said: ['2분기에 7% 성장한 것도 다행이라는 취지로 말했고, 중국 시장이 잠잠해졌다는 이야기를 크게 보지 않으며 긴 안목을 강조했다.', '발표문에서는 16개 사업 분야의 강한 수요와 고객의 신뢰를 보여 준 견고한 성과였다며, 하반기를 자신 있게 본다고 했다.'],
        q: [{ en: 'we are lucky to grow at the Q2 by 7%', ko: '2분기에 7% 성장한 것은 다행이다.' }, { en: 'we look to the second semester with confidence.', ko: '하반기를 자신 있게 본다.' }],
        src: [{ label: '2026년 상반기 실적 발표문(공식)', url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2026-07/1785260662/hermes_20260729_pr_firsthalfresults_va.pdf' }, { label: 'Investing.com 통화 녹취', url: 'https://www.investing.com/news/transcripts/earnings-call-transcript-hermes-shares-fall-on-q2-2026-revenue-miss-93CH-4818880' }],
        note: '발표문 문장은 공식 자료에서 직접 확인했다. 통화 중 발언은 녹취 요약에서 옮겼다.',
      },
      {
        date: '2026년 10월 22일', kind: '실적 발표', outlet: '2026년 3분기 매출 발표',
        ctx: '3분기 성장이 둔화되고 아시아가 제자리걸음. 중국과 기성복이 약했다(보도).',
        why: '분기 실적 설명.',
        said: ['복잡한 환경에서도 수익성 있는 성장을 이어가며 방향을 지킨다고 했다. 중기 "야심찬 성장" 목표를 유지했다.'],
        q: [{ en: 'In spite of a complex environment, Hermès continues its profitable growth and holds its course.', ko: '복잡한 환경에도 에르메스는 수익성 있는 성장을 이어가며 방향을 지킨다.' }],
        src: [{ label: 'The Impression — 3분기', url: 'https://theimpression.com/hermes-q3-2026-sales-growth-asia-leather-goods/' }, { label: "L'Essentiel de l'Éco(프랑스어)", url: 'https://lessentieldeleco.fr/9519-hermes-la-chute-dune-valeur-refuge' }],
        note: '보도 문장이다(공식 발표문과 직접 대조하지 못함).',
      },
    ],
    letters: [
      { year: '2013년', pub: '2014년 봄', title: '"돛에 바람을"', by: '악셀 뒤마(첫 편지)·에밀 에르메스 SARL', ctx: '6월 공동 경영자가 됐고 2014년 2월 단독 경영자가 됐다. LVMH 문제가 아직 법정에 있었다.', gist: ['"가우데아무스(기뻐하자)!"로 시작해, 에르메스를 고속도로가 아니라 자연의 길을 따라가는 마차에 비유했다. 가끔 느려지고 길이 험해도 옳은 방향(그리고 상식)으로 간다는 것.', '우아함은 지배하려 하면 손가락 사이로 빠져나간다며, 고객이 그것을 알아봐 준 덕에 2013년이 성공했다고 했다.'], q: { en: 'Try to dominate her and she will slip between your fingers.', ko: '(우아함을) 지배하려 하면 손가락 사이로 빠져나간다.' }, url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2020-06/hermes_2013_rapportannuel_en.pdf' },
      { year: '2014년', pub: '2015년 봄', title: '"활기차고 명랑하고 가벼운 마음으로"', by: '악셀 뒤마·에밀 에르메스 SARL', ctx: '9월 LVMH 사건이 끝났다(지분을 LVMH 주주들에게 나눠 줌). 아시아·미국 실적이 좋았다.', gist: ['본점 옥상의 스카프를 든 기수 동상에 빗대 한 해를 "활기차고 명랑하고 가벼운 마음"이었다고 했다.', '창작은 가볍게 해도 재무와 실적은 튼튼해야 한다며, 좋은 실적은 몸의 비타민과 같다고 했다. 해외 확장은 "빠르되 지나치지 않게(알레그로 마 논 트로포)".', '가장 큰 기쁨은 해마다 프랑스에서 제조 일자리를 만드는 것이라고 했다.'], q: { en: 'Much like vitamins for the body, good results fortify the business.', ko: '몸의 비타민처럼, 좋은 실적은 회사를 튼튼하게 한다.' }, url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2020-06/hermes_2014_rapportannuel_en.pdf' },
      { year: '2015년', pub: '2016년 봄', title: '"땅에 발을 딛고, 계속 달린다!"', by: '악셀 뒤마·에밀 에르메스 SARL', ctx: '11월 파리 테러가 있었다. 영업이익률 31.8%, 순이익 약 10억 유로. 애플과 손잡고 애플 워치 에르메스를 냈다.', gist: ['테러 희생자를 먼저 추모했다.', '불확실한 세상에서도 탄탄한 한 해였다며, 지역별 성장(일본 +18% 등)을 적었다.', '가장 큰 만족은 이제르·오트손·샤랑트 등에 새 공방을 열어 일자리를 만든 것이라고 했다.'], q: { en: 'we gallop on joyfully, but with caution, our feet firmly on the ground', ko: '기쁘게, 그러나 조심스럽게, 땅에 발을 단단히 딛고 달린다.' }, url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2020-06/hermes_2015_rapportannuel_en.pdf' },
      { year: '2016년', pub: '2017년 4월 19일 제출', title: '"우리의 본성 — 가치는 살아 있다"', by: '악셀 뒤마·에밀 에르메스 SARL', ctx: '매출이 처음으로 50억 유로를 넘었다(52억 유로).', gist: ['좋은 정원사처럼 가치를 가꾼다고 했다. 장인의 손기술과 그 전수가 튼튼한 기반이지만, 튼튼함과 생기는 다르다며 예술가의 창의와 장인의 재주를 늘 새로 가꾼다고 했다.', '1837년 창업 이래 자연에 대한 존중이 길잡이였다고 덧붙였다.'], q: { en: 'Like good gardeners, we seek to cultivate our values.', ko: '좋은 정원사처럼, 우리는 가치를 가꾼다.' }, url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2020-06/hermes_2016_rapportannuel_en.pdf' },
      { year: '2017년', pub: '2018년 4월 12일 제출', title: '"물건에 담긴 뜻, 행동에 담긴 뜻"', by: '악셀 뒤마·에밀 에르메스 SARL', ctx: '수익성이 사상 최고였고, 모든 지역·사업이 성장했다.', gist: ['옷과 신발을 고르고 스카프를 매고 집을 나서는 일상에 빗대, 에르메스의 일은 "움직이는 사람에게 하루의 좋은 동반자가 되는 물건"을 주는 것이라고 했다.', '"우리 방식대로", 늘 움직이는 것이 행동의 뜻이라고 했다.'], q: { en: 'Doing things in our own way, and being in constant movement, perhaps this is the sense in our actions.', ko: '우리 방식대로 하고 늘 움직이는 것, 그게 우리 행동의 뜻일지 모른다.' }, url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2020-06/hermes_2017_rapportannuel_en.pdf' },
      { year: '2018년', pub: '2019년 4월 10일 제출', title: '"멋진 경기였다!"', by: '악셀 뒤마·에밀 에르메스 SARL', ctx: '세계 정치·경제 불확실성이 컸다. 알랑 공방(일자리 250개 예정)을 열었고 온라인 매장을 새로 단장했다.', gist: ['한 해를 경기에 빗대, 점수는 운이 아니라 장인 모델의 힘이라고 했다.', '성장의 열매를 직원과 나누고 지역에 뿌리를 내리겠다고 했다. 2019년 주제는 "꿈꾸기".'], q: { en: 'The points scored owe nothing to the luck of the draw.', ko: '얻은 점수는 운과 아무 상관이 없다.' }, url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2020-06/hermes_2018_rapportannuel_en.pdf' },
      { year: '2019년', pub: '2020년 봄', title: '"경영진 메시지"(그해 주제 "꿈꾸기")', by: '악셀 뒤마·에밀 에르메스 SARL', ctx: '코로나 직전. 패션 협약(환경)에 서명했고, 폴란드 진출로 45개국이 됐다.', gist: ['오래 쓰도록 만든 물건이라는 단순한 생각이 불확실한 시대에도 통한다고 했다.', '몽트로 공방 머릿돌을 놓고 기옌 공방을 열 준비를 한다고 했다.'], q: { en: 'This offering is based on the simple idea of creating objects designed to last.', ko: '우리가 내놓는 것은 오래가도록 만든 물건이라는 단순한 생각에서 나온다.' }, url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2020-12/1607358427/hi_urd_en_2019.pdf' },
      { year: '2020년', pub: '2021년 3월 26일', title: '"피난처, 등대, 그리고 유행을 이끄는 곳"', by: '악셀 뒤마·에밀 에르메스 SARL', ctx: '코로나 첫해. 매출 −6%(환율 제외).', gist: ['정부 지원금 없이 전 세계 직원 급여를 유지하고, 파리 병원들에 2,000만 유로를 기부하고, 마스크·손 소독제를 만들어 나눴으며, 2021년 전 직원에게 1,250유로 특별 보너스를 준다고 밝혔다.', '어려운 시기에 에르메스가 "등대" 역할을 했다며, 창의가 모든 발전의 중심이라는 믿음을 강조했다.'], q: { en: 'by maintaining salaries worldwide without recourse to state subsidies', ko: '정부 지원금에 기대지 않고 전 세계 급여를 유지했다.' }, url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2021-03/1617042876/hermes_2021.03.26_universalregistrationdocument_2020_en.pdf' },
      { year: '2021년', pub: '2022년 봄', title: '"멋진 인간의 오디세이"', by: '악셀 뒤마·에밀 에르메스 SARL', ctx: '코로나 회복기. 매출 약 90억 유로, 영업이익 +78%.', gist: ['전 직원에게 3,000유로 특별 보너스, 프랑스 직원 월급 100유로 인상을 했다고 밝혔다.', '장인 학교(에콜 에르메스 데 사부아페르)를 세워 생산 능력과 교육에 계속 투자한다고 했다.'], q: { en: 'a journey that, despite the world\'s vicissitudes, reminds us of who we are', ko: '세상의 부침에도, 우리가 누구인지 일깨워 준 여정' }, url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2022-04/1650894186/HERMES-URD2021-EN_03.pdf' },
      { year: '2022년', pub: '2023년 봄', title: '"창작 물건의 매력"', by: '악셀 뒤마·에밀 에르메스 SARL', ctx: '매출 116억 유로(+29%). 뉴욕 매디슨가 706번지 새 매장, 직원 약 2만 명.', gist: ['불확실한 시대에 고객이 색과 상상과 정신을 찾았다며, 에르메스가 "신뢰"와 같은 말이 됐다고 했다.', '장인 학교 첫 졸업생, 여성 임원 비율 상위 기업 선정을 그해의 자랑으로 꼽았다.'], q: { en: 'Hermès was more than ever synonymous with confidence.', ko: '에르메스는 어느 때보다 신뢰와 같은 말이었다.' }, url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2023-05/1684143348/hermes-urd-2022-en_01.pdf' },
      { year: '2023년', pub: '2024년 3월 26일', title: '"계속 놀라며 내일의 성공을 세운다"(그해 주제 "놀라움")', by: '악셀 뒤마·앙리루이 바우어', ctx: '매출 134억 유로(+21%), 영업이익률 42.1% 사상 최고. 신규 채용 2,400명 이상.', gist: ['역사적인 실적이 불확실한 경제·지정학 환경에 던진 도전처럼 들린다고 했다.', '에르메스가 "피난처"가 됐다며, 오래 쓰고 손때가 묻는 물건을 원하는 마음은 놀랄 일이 아니라고 했다.', '"진지하게 노력하되 스스로를 너무 진지하게 여기지 말자"는 태도를 적었다.'], q: { en: 'La maison Hermès fait aujourd\'hui figure de refuge.', ko: '에르메스는 오늘날 피난처 같은 곳이 됐다.' }, url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2024-08/1724687713/240326_hermes_urd2023_fr_03.pdf' },
      { year: '2024년 10월', pub: '2024년 10월(주주 서한)', title: '"겸손과 열정으로 우리 정원을 가꾼다"', by: '경영진', ctx: '상반기 실적이 좋았지만 지정학·경제·기후 불확실성이 컸다.', gist: ['그해 주제 "포부르의 정신"을 들며, 뿌리(정원)를 돌아보며 불확실성에 겸손하게 맞서겠다고 했다.', '스타일을 가꾸고 생산 능력에 투자해 장기적인 미래와 **독립**을 지키겠다고 했다. 리옴(퓌드돔) 가죽 공방 개장, 프린스턴·우시·긴자 매장 개장을 적었다.'], q: { en: 'we continue to cultivate our style and invest in our production capacity to protect the group\'s long-term future and independence', ko: '스타일을 가꾸고 생산 능력에 투자해 회사의 장기적 미래와 독립을 지킨다.' }, url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2024-10/1729614800/lettre-aux-actionnaires_2024_en.pdf' },
      { year: '2024년', pub: '2025년 3월 28일', title: '"포부르가 피난처가 될 때"', by: '악셀 뒤마·앙리루이 바우어', ctx: '매출 152억 유로(+15%). 명품 업계 대부분이 역성장했다. 일자리 2,300개(프랑스 약 1,300개).', gist: ['2024년을 "전환점이 된 해"라 부르며, 불확실할수록 피난처가 반갑다고 했다.', '알고리즘과 기술 가속의 세상에서도 감정은 오래가고 인간다움은 버틴다고 했다. 2025년 주제는 "손기술에 끌리다".'], q: { en: 'In a world of algorithms driven by technological acceleration … emotion endures and humanity resists', ko: '기술이 가속하는 알고리즘의 세상에서도 감정은 남고 인간다움은 버틴다.' }, url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2025-05/1746455904/250328_hermes_urd2024_en.pdf' },
      { year: '2025년', pub: '2026년 3월 20일', title: '"멋진 공동의 모험에 함께 끌려"', by: '악셀 뒤마·앙리루이 바우어', ctx: '매출 160억 유로 돌파(+9%). 관세·환율·지정학 위기.', gist: ['2025년을 코로나 이후 시기의 끝, 기술 가속의 자각, 새로운 경제·정치 질서의 시작으로 보며 "한 주기의 끝이자 새 시대의 시작인가"라고 물었다.', '불확실성 앞에서 방향을 지키되 더 경계하겠다며 매장 개장 일정도 그대로 유지했다고 했다. 2026년 주제는 "너머로 나아가다".'], q: { en: 'Is this the end of a cycle and the start of a new era?', ko: '이것은 한 주기의 끝이자 새 시대의 시작일까?' }, url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2026-04/1777391858/260320_hermes_urd2025_en.pdf' },
    ],
    undated: [
      { t: '"실패가 하나도 없으면 우리가 충분히 밀어붙이지 않은 건 아닌지 생각한다." / 에르메스의 독립은 가문을 위해서가 아니라 회사의 가치를 지키기 위해 중요하다 — 아랍에미리트 「더 내셔널」 단독 인터뷰. 게재일 확인 못 함.', src: { label: 'The National', url: 'https://www.thenationalnews.com/business/material-gains-1.715188' } },
      { t: '"우리 가죽 공방은 300명 규모로 유지한다. 그 정도여야 서로를 다 안다." / "우리 비결은 관료주의에 맞서는 것" — 미국 「글로시」 기사 인용. 날짜 확인 못 함.', src: { label: 'Glossy', url: 'https://www.glossy.co/fashion/exclusivity-continues-to-drive-demand-for-hermes' } },
    ],
  },
]

const KIND_STYLE = (k: string) =>
  k.includes('인터뷰') || k.includes('방송') ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
    : k.includes('주주총회') || k.includes('강연') ? 'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-200'
      : k.includes('실적') || k.includes('설명회') || k.includes('기자회견') ? 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200'
        : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'

const Bold = ({ t }: { t: string }) => <>{t.split(/\*\*(.+?)\*\*/g).map((x, i) => i % 2 ? <b key={i} className="text-gray-900 dark:text-white">{x}</b> : x)}</>

export default async function HermesCeoPage() {
  const cookieStore = await cookies()
  const auth = cookieStore.get('private_auth')
  if (!auth || auth.value !== process.env.PRIVATE_PASSWORD) redirect('/private/login')

  const letters = ERAS.reduce((s, e) => s + (e.letters?.length ?? 0), 0)
  const count = ERAS.reduce((s, e) => s + e.items.filter(i => !i.kind.includes('아님') && !i.kind.includes('일화') && !i.kind.includes('이양')).length, 0)

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="space-y-2">
          <Link href="/private/sp500?s=RMS" className="text-xs text-gray-500 hover:underline">← 에르메스 분석</Link>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">에르메스 역대 경영자 인터뷰 모음 (1837~2026)</h1>
          <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
            6대에 걸친 에르메스 경영자들이 신문·잡지·방송·기자회견·주주총회에서 한 말을 날짜순으로 모았다. 인터뷰마다 <b>그때 상황</b>, <b>왜 그 자리에서 말했나</b>, <b>무슨 말을 했나</b>를 적고, 핵심 문장은 원문과 함께 옮겼다. 해마다 연차보고서에 실린 경영자 편지도 함께 넣었다. 지금 확인한 기록은 언론·공개 발언 {count}건, 연차보고서·주주 서한 {letters}통이다.
          </p>
          <p className="text-xs leading-relaxed text-gray-500 dark:text-gray-400">
            읽는 법: 원문 기사를 직접 열어 보지 못하고 다른 매체의 인용으로만 확인한 말은 <b>(보도)</b> 또는 &ldquo;확인 못 함&rdquo;으로 적었다. 날짜가 자료마다 다르면 그 사실을 함께 적었다. 창업 가문과 로베르 뒤마 시대(1837~1978)는 언론 인터뷰 기록을 찾지 못해 회사 역사만 짧게 적었다.
          </p>
        </div>

        <nav className="flex flex-wrap gap-1.5">
          {ERAS.map(e => (
            <a key={e.id} href={`#${e.id}`} className="text-xs px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200 hover:opacity-80">
              {e.name.split(' — ')[0]} <span className="opacity-70">{e.years.split('~')[0]}</span>
            </a>
          ))}
        </nav>

        <section className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/30 p-4 space-y-1.5">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white">190년을 관통하는 말 — 한 줄씩</h2>
          <ul className="text-xs leading-relaxed text-gray-700 dark:text-gray-200 space-y-1 list-disc pl-4">
            <li><b>장루이 뒤마(2002년):</b> &ldquo;독립이 핵심 단어다.&rdquo; — 대형 그룹이 가족 회사를 사들이던 때.</li>
            <li><b>파트리크 토마(2010~2011년):</b> LVMH의 몰래 지분 매입을 거칠게 비난하며 가문과 함께 독립을 지켰다.</li>
            <li><b>악셀 뒤마(2014년):</b> &ldquo;에르메스는 팔지 않는다.&rdquo; — 그 싸움을 &ldquo;우리 세대의 전투&rdquo;라 불렀다.</li>
            <li><b>악셀 뒤마(2014·2025년):</b> 마케팅을 하지 않는다 — &ldquo;세상이 우리에게 왔다.&rdquo;</li>
            <li><b>악셀 뒤마(2026년):</b> 위기는 예측할 수 없으니, 통제할 수 있는 것(생산·유통·속도)을 통제한다.</li>
          </ul>
        </section>

        {ERAS.map(e => (
          <section key={e.id} id={e.id} className="scroll-mt-20 space-y-3">
            <div className="pt-4 border-t-2 border-gray-200 dark:border-gray-800">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">{e.name}</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">{e.years} · {e.who}</p>
            </div>
            {e.intro.map((p, i) => <p key={i} className="text-sm leading-relaxed text-gray-700 dark:text-gray-200"><Bold t={p} /></p>)}

            {e.items.length > 0 && (
              <ol className="relative border-l-2 border-gray-200 dark:border-gray-800 ml-1 space-y-4">
                {e.items.map((it, i) => (
                  <li key={i} className="ml-4">
                    <span className="absolute -left-[7px] mt-1.5 w-3 h-3 rounded-full bg-amber-400 dark:bg-amber-600 border-2 border-white dark:border-gray-950" />
                    <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-3.5 space-y-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">{it.date}</span>
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${KIND_STYLE(it.kind)}`}>{it.kind}</span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">{it.outlet}</span>
                      </div>
                      <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-300"><b className="text-gray-800 dark:text-gray-100">그때 상황</b> · {it.ctx}</p>
                      <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-300"><b className="text-gray-800 dark:text-gray-100">왜 말했나</b> · {it.why}</p>
                      <ul className="list-disc pl-5 space-y-1 text-sm leading-relaxed text-gray-700 dark:text-gray-200">
                        {it.said.map((s, k) => <li key={k}><Bold t={s} /></li>)}
                      </ul>
                      {it.q?.map((q, k) => (
                        <blockquote key={k} className="border-l-4 border-amber-300 dark:border-amber-700 pl-3 py-0.5">
                          <p className="text-xs italic text-gray-500 dark:text-gray-400">&ldquo;{q.en}&rdquo;</p>
                          <p className="text-sm text-gray-800 dark:text-gray-100">→ {q.ko}</p>
                        </blockquote>
                      ))}
                      {it.note && <p className="text-[11px] leading-relaxed text-amber-700 dark:text-amber-300">확인 수준: {it.note}</p>}
                      <p className="text-[11px] text-gray-400 dark:text-gray-500 flex flex-wrap gap-x-2">
                        출처:{it.src.map((s, k) => <a key={k} href={s.url} target="_blank" rel="noopener noreferrer" className="text-blue-500 dark:text-blue-400 hover:underline">{s.label} ↗</a>)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}

            {e.letters && e.letters.length > 0 && (
              <details className="rounded-xl border border-violet-200 dark:border-violet-900/60 bg-violet-50/50 dark:bg-violet-950/20 p-3.5" open>
                <summary className="cursor-pointer text-sm font-semibold text-gray-900 dark:text-white">연차보고서·주주 서한 — 해마다 쓴 경영자 편지 {e.letters.length}통</summary>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">에르메스는 해마다 연차보고서 첫머리에 그해의 주제를 담은 편지를 싣는다. 회사가 직접 쓴 글이라 인터뷰보다 다듬어져 있지만, 그해 무엇을 가장 중요하게 여겼는지가 드러난다. 모두 공식 자료에서 직접 확인했다.</p>
                <ol className="mt-3 space-y-3">
                  {e.letters.map((l, i) => (
                    <li key={i} className="rounded-lg bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 p-3 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">{l.year}</span>
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-200">{l.year.includes('월') ? '주주 서한' : '연차보고서 편지'}</span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">{l.title} · {l.pub} · {l.by}</span>
                      </div>
                      <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-300"><b className="text-gray-800 dark:text-gray-100">그해 상황</b> · {l.ctx}</p>
                      <ul className="list-disc pl-5 space-y-1 text-sm leading-relaxed text-gray-700 dark:text-gray-200">
                        {l.gist.map((g, k) => <li key={k}><Bold t={g} /></li>)}
                      </ul>
                      {l.q && (
                        <blockquote className="border-l-4 border-violet-300 dark:border-violet-700 pl-3 py-0.5">
                          <p className="text-xs italic text-gray-500 dark:text-gray-400">&ldquo;{l.q.en}&rdquo;</p>
                          <p className="text-sm text-gray-800 dark:text-gray-100">→ {l.q.ko}</p>
                        </blockquote>
                      )}
                      <a href={l.url} target="_blank" rel="noopener noreferrer" className="text-[11px] text-blue-500 dark:text-blue-400 hover:underline">공식 원문(PDF) ↗</a>
                    </li>
                  ))}
                </ol>
              </details>
            )}
            {e.lettersNote && <p className="text-[11px] text-gray-500 dark:text-gray-400">연차보고서: {e.lettersNote}</p>}

            {e.undated && e.undated.length > 0 && (
              <div className="rounded-xl bg-gray-50 dark:bg-gray-900 p-3 space-y-1.5">
                <p className="text-xs font-semibold text-gray-700 dark:text-gray-200">날짜를 확인하지 못한 말</p>
                <ul className="list-disc pl-5 space-y-1 text-xs leading-relaxed text-gray-600 dark:text-gray-300">
                  {e.undated.map((u, k) => <li key={k}>{u.t} <a href={u.src.url} target="_blank" rel="noopener noreferrer" className="text-blue-500 dark:text-blue-400 hover:underline">{u.src.label} ↗</a></li>)}
                </ul>
              </div>
            )}
          </section>
        ))}

        <p className="text-[11px] leading-relaxed text-gray-400 dark:text-gray-500 pt-4 border-t border-gray-200 dark:border-gray-800">
          정리 기준일 2026년 11월 29일. 영어 원문 인용은 짧게만 옮기고 전문은 출처 링크로 남겼다. 기업 실적 숫자는 공식 발표문 기준이다. 아티스틱 디렉터 피에르알렉시 뒤마(장루이의 아들)의 인터뷰는 경영자가 아니어서 이 모음에 넣지 않았다.
        </p>
      </div>
    </div>
  )
}
