import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'

// 에르메스 역대 경영자 인터뷰 모음 — 언론 인터뷰·방송·기자회견·주주총회·실적 발표 자리에서 한 말을 날짜순으로.
// 원문 기사를 직접 받아 대조했다(2026-11-29). 유료·차단으로 원문을 못 읽은 것은 (보도)로, 날짜가 엇갈리는 것은 그 사실을 적었다. 서버에서 로그인 확인 뒤에만 그린다.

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
type Video = { date: string; title: string; channel: string; what: string; url: string; note?: string }
type Era = { id: string; name: string; years: string; who: string; intro: string[]; items: Item[]; videos?: Video[]; letters?: Letter[]; lettersNote?: string; undated?: { t: string; src: Src }[] }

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
        date: "1989년 4월(추정)", kind: "공개 대담", outlet: "「성공의 도시」 1989(파리 소르본) — 학생 질의응답",
        ctx: "창립 150주년(1987년) 뒤, 1987년 말 두 달 만에 뮌헨·밀라노·리옹·샌프란시스코에 매장 네 곳을 열었다. 회장이 된 지 11년째로, 직원은 약 1,700명이었다. 프랑스 혁명 200주년(1989년)이었다. 그는 정부 「제10차 계획」의 혁신위원회 위원장이자, 프랑스 명품 기업 모임 「콜베르 위원회」 회장이었다.",
        why: "프랑스 경영 토론 행사 「성공의 도시」에 나와 각국 학생들의 질문을 받았다. 질문을 미리 받지 않았다며, 답이 될 만한 사진과 그림을 투명 필름에 담아 와 투영기로 보여 주며 답했다.",
        said: ["스무 살이던 1958년엔 시앙스포(파리정치대학)에 다니며 드골의 복귀를 지켜봤다. 토요일 밤 재즈 드러머로 돈을 벌었다고 했다. 2년 뒤 친구들과 시트로엥 2CV를 몰고 처음으로 파리에서 카트만두까지 갔다며, 이것이 \"럭셔리 취향\"이지 \"사치 취향\"은 아니라고 했다.", "\"럭셔리란 무엇인가\"라는 질문에는, 지난 9월 도빌에서 장인·판매자 75명과 앞으로 10년 전략을 짠 세미나(「장터와 방앗간」)에서 \"럭셔리라는 말을 한 번도 쓰지 않았다\"는 것이 답이라고 했다.", "장인을 살리는 게 일이라고 했다. 좋은 소재를 주고 제대로 임금을 줘야 한다고 했다. 비싼 원가는 비싼 값이 되고, 두 번 생각하고 산 손님이 물건을 아낀다고 했다. 생고뱅 회장의 \"매일 아침 자기 제품을 낡게 만들라\"는 말을 좋아한다며, 재즈 리듬처럼 같은 박자 위에서 늘 새 멜로디를 만드는 것을 \"스타일\"이라 불렀다.", "\"가족 회사\"를 묻자 미국에선 \"가족 사업이지만 피로 경영하지 않는다\"고 답한다며, 중요한 건 혈연이 아니라 \"가족 정신\"이라고 했다. 독립은 자기 자본으로 성장하는 데서 나온다며 에르메스를 \"아스테릭스 마을\"에 비유했다. 외부 주주를 무조건 막을 생각은 없지만 \"에르메스는 주인이 바뀌지 않는다\"고 했다.", "품질 검사원이 따로 없다고 했다. 무두질 업체 가죽의 10%만 고르고, 공방장과 장인이 다시 고르며, 장인이 스스로 검사하고, 매장과 손님이 마지막으로 본다. 남이 검사해 주면 책임감이 줄어든다고 했다. 캐나다 앨버타에서 시멘탈 소를 길러 가죽이 고기의 부산물이 아니라 주산물이 되게 하는 실험(송아지 76마리)과, 중국 누에고치 산지 방문 사진도 보여 줬다.", "\"럭셔리와 세계의 굶주림\"을 묻자, 에르메스는 실크로드처럼 사람 사이의 교류에서 태어났고 평화는 교류로 만들어진다고 답했다. 그리고 \"우리는 꿈을 판다\"고 했다.", "소통 수단으로 쇼윈도(유일하게 공짜인 에르메스), 연 1회 20만 5,000부를 찍는 잡지 「르 몽드 데르메스」, 해마다 정하는 주제를 꼽았다. 후원(스폰서십) 대신 예술가가 에르메스를 겪게 하는 메세나를 택한다고 했다. 수출이 아니라 각 나라에 뿌리내리는 \"멀티 로컬\"이어야 한다고 했다. \"사람이 돈을 위해 일하게 하지 말고, 돈이 사람을 위해 일하게 해야 한다.\""],
        q: [{ en: "Il ne faut pas confondre le goût du luxe et les goûts de luxe.", ko: "럭셔리에 대한 취향과 사치스러운 취향을 헷갈리면 안 된다." }, { en: "We are family business, nothing managed by blood.", ko: "우리는 가족 사업이지만, 피로 경영하는 건 없다." }, { en: "Hermès ne change pas de main et ne perd pas la main.", ko: "에르메스는 주인이 바뀌지 않고, 손(솜씨)도 잃지 않는다." }, { en: "Nous vendons du rêve.", ko: "우리는 꿈을 판다." }, { en: "Le sponsor paye, le mécène rayonne.", ko: "후원자는 돈을 내고, 메세나는 빛을 낸다." }, { en: "On ne fait pas travailler les hommes au profit de l'argent, on fait travailler l'argent au profit des hommes.", ko: "사람이 돈을 위해 일하게 하는 게 아니라, 돈이 사람을 위해 일하게 한다." }],
        src: [{ label: "유튜브 — Cité de la Réussite", url: "https://www.youtube.com/watch?v=UH2VSA_345Q" }],
        note: "유튜브 영상 자막(프랑스어 자동 생성)을 직접 읽고 우리말로 옮겼다. 인용문은 뜻을 바꾸지 않는 선에서 다듬었다. 날짜는 영상 속 내용(1938년생으로 20세가 1958년, 회장 11년째, 혁명 200주년)이 1989년과 맞는다. 4월 23일은 검색 요약에 나온 날짜다(추정).",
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
        date: "1993년 12월 8일", kind: "방송 인터뷰", outlet: "미국 PBS 「찰리 로즈」",
        ctx: "그해 6월 에르메스가 파리 증시에 상장했다(지분 약 20%를 시장에 내놓았고, 주가는 그 뒤 32% 올랐다). 일본은 거품 경제가 꺼져 불황이었다. 같은 날 방송분에서 일본 불황 토론 바로 뒤에 출연했다.",
        why: "상장 직후 미국 시청자에게 회사를 소개하는 자리. 장루이 뒤마가 영어로 한 보기 드문 인터뷰다. 다음 날 바로 비행기를 타야 했다.",
        said: ["일본 불황 토론을 들으며, 거품 시절 \"골든 보이\"들의 소비는 꺼졌어도 에르메스는 일본에서 꾸준히 컸다고 했다. 일본 매출이 미국만큼 크고, 일본에 들어간 지 30년이 넘었다고 했다. 일본 손님들이 까다롭게 요구해 에르메스를 더 잘하게 만들었다고 했다.", "에르메스는 가족 회사이지만, 그 \"가족\"은 소재와 장인의 손까지 아우른다고 했다. 2차 대전 때 아버지(로베르)는 칸으로 피했고 삼촌은 파리에 남았다. 가죽이 없어 면으로 가방을 만들며 버텼다고 회상했다. 아버지는 1978년에 세상을 떠났다.", "실크는 중국에서 들여와 직접 짜는데, 이 분야에서 에르메스가 1등이라고 했다. 실크로드를 따라 올리브유 비누가 실크를 씻는 법이 전해졌다는 이야기도 했다.", "왜 상장했는지 묻자, 가족 회사라 사촌들 가운데 제값에 팔고 싶은 사람도 있는데 아무도 팔려 하지 않아 증자로 풀었다고 설명했다.", "왜 잘 팔리는지 묻자 \"나무가 사과를 맺지만, 정원사가 더 잘 알 수도 있다\"며 답을 아꼈다. 혁신적이면서 고전적인 것, 그리고 품질을 꼽았다. 눈으로 보는 아름다움과 손끝으로 느끼는 아름다움이 있다고 했다. 다시 찾아오는 손님(patron)을 사랑하며, 선물 공세 대신 웃으며 문을 열어 준다고 했다.", "에르메스는 국제 기업이 아니라 그 나라 문화를 존중하는 \"멀티 로컬\" 기업이라고 했다.", "프랑스인은 \"자랑스러워하되 오만하지 않아야\" 한다고 했다. 프랑스의 약점으로 \"특허를 충분히 내지 않는다\"는 점을 꼽았다. 미국·캐나다, 유럽, 아시아로 시장이 나뉘는 만큼 새 경쟁자는 한국 같은 신흥 아시아에서 나올 것이라며, 유럽이 하나로 뭉쳐야 한다고 했다."],
        q: [{ en: "A tree [gives] apples. The gardener knows maybe more.", ko: "나무가 사과를 맺는다. 정원사가 더 잘 알지도 모르지만." }, { en: "I love the customer.", ko: "나는 손님을 사랑한다." }, { en: "We are multi-local.", ko: "우리는 멀티 로컬 기업이다." }, { en: "Proud, not arrogant.", ko: "자랑스러워하되, 오만하지 않게." }, { en: "We do not patent enough.", ko: "우리(프랑스)는 특허를 충분히 내지 않는다." }],
        src: [{ label: "찰리 로즈 — 영상·대본(방송일 1993-12-08)", url: "https://charlierose.com/videos/150" }],
        note: "찰리 로즈 사이트의 대본을 직접 읽고 옮겼다. 대본이 군데군데 끊겨 있어 앞뒤가 이어지는 부분만 썼다. 인용문의 [ ] 안은 끊긴 말을 채운 것이다.",
      },
      {
        date: "1996년 6월(WWD 6월 17일자)", kind: "전시장 안내 중 발언", outlet: "뉴욕 57번가 매장 장갑 전시 \"르 강 엘레강스\" — WWD",
        ctx: "에르메스는 1878년부터 장갑을 만들었다. 장인 기술이 사라지는 것이 업계의 걱정거리였다.",
        why: "파리에서 뉴욕을 찾아 장갑 전시를 둘러보며 한 말.",
        said: ["우아함을 표현하는 가장 좋은 방법은 손이라며 장갑에 대한 사랑을 보여 주고 싶다고 했다. 반년마다 새 장갑 컬렉션을 낸다고 했다.", "장갑 장인들이 \"사라지고 있다\"고 걱정했다."],
        q: [{ en: "The best way to express elegance was the hand — we want to show this love for gloves that we have.", ko: "우아함을 표현하는 가장 좋은 방법은 손이었다 — 우리가 가진 장갑에 대한 사랑을 보여 주고 싶다." }, { en: "In the case of gloves, these people are disappearing.", ko: "장갑의 경우, 이 장인들이 사라지고 있다." }],
        src: [{ label: "WWD 원문(1996-06-17)", url: "https://wwd.com/fashion-news/fashion-features/article-1122500/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: '1997년 2월', kind: '방송 인터뷰', outlet: '프랑스 3 렌(지역 방송), 파리 에밀 에르메스 박물관에서 촬영',
        ctx: '에르메스가 실크·향수·시계로 사업을 넓히던 시기. 그래도 회사의 뿌리는 말 마구(馬具)라는 점을 강조하던 때다.',
        why: '회사의 정체성을 소개하는 문화 방송.',
        said: ['말과 마구간의 세계가 에르메스의 역사와 깊이 이어져 있다고 시적으로 이야기했다. 방송 제목: "에르메스의 마법의 묘약은 마구간이다"(프랑스 국립시청각연구소 보관).'],
        src: [{ label: 'INA 미디어클립 — 영상 정보', url: 'https://mediaclip.ina.fr/en/r21071847-jean-louis-dumas-ceo-of-hermes-the-magic-potion-of-hermes-is-the-stable.html' }],
      },
      {
        date: "1997년 9월(WWD 9월 30일자)", kind: "매장 개장 인터뷰", outlet: "미국 베벌리힐스 로데오 드라이브 새 매장 — WWD",
        ctx: "명품 회사들이 스타 디자이너를 앞다퉈 영입하며 화제를 만들던 때. 에르메스는 같은 해 마르탱 마르지엘라를 여성복 디자이너로 앉혔다.",
        why: "새 매장 개장 행사(손님 1,600명)와 매장 안내 중의 인터뷰. 첫 손님으로 진짜 말을 매장에 들였다.",
        said: ["에르메스가 과거에 얼마나 뿌리를 두고, 지금 얼마나 생기 있고, 앞날에 얼마나 큰 가능성이 있는지를 이야기했다.", "에르메스는 핸드백이 아니라 그 안을 뒤지는 여인의 손이고, 그녀의 세계를 지켜 주는 가방이라고 했다.", "스타 디자이너 영입 경쟁에 대해, 화제를 위해 한 게 아니며 \"우리는 우리일 뿐\"이라고 했다. 의미 없는 쇼를 하는 쿠튀르 하우스가 아니라는 것."],
        q: [{ en: "Hermes is not just the handbag; it is the hand of the lady searching inside this handbag, the handbag safeguarding her personal world. Hermes is a jewel box, a shelter for dreams.", ko: "에르메스는 핸드백만이 아니다. 그 안을 뒤지는 여인의 손이고, 그녀만의 세계를 지키는 가방이다. 에르메스는 보석함이고, 꿈의 피난처다." }, { en: "It is my hope that people will turn those dreams into so many orange shopping bags, they won't know why God only gave them two hands.", ko: "사람들이 그 꿈을 주황색 쇼핑백으로 잔뜩 바꿔, 왜 신이 손을 두 개만 줬는지 모르게 되길 바란다." }, { en: "No, we are who we are.", ko: "아니다, 우리는 우리일 뿐이다." }],
        src: [{ label: "WWD 원문(1997-09-30)", url: "https://wwd.com/fashion-news/fashion-features/article-1120056/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "1998년 3월(WWD 3월 27일자)", kind: "출시 행사 발언", outlet: "남성 향수 \"로카바르\" 출시 — 미국 승마 국가대표팀 본부(뉴저지)",
        ctx: "말 마구에서 출발한 회사가 향수로 사업을 넓히던 때.",
        why: "새 향수 이름의 유래를 설명.",
        said: ["향수 이름은 에르메스의 유명한 말 담요에서 왔다고 했다. 1930년대 에르메스를 찾은 영국 마구 장인들이 줄무늬 양모 담요를 \"러그 어 바르(줄무늬 깔개)\"라고 불렀고, 그것이 \"로카바르\"가 됐다는 것."],
        src: [{ label: "WWD 원문(1998-03-27)", url: "https://wwd.com/fashion-news/fashion-features/feature/article-1093854-1803152/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "1999년 3월 23일(WWD 3월 24일자)", kind: "전화 인터뷰", outlet: "WWD — 1998년 연간 실적",
        ctx: "1997~1998년 아시아 외환위기로 아시아 명품 수요가 무너졌다. 에르메스 순이익은 10.2% 늘었다.",
        why: "위기 속 실적을 설명.",
        said: ["1998년은 \"싸움의 해였지 위기의 해는 아니었다\"고 했다. 순이익이 늘어 아시아 위기를 버텼음을 보여 줬다는 것.", "승리도 아니고 나팔을 불 일도 아니지만, 지역별·상품별 매출 균형을 지킨 게 중요하다고 했다. 급여부터 광고까지 기본적인 비용 관리로 이익률을 높였다."],
        q: [{ en: "It was a year of struggle but not one of crisis.", ko: "싸움의 해였지, 위기의 해는 아니었다." }, { en: "This is not a triumph and we are not sounding the trumpets. But what counts is that we finished the year by maintaining balanced regional sales and balanced sales among our product groups.", ko: "승리도 아니고 나팔을 불 일도 아니다. 중요한 건 지역별·상품별 매출 균형을 지키며 한 해를 마쳤다는 것이다." }],
        src: [{ label: "WWD 원문(1999-03-24)", url: "https://wwd.com/fashion-news/fashion-features/article-1080339/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "1999년 5월 31일(WWD 6월 1일자)", kind: "주주총회 뒤 인터뷰", outlet: "에르메스 주주총회 — WWD",
        ctx: "나흘 전 구찌와 PPR(지금의 케링)이 손잡고 대형 명품 그룹을 만들기로 했다. LVMH가 어느 패션 회사든 노릴 수 있다는 관측이 돌았다.",
        why: "\"에르메스도 인수 대상이 되느냐\"는 질문에 답했다.",
        said: ["에르메스는 명품 인수합병 열풍에 휩쓸리지 않으며 팔지 않는다고 했다. 성장을 위해 그룹과 손잡을 필요도 없다고 했다.", "160년 동안 가문이 지배해 왔고 그것은 바뀌지 않는다며, 회사는 완전히 자기 돈으로 굴러가고 현금 흐름이 늘고 있다고 했다.", "존 롭(구두)·퓌포르카(은 세공)·생루이(크리스털) 인수는 이익을 늘리려는 게 아니라 기술을 더하려는 것이라고 했다. 2000년 뉴욕 매디슨가, 도쿄 긴자 매장 개장 계획을 밝혔다."],
        q: [{ en: "For 160 years we've been family controlled, and that is not changing.", ko: "160년 동안 우리는 가문이 지배해 왔고, 그건 바뀌지 않는다." }, { en: "We are completely self-financed, and our cash flow is increasing.", ko: "우리는 완전히 자기 돈으로 운영되고, 현금 흐름은 늘고 있다." }],
        src: [{ label: "WWD 원문(1999-06-01, \"뒤마, 에르메스는 팔지 않는다\")", url: "https://wwd.com/fashion-news/fashion-features/feature/article-1085273-1811264/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "1999년 7월 8일(WWD 7월 9일자)", kind: "공동 기자회견", outlet: "장폴 고티에 지분 35% 인수 발표(파리)",
        ctx: "LVMH와 구찌·PPR이 구찌를 두고 인수전을 벌이던 해. 큰 그룹의 인수가 아닌 다른 길이 있느냐가 관심사였다. 뒤마는 고티에의 줄무늬 수병 셔츠를 어깨에 걸치고, 고티에는 에르메스 넥타이를 맸다.",
        why: "\"현금을 왜 패션 회사에 쓰느냐\"는 질문에 답한 기자회견.",
        said: ["큰 금융 공룡들이 만든 방식만 있는 게 아니라며, 에르메스의 지분 투자는 금융 투자가 아니라 산업 투자라고 했다.", "애널리스트들은 현금을 쓰라고 소리치다가, 쓰면 또 소리친다고 한숨을 쉬었다. 35년 전 에르메스에 들어왔을 때도 지금과 같은 회사였다고 했다."],
        q: [{ en: "I am not running a portfolio. I am not a mutual fund for luxury goods.", ko: "나는 포트폴리오를 굴리는 게 아니다. 명품 투자 펀드가 아니다." }, { en: "You know financial analysts — one meeting they scream, 'Why don't you invest some of your cash reserves?' And so you do, and they scream about that too.", ko: "애널리스트들 아시지 않나 — 어느 회의에선 \"왜 현금을 투자하지 않느냐\"고 소리치고, 그래서 투자하면 또 그걸로 소리친다." }],
        src: [{ label: "WWD 원문(1999-07-09)", url: "https://wwd.com/fashion-news/fashion-features/feature/article-1084913-1811602/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "1999년 9월 9일(WWD 9월 10일자)", kind: "실적 발표 발언", outlet: "1999년 상반기 실적 — WWD",
        ctx: "아시아 경제가 살아나며 상반기 순이익이 33% 늘었다. 2년째 마르탱 마르지엘라가 여성복을 맡고 있었다.",
        why: "실적 급증의 이유를 설명.",
        said: ["성장의 일부를 마르지엘라의 패션이 회사 전체에 준 영향 덕으로 돌렸다. 기성복에서 온 새로움 덕에 에르메스 이미지가 \"라이프스타일 브랜드\"로 바뀌고 있다고 했다.", "밀라노 같은 \"새 세대\" 매장이 매출을 계속 끌어올릴 것이라고 했다."],
        q: [{ en: "The image of Hermes, thanks to a renewal coming from the ready-to-wear, is evolving towards a more-lifestyle brand.", ko: "기성복에서 온 새로움 덕분에 에르메스의 이미지가 라이프스타일 브랜드 쪽으로 바뀌고 있다." }],
        src: [{ label: "WWD 원문(1999-09-10)", url: "https://wwd.com/fashion-news/fashion-features/feature/article-1087965-1808714/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2000년 5월 22일(WWD 5월 23일자)", kind: "주주총회 발언", outlet: "에르메스 주주총회(유네스코 회의장)",
        ctx: "닷컴 열풍. 명품 회사들이 온라인 판매 방법을 고민하던 때.",
        why: "인터넷 진출 계획에 대한 질문.",
        said: ["온라인에 나간다면 작은 전시장이 아니라 팔기 위해서이며, 직접 할 것이라고 했다. 내부 전담팀이 며칠 안에 결론을 낸다고 했다.", "켈리 백처럼 손으로 만져 보고 싶은 물건은 온라인에 맞지 않을 수 있지만 향수·시계·수첩은 잘 맞을 수 있다고 했다."],
        q: [{ en: "If we go online, it will be to sell, and not just through some little gallery. And, if we do, it will be on our own.", ko: "온라인에 간다면 팔기 위해서지, 작은 전시장 같은 게 아니다. 그리고 한다면 우리 스스로 한다." }],
        src: [{ label: "WWD 원문(2000-05-23)", url: "https://wwd.com/fashion-news/fashion-features/article-1194655/" }],
        note: "WWD 원문에서 직접 확인했다. 에르메스는 2002년 미국에서 온라인 매장을 열었다.",
      },
      {
        date: "2000년 9월 19일(WWD 9월 20일자)", kind: "매장 안내 중 발언", outlet: "뉴욕 매디슨가 새 매장(약 1,860㎡) — WWD",
        ctx: "뉴욕 매디슨가에 대형 매장 \"메종 에르메스\"를 열었다. 디자이너 질 샌더가 에르메스로 온다는 소문이 돌았다.",
        why: "소문에 대한 질문.",
        said: ["질 샌더 영입설을 \"아니다\"라며 고개를 저었다. 그를 아주 좋아하고 앞으로 무엇을 할지 관심이 많지만, 그것은 그녀의 선택이라고 했다."],
        src: [{ label: "WWD 원문(2000-09-20)", url: "https://wwd.com/fashion-news/fashion-features/article-1199996/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: '2002년', kind: '신문 인터뷰', outlet: '미국 패션 업계지 「WWD」',
        ctx: 'LVMH·구찌 그룹(지금의 케링) 같은 대형 그룹이 유럽의 가족 명품 회사를 잇달아 사들이던 때. 1999년에는 LVMH와 구찌가 인수전을 벌였다. WWD는 이 인터뷰를 "드문 인터뷰"라고 불렀다.',
        why: '"에르메스도 큰 그룹에 들어가나"라는 질문에 답하는 자리.',
        said: [
          '독립이 가장 중요하다고 했다. 큰 그룹들은 그들 나름의 성과와 문제가 있으며, 에르메스는 거리를 둔다고 했다. 독립은 늘 가문의 유산이었다는 것.',
          '품질에 대해, 에르메스 물건은 눈으로만이 아니라 다른 감각으로도 느끼는 물건이라며 가방 잠금쇠 소리, 가죽 냄새를 예로 들었다.',
        ],
        q: [
          { en: 'Independence is the key word. We are surrounded by big groups. They have their achievements and they have their problems. We try to stay at a distance. Independence has always been the legacy of my family.', ko: '독립이 핵심 단어다. 우리는 큰 그룹들에 둘러싸여 있다. 그들에겐 그들의 성과와 문제가 있다. 우리는 거리를 두려 한다. 독립은 늘 우리 가문의 유산이었다.' },
          { en: 'You look with your eyes at an Hermès product, but you can also feel a product in other ways. It can also be about the sound of a clasp that a handbag makes, the smell of the leather.', ko: '에르메스 물건은 눈으로 보지만 다른 방식으로도 느낄 수 있다. 가방 잠금쇠가 내는 소리, 가죽 냄새 같은 것이다.' },
        ],
        src: [{ label: 'WWD — 장루이 뒤마 부고(2010-05-01)', url: 'https://wwd.com/business-news/business-features/feature/jean-louis-dumas-dies-at-72-3056860-1324762/' }, { label: 'WWD — 은퇴 기사(2005-09-16)', url: 'https://wwd.com/fashion-news/fashion-features/handing-over-the-reins-ceo-jean-louis-dumas-set-to-retire-at-hermes-562222/' }],
        note: '2002년 원문 기사 자체는 찾지 못했다. WWD가 2005년·2010년 기사에서 인용한 문장을 원문으로 확인했다.',
      },
      {
        date: "2003년 5월 19일(WWD 5월 20일자)", kind: "단독 인터뷰", outlet: "WWD — 장폴 고티에 여성복 디자이너 선임",
        ctx: "여성복을 맡던 마르탱 마르지엘라가 계약을 연장하지 않았다. 뒤마가 고티에에게 후임 추천을 부탁했다가 고티에 본인을 영입했다(1999년부터 고티에 회사 지분 35% 보유).",
        why: "전통적인 회사가 \"파격적인\" 디자이너를 데려온 이유를 설명.",
        said: ["고티에는 재능 있는 사람이며, 그에게도 에르메스에게도 새 도전의 기회를 주려는 것이라고 했다.", "마르지엘라는 에르메스의 현대적인 언어를 만들었고 \"우리 방식을 아주 잘 이해했다\"며, 이번 결정에 경제적 이유는 없다고 했다.", "고티에는 여성복만 맡고, 남성복은 \"우리의 스타\" 베로니크 니샤니앙이 계속 맡는다고 했다."],
        q: [{ en: "We love tradition, but we are not tradition-bound.", ko: "우리는 전통을 사랑하지만 전통에 묶여 있지 않다." }, { en: "Martin succeeded in creating a contemporary language for Hermès.", ko: "마르탱은 에르메스의 현대적인 언어를 만드는 데 성공했다." }, { en: "The challenge is to create a continuation of the Hermès style, which has the quality of being fashion and nonfashion at the same time.", ko: "과제는 유행이면서 동시에 유행이 아닌 에르메스 스타일을 이어 가는 것이다." }],
        src: [{ label: "WWD 원문(2003-05-20)", url: "https://wwd.com/fashion-news/fashion-features/herm-233-s-8217-new-jockey-luxury-group-hands-rtw-reins-to-gaultier-730887/" }, { label: "WWD 부고(2010-05-01)", url: "https://wwd.com/business-news/business-features/feature/jean-louis-dumas-dies-at-72-3056860-1324762/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2003년 6월 초(주주총회, WWD 6월 4일자)", kind: "주주총회 발언", outlet: "에르메스 주주총회",
        ctx: "사스(중증급성호흡기증후군)가 아시아를 덮쳐 명품 판매가 줄었다.",
        why: "사스 영향에 대한 주주 질문.",
        said: ["사스 영향이 사라지는 것 같다며 \"이미 잊힌 것 같다\"고 했다. 4월 홍콩 매장 매출이 2% 늘었다는 것을 근거로 들었다."],
        q: [{ en: "I'm under the impression it's already forgotten.", ko: "이미 잊힌 것 같다는 느낌이다." }],
        src: [{ label: "WWD 원문(2003-06-04)", url: "https://wwd.com/fashion-news/fashion-features/feature/sars-hits-luxury-herm-232-s-729612-1905253/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: '2005년 9월 15일(WWD 9월 16일자)', kind: '은퇴 발표 성명·인터뷰', outlet: '회사 발표, 파트리크 토마의 WWD 인터뷰',
        ctx: '장루이 뒤마(67세)가 2006년 1월부터 대표와 예술 감독에서 물러난다고 발표했다. 공식 이유는 "개인적 사정"이었지만 건강이 나빠 보인다는 관측이 많았다(파킨슨병, 2010년 부고 기사). 2004년부터 공동 대표였던 파트리크 토마가 단독 경영자가 됐다. 같은 달 벨기에 금융가가 지분을 산다는 소문이 돌았다.',
        why: '은퇴 발표와 함께 "가문이 지분을 팔 것인가"라는 시장의 의문에 답했다.',
        said: [
          '장루이 뒤마는 성명에서, 이사회의 만장일치 지지 속에 가족 회사의 고삐를 토마와 경영진에게 넘긴다며, 그들이 에르메스의 뿌리에서 수액을 끌어올려 고객의 꿈에 답하는 새 가지를 키울 것이라고 했다.',
          '토마는 WWD에 "거인의 뒤를 잇는다는 말을 듣고 아주 작아진 기분"이라며, 뒤마를 "시인이면서 동시에 장사꾼"이라고 했다. 은퇴는 몇 년 전부터 조용히 준비했고 건강 때문에 서두른 것은 아니라고 했다.',
          '가문은 어느 때보다 지분을 지킬 생각이며 팔 계획이 전혀 없고 "어느 때보다 단합돼 있다"고 했다.',
        ],
        q: [
          { en: "He's a poet and a grocer at the same time.", ko: '그는 시인이면서 동시에 장사꾼이다.(토마)' },
          { en: 'The family has asked me to say that they plan to hold on to their shares more than ever. … The family is more united than ever.', ko: '가문은 어느 때보다 지분을 지킬 것이라고 전해 달라고 했다. 가문은 어느 때보다 단합돼 있다.(토마)' },
        ],
        src: [{ label: 'WWD — 은퇴 기사(2005-09-16)', url: 'https://wwd.com/fashion-news/fashion-features/handing-over-the-reins-ceo-jean-louis-dumas-set-to-retire-at-hermes-562222/' }, { label: 'WWD — 부고(2010-05-01)', url: 'https://wwd.com/business-news/business-features/feature/jean-louis-dumas-dies-at-72-3056860-1324762/' }],
        note: 'WWD 원문에서 직접 확인했다. 장루이 뒤마는 2010년 5월 1일 72세로 세상을 떠났다.',
      },
    ],
    videos: [
      { date: "1987년 7월 13일", title: "창립 150주년 — 피에르베니트 직원 잔치", channel: "프랑스 레지옹 3 리옹(INA)", what: "창립 150년을 맞아 실크 스카프 공방(아르노사비) 직원들을 초대한 잔치. 장루이 뒤마가 직접 행사를 이끄는 모습이 나온다.", url: "https://mediaclip.ina.fr/en/lyc8707131036-the-150th-anniversary-of-the-maison-hermes-celebrated-in-pierre-benite.html", note: "INA(프랑스 국립 방송 아카이브) 목록에서 날짜·내용을 확인했다. 영상은 유료 열람." },
      { date: "1988년 10월 27일", title: "「에르메스 모드」", channel: "프랑스 레지옹 3(INA)", what: "에르메스 옷 소개 방송 속 인터뷰. 검색 요약으로는 \"유명함과 평판의 차이\"를 켈리·볼리드 백을 예로 설명했다(보도).", url: "https://mediaclip.ina.fr/fr/cac89012714-mode-hermes.html", note: "INA(프랑스 국립 방송 아카이브) 목록에서 날짜·내용을 확인했다. 영상은 유료 열람. 발언 내용은 검색 요약." },
      { date: "1993년 11월 18일", title: "「에르메스 카레(스카프) 순회전」 생방송 출연 1·2부", channel: "프랑스 3 스트라스부르 알자스(INA)", what: "스트라스부르 상공회의소 전시 현장 생방송. 실크 스카프 제작 과정을 보며 \"90cm 정사각형 안에 그림을 담기가 쉽지 않다\"고 했고, 2부에서 그림 작가들이 한 주제를 오래 공부한 뒤 그린다며 \"우리는 매번 이야기를 한다\"고 했다. 손님들은 보통 스카프 이름을 기억하지 못한다는 말도 했다.", url: "https://mediaclip.ina.fr/fr/r21069827-jean-louis-dumas-a-propos-des-carres-hermes-nous-racontons-a-chaque-fois-une-histoire-2-2.html", note: "INA(프랑스 국립 방송 아카이브) 목록에서 날짜·내용을 확인했다. 영상은 유료 열람." },
      { date: "1997년 2월 15일", title: "「에르메스의 마법의 묘약은 마구간이다」", channel: "프랑스 3 렌(INA)", what: "파리 에밀 에르메스 박물관에서 찍은 인터뷰. \"에르메스의 마법의 묘약은 마구간이다. 마구간 가까이 있는 것엔 모두 우아함이 묻어 있다\", \"말은 좋은 냄새와 좋은 생각을 불러온다… 말이 재능을 낳았다\"고 했다.", url: "https://mediaclip.ina.fr/en/r21071847-jean-louis-dumas-ceo-of-hermes-the-magic-potion-of-hermes-is-the-stable.html", note: "INA(프랑스 국립 방송 아카이브) 목록에서 날짜·내용을 확인했다. 영상은 유료 열람." },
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
        date: "2006년 10월 16일(WWD 10월 19일자)", kind: "매장 개장 발언", outlet: "베네치아 첫 직영 매장 개장 — WWD",
        ctx: "단독 경영자가 된 첫해. 에르메스는 아테네·코펜하겐·암스테르담에 잇달아 매장을 열며 유럽 매장을 직영으로 바꾸던 때다.",
        why: "베네치아 산마르코 성당의 청동 말 조각상 복제품 복원을 지원한 것을 두고 농담하며 매장 철학을 설명했다.",
        said: ["매장마다 \"새 세대\" 매장이라며, 각자 새 콘셉트를 갖되 그 도시의 건축 구조에 맞고 그것을 비춰야 한다고 했다.", "베네치아 매장은 \"보석함 같은 아늑한 느낌\"을 원했다고 했다."],
        q: [{ en: "Well, now you can say Hermès financed the restoration of a copy.", ko: "이제 에르메스가 복제품 복원 비용을 댔다고 말할 수 있겠네요." }, { en: "We wanted a homey feeling — it's like a jewel box.", ko: "아늑한 느낌을 원했다 — 보석함 같은." }],
        src: [{ label: "WWD 원문(2006-10-19)", url: "https://wwd.com/business-news/retail/hermes-a-celebration-in-venice-519452/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2007년 6월 6일", kind: "신문 인터뷰", outlet: "WWD — 인도 진출 준비 기사",
        ctx: "명품 호황기. 에르메스는 그달 뉴욕 월스트리트에 매장을 열었고, 매장 약 40곳을 새로 짓거나 고치고 있었다.",
        why: "해외 확장 계획을 설명.",
        said: ["미국이 \"엄청난 잠재력\"을 가진 시장이라고 했다. 그해 매장 개장·리뉴얼에 7,000만~8,000만 유로를 쓴다고 했다. 인도 진출 준비도 이야기했다(기사 제목)."],
        src: [{ label: "WWD 원문(2007-06-06)", url: "https://wwd.com/business-news/financial/feature/hermes-readies-for-entry-into-india-494300-2034642/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2009년 2월(보도)", kind: "잡지 인터뷰", outlet: "독일 경제지 「비르트샤프츠보헤」 — \"많은 것이 심리다\"",
        ctx: "금융위기 한가운데.",
        why: "독일 독자에게 위기 대응을 설명한 인터뷰.",
        said: ["장기 전략을 바꾸지 않으며 회사에 빚이 없다고 했다(보도). 인터뷰 제목은 \"많은 것이 심리다(Vieles ist Psychologie)\"."],
        src: [{ label: "비르트샤프츠보헤 원문", url: "https://www.wiwo.de/unternehmen/hermes-chef-patrick-thomas-im-interview-vieles-ist-psychologie/5515510.html" }],
        note: "검색으로 확인한 보도다(원문 사이트가 이 환경에서 막혀 있어 직접 읽지 못함).",
      },
      {
        date: "2009년 2월 5일(WWD 2월 6일자)", kind: "신문 인터뷰", outlet: "WWD — 2008년 연말 매출 발표 뒤",
        ctx: "리먼 사태 다섯 달 뒤. 명품 업계가 일제히 판매 감소와 감원을 발표하던 때다.",
        why: "금융위기 한가운데서 에르메스가 어떻게 버티는지 묻는 인터뷰.",
        said: ["일본을 빼고 모든 곳에서 성장했지만 성장률은 분명히 떨어지고 있다고 했다.", "위기를 버틸 준비는 잘 돼 있지만 위기를 맞지 않을 수는 없다고 했다. 미국은 \"아직 공황은 아니다\"라고 했다.", "간접비는 줄이지만 감원은 없고 광고·홍보 예산은 유지한다고 했다. 일부 공장 증설은 미뤘다."],
        q: [{ en: "We are pretty well equipped to hold on during the crisis. But there is no doubt we will be hit by the crisis.", ko: "우리는 위기를 버틸 준비가 꽤 잘 돼 있다. 하지만 위기를 맞을 것이라는 데는 의심의 여지가 없다." }, { en: "It's not a depression yet.", ko: "아직 공황은 아니다." }],
        src: [{ label: "WWD 원문(2009-02-06)", url: "https://wwd.com/business-news/financial/feature/hermes-cites-robust-holiday-sales-1969092-1552251/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2009년 3월(연간 실적 발표, 보도)", kind: "실적 발표 발언", outlet: "WWD 등",
        ctx: "2008년 실적은 선방했지만 위기가 실물 경제로 번지던 때.",
        why: "2009년 전망을 묻는 질문에 답했다.",
        said: ["지난해는 잘 버텼지만 위기는 아직 앞에 있다고 했다. 2009년 매출은 제자리일 것으로 봤다(보도)."],
        q: [{ en: "The company resisted very well last year: I think the crisis is ahead of us.", ko: "회사는 지난해 아주 잘 버텼다. 위기는 아직 우리 앞에 있다고 생각한다." }],
        src: [{ label: "WWD 지면(2009-03-20, PDF)", url: "https://wwd.com/wp-content/uploads/2009/03/wwd0320.pdf" }],
        note: "검색으로 확인한 보도다(원문 사이트가 이 환경에서 막혀 있어 직접 읽지 못함).",
      },
      {
        date: "2009년 6월(보도)", kind: "콘퍼런스 발언", outlet: "로이터 세계 명품 서밋(파리)",
        ctx: "명품 판매가 크게 줄던 때.",
        why: "업계 전망을 묻는 자리.",
        said: ["시계·보석은 회복에 적어도 2년이 걸리고 패션은 더 빨리 돌아올 수 있다며, 혼란이 꽤 오래, 아마 2년쯤 갈 것이라고 했다. 투자 예산을 1.8억에서 1.6억 유로로 줄였다고 했다(보도)."],
        q: [{ en: "In my opinion, turbulence will last rather long, maybe two years.", ko: "내 생각에 혼란은 꽤 오래, 아마 2년쯤 갈 것이다." }],
        src: [{ label: "로이터 기사(Investing.com 게재)", url: "https://investing.com/news/equities-news/reuters-summit-update-1-luxury-market-faces-turbulence-hermes-60950" }],
        note: "검색으로 확인한 보도다(원문 사이트가 이 환경에서 막혀 있어 직접 읽지 못함).",
      },
      {
        date: "2009년 11월 5일(WWD 11월 6일자)", kind: "신문 인터뷰", outlet: "WWD — 3분기 매출 발표",
        ctx: "금융위기 뒤 회복 조짐이 보이던 때.",
        why: "10월 판매 흐름과 인기 상품을 묻는 질문.",
        said: ["10월 판매가 9월과 같거나 조금 낫다고 했다. 린디·집시에르 같은 새 가방이 성공했고 켈리·버킨도 계속 잘 팔린다고 했다."],
        q: [{ en: "Sales trends in October are in line with the results we saw in September, if not slightly better.", ko: "10월 판매 흐름은 9월과 비슷하거나 조금 낫다." }],
        src: [{ label: "WWD 원문(2009-11-06)", url: "https://wwd.com/fashion-news/designer-luxury/herms-sales-rise-102-percent-in-quarter-2364086/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2010년 3월 24일(WWD 3월 25일자)", kind: "신문 인터뷰", outlet: "WWD — 2009년 연간 실적 발표 뒤",
        ctx: "위기 뒤 회복 초입. 2009년 순이익은 제자리였다.",
        why: "2010년 전망과 지역별 전략을 설명.",
        said: ["2010년은 \"비교적 조심스럽게\" 보며 환율 제외 5% 넘는 성장을 예상했다.", "미국은 크게 떨어지고 크게 튀어 오르는, 단기적으로 가장 거칠게 반응하는 나라라고 했다.", "단기 초점은 아시아, 중기는 중남미와 러시아, 장기는 인도라고 했다."],
        q: [{ en: "The United States is always surprising. It falls sharply and it bounces back sharply.", ko: "미국은 늘 놀랍다. 크게 떨어지고 크게 튀어 오른다." }],
        src: [{ label: "WWD 원문(2010-03-25)", url: "https://wwd.com/fashion-news/designer-luxury/herms-net-profit-flat-in-2009-3012529/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2010년 8월 말(추정)", kind: "라디오 인터뷰", outlet: "프랑스 라디오 Europe 1 — 상반기 실적 발표 날 저녁",
        ctx: "금융위기 이듬해. 7월에 상반기 매출이 10억 유로를 넘었다고 밝힌 데 이어, 상반기 영업이익이 3억 유로를 넘어 지난해보다 약 50% 늘었다고 발표했다. 주가는 연초보다 50% 올라 사상 최고였다. 크리스토프 르메르가 장폴 고티에의 뒤를 이어 여성복을 맡게 됐고, 장관 에리크 뵈르트의 부인 플로랑스 뵈르트가 감독이사회에 들어왔다. 두 달 뒤 LVMH가 몰래 모은 지분을 공개한다.",
        why: "진행자가 \"신들의 전령 에르메스가 날개 달린 발로 위기 위를 난다\"며, 지난해가 나빠서 좋아 보이는 것 아니냐, 프랑스 경기가 나쁜데 왜 잘 팔리냐고 물었다.",
        said: ["지난해도 나쁘지 않았다고 했다. 시장이 무너진 2009년 상반기에도 판매와 이익을 지켰다고 했다. 이번 급증은 고정비가 큰 산업이라 판매가 늘면 이익이 크게 뛰는 \"지렛대 효과\"라고 설명했다.", "대중화권(중국·홍콩 등)이 일본을 제치고 첫째 시장이 되고 있다고 했다. 더 놀라운 건 프랑스 +15%, 유럽 +20%, 미국 +28%로 전통 시장이 버틴 것이라고 했다.", "경기가 나빠도 품질 좋고 창의적으로 계속 새로워지는 \"아름다운 물건\"을 찾는 흐름이 강하다고 했다. 에르메스 매장 방문은 \"매혹\"이고, 매장마다 다른 매혹이라고 했다.", "하반기에만 매장 14곳(중국 2곳, 멕시코 2곳, 호주·미국, 프랑스 낭트·스트라스부르·몽펠리에)을 연다. 작은 매장이라도 버틸 만큼 에르메스를 아는 손님이 있는 도시를 고른다고 했다. 다만 \"솔직히\" 속도는 생산 능력에 맞춘다고 했다.", "창업자 티에리 에르메스의 철학은 원가를 거의 따지지 않고 가장 뛰어난 물건을 만드는 것이며, 이를 가구·식기·시계·기성복으로 넓혔다고 했다. 남성복은 베로니크 니샤니앙 덕에 업계 최고가 됐다고 했다.", "고티에에서 르메르로 바뀐 것은 창작을 새롭게 하려고 주기적으로 하는 일이며, 고티에와 \"아주 가족적이고 우호적으로\" 합의했다고 했다. 뵈르트는 능력을 보고 뽑았다고만 했다.", "주가가 하늘까지 오르냐는 질문엔 \"하늘은 아직 멀었다\"며, 주주들이 주식을 제값에 평가해 준 것이라고 했다."],
        q: [{ en: "La grande Chine est en train de devenir notre premier marché, remplaçant en cela le Japon.", ko: "대중화권이 일본을 대신해 우리의 첫째 시장이 되고 있다." }, { en: "L'expérience de visite d'un magasin Hermès, c'est un enchantement, et c'est un enchantement différent dans chaque magasin.", ko: "에르메스 매장을 찾는 경험은 매혹이다. 그것도 매장마다 다른 매혹이다." }, { en: "Nous le faisons à notre rythme, en fonction surtout, il faut bien dire la vérité, de nos capacités de fabrication.", ko: "우리는 우리 속도로 한다. 솔직히 말하면 무엇보다 생산 능력에 맞춘다." }, { en: "Faire l'objet le plus excellent possible, sans aucune considération économique pratiquement de prix de revient.", ko: "원가를 거의 따지지 않고 가장 뛰어난 물건을 만드는 것(창업자의 철학)." }, { en: "Nous sommes loin d'être au ciel.", ko: "하늘은 아직 멀었다." }],
        src: [{ label: "유튜브 — Europe 1", url: "https://www.youtube.com/watch?v=HhLlFzzNTw0" }],
        note: "유튜브 영상 자막(프랑스어 자동 생성)을 직접 읽고 우리말로 옮겼다. 날짜는 영상 속 내용(상반기 영업이익 +50%, 고티에→르메르 교체, 뵈르트 선임, 주가 연초 대비 +50%)으로 2010년 상반기 실적 발표 무렵으로 추정했다.",
      },
      {
        date: '2010년 10월 말', kind: '전화(인터뷰 아님)', outlet: '베르나르 아르노 LVMH 회장의 전화',
        ctx: '토마가 오베르뉴 지방에서 자전거를 타던 중, 아르노가 전화로 "LVMH가 에르메스 지분 약 14~17%를 갖게 됐고 더 살 수 있다"고 알렸다. 두 시간 뒤 언론에 발표됐다(보도). LVMH는 주가에 연동된 파생상품(주식 스와프)으로 공시 없이 지분을 모았다.',
        why: '이후 모든 인터뷰의 출발점이라 적었다.',
        said: ['LVMH는 "인수할 뜻은 없다"고 했지만, 에르메스 쪽은 이를 공격으로 받아들였다.'],
        src: [{ label: 'The Fashion Law — 사건 연표', url: 'https://www.thefashionlaw.com/hermes-vs-lvmh-a-timeline-of-the-drama/' }],
      },
      {
        date: '2010년 11월 3일', kind: '신문 인터뷰(공동)', outlet: '프랑스 「르 피가로」 — 베르트랑 퓌에슈(가문 대표)와 함께',
        ctx: '열흘쯤 전 LVMH가 에르메스 지분 17%를 갖게 됐다고 발표했다. 아르노는 "우호적인" 투자라고 했고, 가문은 "금융 전쟁을 시작했다"고 받아들였다. 두 사람은 발표 다음 월요일 아르노를 직접 만났다.',
        why: '가문과 경영진이 한목소리로 입장을 밝히려고 나선 첫 인터뷰. 르 피가로 경제면 1면에 실렸다.',
        said: [
          '정말 우호적이라면 지분에서 물러나라고 아르노에게 공개적으로 요구했다. 가문이 이 점에서 "만장일치"라고 했다.',
          '아르노와의 만남은 "예의 바르고 솔직했다"(퓌에슈)면서도, 이 개입을 우호적으로 보지 않는다고 그에게 말했다고 했다(토마).',
          '파생상품으로 17%를 모은 방식에 "많은 의문"이 있으며, 금융감독원(AMF)의 판단을 믿는다고 했다.',
        ],
        q: [
          { en: 'Si vous voulez être amical, Monsieur Arnault, il faut vous retirer.', ko: '아르노 씨, 우호적이고 싶다면 물러나야 한다.' },
          { en: "Nous lui avons dit que nous ne considérions pas cette intervention comme amicale.", ko: '우리는 그에게 이 개입을 우호적으로 보지 않는다고 말했다.' },
        ],
        src: [{ label: 'FashionNetwork 프랑스판(AFP, 2010-11-03)', url: 'https://fr.fashionnetwork.com/news/Hermes-la-famille-demande-a-bernard-arnault-de-se-retirer,133312.html' }],
        note: 'AFP 기사 원문(프랑스어)에서 직접 확인했다.',
      },
      {
        date: '2011년 3월 4일(금)', kind: '기자·애널리스트 설명회', outlet: '2010년 연간 실적 발표(파리 본사)',
        ctx: '2010년 순이익 +46%(4.2억 유로), 영업이익률 27.8%로 상장 이후 최고였다. LVMH 지분은 20.2%로 늘었고, 시장에 도는 주식은 10% 아래로 줄었다. 한 달 전 아르노는 "회사에 도움이 되는 협력"을 하자고 제안했다.',
        why: '최고 실적을 발표하는 자리에서 LVMH에 대한 질문이 쏟아지자 답했다.',
        said: [
          '아름다운 여성을 유혹하려면 뒤에서 덮치는 것으로 시작하지 않는다는 거친 비유로 LVMH의 방식을 비난했다 — 애널리스트와 기자들 사이에서 탄식이 나왔다.',
          '지금 LVMH와는 아무 교류가 없고 앞으로도 그럴 계획이 없다고 했다. 협력의 이점에도 관심이 없다고 했다. 지분을 줄이는 것이 "평화적 의도"의 가장 좋은 증거라고 했다.',
          '개인적으로는 상장 폐지가 에르메스에 맞을 수 있다고 "소리 내어 생각해 본 것"일 뿐 발표는 아니라고 했다. 유통 주식이 제 가치를 반영하지 못하면 그때 보겠다는 것.',
          'LVMH가 몰래 더 사들이고 있을 것 같다며 "더 신고하지 않는다는 게 더 가졌다는 뜻"이라고 비꼬았다. 가문 안 불화설은 "헛소리"라고 했다.',
        ],
        q: [
          { en: "If you want to seduce a beautiful woman, you don't start by raping her from behind.", ko: '아름다운 여성을 유혹하고 싶다면, 뒤에서 덮치는 것으로 시작하지 않는다.' },
          { en: "Today, there is no interaction between LVMH and us. We don't plan to have any.", ko: '지금 LVMH와 우리 사이엔 아무 교류가 없다. 앞으로도 그럴 계획이 없다.' },
          { en: 'I will not hide from you that, personally, I think delisting would make sense for Hermès. … I am simply thinking out loud.', ko: '개인적으로는 상장 폐지가 에르메스에 맞다고 생각한다는 걸 숨기지 않겠다. … 그냥 소리 내어 생각해 본 것이다.' },
        ],
        src: [{ label: 'WWD — "에르메스 대표, 아르노를 공격하다"(2011-03-06)', url: 'https://wwd.com/business-news/financial/feature/herms-ceo-raises-prospect-of-delisting-3535880-921650/' }],
        note: 'WWD 원문(3월 6일 게재, "금요일"에 한 말)에서 직접 확인했다. 미국 매체 The Fashion Law(2017년)는 같은 말을 2010년 10월 아르노의 전화에 대한 반응이었다고 전했지만, 현장 보도는 WWD 쪽이다.',
      },
      {
        date: "2011년 10월 10일", kind: "매장 개장 발언", outlet: "인도 뭄바이 첫 거리 매장 — WWD",
        ctx: "에르메스가 인도에 처음 진출했다. 중국에서는 2010년 중국인 손으로 만드는 브랜드 \"샹샤\"를 따로 세웠다.",
        why: "인도 진출의 의미와 명품 시장에 대한 생각을 설명.",
        said: ["인도는 섬유·기성복·보석에 강한 나라라 에르메스에게 큰 도전이며, 배우러 왔으니 아주 겸손해야 한다고 했다. 중국은 시장이 처음부터 시작해 오히려 쉬웠다고 했다.", "샹샤 모델을 인도에도 할 수 있겠느냐는 질문에, 삶에서 다른 곳에서 한 일을 되풀이하면 안 된다고 했다.", "명품은 과시하는 명품과 품질의 명품으로 갈리며, 사람들이 실망스러운 물건에 이름만 붙은 가짜 명품을 버리고 있다고 했다."],
        q: [{ en: "In life one should never repeat what you have done somewhere else.", ko: "삶에서 다른 곳에서 한 일을 되풀이해서는 안 된다." }, { en: "They are putting aside the ostentatious, fake luxury which is a name on a label of a disappointing product.", ko: "사람들은 실망스러운 물건에 상표만 붙인 과시용 가짜 명품을 내려놓고 있다." }],
        src: [{ label: "WWD 원문(2011-10-10)", url: "https://wwd.com/fashion-news/designer-luxury/feature/herms-opens-mumbai-unit-5279624-790243/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2011년(보도)", kind: "통신사 인터뷰", outlet: "로이터",
        ctx: "2010년 실적이 사상 최고였다.",
        why: "가격 정책을 묻는 질문에 답했다.",
        said: ["에르메스 물건이 오래도록 손이 닿는 물건으로 남게 하고 싶다며, 2010년 평균 가격 인상은 2%에 그쳤다고 했다(보도)."],
        q: [{ en: "We want to make sure that a Hermes object remains accessible in the long term.", ko: "에르메스 물건이 길게 보아 닿을 수 있는 물건으로 남게 하고 싶다." }],
        src: [{ label: "로이터 기사(Investing.com 게재)", url: "https://investing.com/news/stock-market-news/update-2-hermes-says-year-started-well,-margins-hit-record-199572" }],
        note: "검색으로 확인한 보도다(원문 사이트가 이 환경에서 막혀 있어 직접 읽지 못함).",
      },
      {
        date: "2012년 3월 22일(WWD 3월 22일자)", kind: "실적 발표 설명회", outlet: "2011년 연간 실적 — 파리 본사, WWD",
        ctx: "2011년 영업이익률이 31.2%로 1993년 상장 뒤 가장 높았다. LVMH가 지분을 계속 늘리며 가문과 맞서던 때다. 매장들은 팔 물건이 모자란다고 호소했다.",
        why: "분석가·기자 모임에서 특별 배당과 이익률, 올해 전망을 설명했다.",
        said: ["주주들에게 \"성의를 보일 때가 됐다\"며 특별 배당을 냈다고 했다.", "31.2% 이익률을 두고 \"영업이익률이 아니라 예외적인 이익률\"이라고 농담하며, 올해는 2010~2011년 사이로 내려올 것이라고 했다.", "올해 첫 몇 달 동안 세계 어디서도 판매가 꺾인 곳은 없었다고 했다.", "기존 사업만으로도 자체 성장 여력이 크다며, 매장에 물건을 채워 주는 게 먼저이고 채우지도 못할 매장을 여는 건 \"나쁜 투자\"라고 했다."],
        q: [{ en: "We thought the time had come to make a gesture towards our shareholders.", ko: "주주들에게 성의를 보일 때가 됐다고 생각했다." }, { en: "It's not an operating margin, it's an exceptional margin.", ko: "이건 영업이익률이 아니라 예외적인 이익률이다." }, { en: "There is no point opening stores if you can't supply them. It's a bad investment.", ko: "물건을 채우지 못할 매장을 여는 건 의미가 없다. 나쁜 투자다." }],
        src: [{ label: "WWD 원문(2012-03-22)", url: "https://wwd.com/business-news/business-features/herms-net-profits-up-41-percent-in-2011-5817320/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2012년 5월 3일", kind: "신문 인터뷰", outlet: "WWD — 1분기 매출 발표",
        ctx: "1분기 매출 +22%. 인터넷의 가짜 에르메스 판매가 문제였다.",
        why: "실적과 위조품 대응을 설명.",
        said: ["에르메스는 여전히 강하며, 고객이 점점 잘 만든 물건을 찾는다고 했다.", "인터넷 플랫폼이 위조품을 팔아 \"우리 돈으로 살찌고 있다\"며, 위조품을 파는 사이트가 책임을 져야 한다고 했다. 인터넷에서 에르메스 이름으로 팔리는 물건의 80%가 가짜라고도 했다."],
        q: [{ en: "Eighty percent of objects sold on the Internet under the Hermès name are fakes. It's an absolute disgrace.", ko: "인터넷에서 에르메스 이름으로 팔리는 물건의 80%가 가짜다. 정말 수치다." }],
        src: [{ label: "WWD 원문(2012-05-03)", url: "https://wwd.com/business-news/business-features/feature/herms-sales-jump-22-in-q1-5889884-637358/" }, { label: "WWD(2012-06-17)", url: "https://wwd.com/accessories-news/handbags/feature/herms-hails-breakup-of-fake-bag-ring-5966863-616279/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2012년 5월 29일", kind: "주주총회 발언", outlet: "에르메스 주주총회 — WWD",
        ctx: "미국 법원이 위조품 사이트 34곳에 1억 달러 배상을 명령했다.",
        why: "\"배상금은 언제 받느냐\"는 주주 질문에 답했다.",
        said: ["한 단어로 \"영원히(Eternity)\"라고 답했다 — 위조품 업자에게서 돈을 받기는 사실상 불가능하다는 뜻."],
        q: [{ en: "Eternity.", ko: "영원히(못 받는다)." }],
        src: [{ label: "WWD 원문(2012-06-17)", url: "https://wwd.com/accessories-news/handbags/feature/herms-hails-breakup-of-fake-bag-ring-5966863-616279/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2012년 5월 29일(같은 주주총회)", kind: "주주총회 발언", outlet: "에르메스 주주총회(파리 팔레 데 콩그레) — WWD",
        ctx: "이날 토마가 악셀 뒤마(당시 41세)를 후계자로 지목하는 경영 승계 계획이 나왔다.",
        why: "후계자를 주주들에게 소개.",
        said: ["토마: 악셀이 회사를 이끌 재능을 모두 갖췄다고 확신한다며, 제품을 구상·개선하는 능력과 사업가 재능의 균형이 그의 특징이라고 했다. 에르메스 같은 회사에서는 뇌의 한쪽만 써서는 안 되고 양쪽을 다 써야 한다고 했다. 승계는 \"10년이 아니라 몇 달의 문제\"라고 했다.", "악셀 뒤마: LVMH에 대한 가문의 입장은 그대로라며 \"우리의 방침은 바뀌지 않는다\"고 했다."],
        q: [{ en: "In a house like ours, it is not enough to use just one side of the brain. It's better to use both sides.", ko: "우리 같은 회사에서는 뇌의 한쪽만 쓰는 걸로는 부족하다. 양쪽을 다 쓰는 게 낫다.(토마)" }, { en: "Our policy will remain unchanged.", ko: "우리의 방침은 바뀌지 않을 것이다.(악셀 뒤마)" }],
        src: [{ label: "WWD 원문(2012-05-29)", url: "https://wwd.com/business-news/human-resources/herms-sets-management-transition-5930360/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2012년 7월 19일", kind: "신문 인터뷰", outlet: "WWD — 2분기 매출 발표",
        ctx: "유로 위기 속에서도 2분기 매출 +21.9%.",
        why: "수요가 꺾이지 않았냐는 질문에 답했다.",
        said: ["소비자 수요가 줄어든 것을 보지 못했다고 했다. 가죽 제품 수요가 공방 생산량을 넘어서, 늘어난 매출은 생산 능력이 늘어난 만큼일 뿐이라고 했다."],
        q: [{ en: "We haven't noticed any erosion of consumer demand.", ko: "소비자 수요가 줄어든 것을 보지 못했다." }],
        src: [{ label: "WWD 원문(2012-07-19)", url: "https://wwd.com/business-news/financial/herms-sales-jump-219-in-q2-6094303/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2013년 3월 20일(WWD 3월 21일자)", kind: "실적 발표 설명회", outlet: "2012년 연간 실적 — WWD",
        ctx: "2012년 순이익이 24.6% 늘어 7억 4,000만 유로였다. LVMH는 에르메스 지분 22.6%를 갖고 있었다. 유럽 재정 위기가 끝나지 않았다.",
        why: "연간 실적 발표 자리에서 올해 전망을 물었다.",
        said: ["연초부터 판매 흐름은 \"계속 좋다\"고 했다.", "그래도 올해 사업에 영향을 줄 수 있는 예측 못 할 일이 너무 많다며 신중한 태도를 지켰다.", "LVMH가 지분을 줄이기를 여전히 바란다는 뜻을 내비쳤다(WWD 요약)."],
        q: [{ en: "I continue to be prudent. There are too many unpredictable factors that could impact the business this year.", ko: "나는 계속 신중하다. 올해 사업에 영향을 줄 수 있는 예측 못 할 요인이 너무 많다." }],
        src: [{ label: "WWD 원문(2013-03-21)", url: "https://wwd.com/fashion-news/designer-luxury/herms-fy-net-leaps-246-6859202/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: '2013년 6월 3일', kind: '통신사 인터뷰(공동)', outlet: '프랑스 AFP — 악셀 뒤마와 함께',
        ctx: '다음 날(6월 4일) 주주총회에서 악셀 뒤마가 공동 경영자가 됐다. 가문 지분 72%, LVMH 22.6%. 2주 뒤 에르메스는 LVMH의 지분 스와프를 무효로 해 달라는 소송을 추가로 냈다.',
        why: '물러나는 경영자와 들어오는 경영자가 함께 임기를 돌아보고 앞날을 이야기한 인터뷰.',
        said: [
          '토마: 2004년 공동 경영자, 2006년 단독 경영자가 된 뒤를 돌아보며, 창업 가문과 특히 전임자 장루이 뒤마가 정한 비전을 지키고 "장인·창의·스타일"이라는 세 기둥에 힘을 실었다고 했다. 에르메스는 아마 세계에서 가장 아름다운 회사 중 하나이며 완전히 독특한 모델이라고 했다.',
          '토마: LVMH가 에르메스 지분에 "부정한 방법으로" 들어왔다고 했다(기사 제목).',
          '악셀 뒤마: 잘 될 때는 "궁정 혁명"이 필요 없다며, 기본을 이어 가겠다고 했다. 네 가지 — 기술과 원재료의 품질 유지, 기성복·신발·보석·리빙 등 모든 사업 키우기, 성숙·신흥 시장 확장, 그리고 온라인(당시 매출의 1%)을 어떻게 다룰지 고민.',
        ],
        q: [
          { en: "LVMH est entré dans le capital de Hermès de manière frauduleuse.", ko: 'LVMH는 부정한 방법으로 에르메스 지분에 들어왔다.(토마)' },
          { en: "On n'a pas besoin de révolution de palais quand ça va bien.", ko: '잘 되고 있을 때는 궁정 혁명이 필요 없다.(악셀 뒤마)' },
        ],
        src: [{ label: 'FashionNetwork 프랑스판(AFP, 2013-06-03)', url: 'https://fr.fashionnetwork.com/news/Patrick-thomas-lvmh-est-entre-dans-le-capital-de-hermes-de-maniere-frauduleuse-,333577.html' }, { label: 'The Fashion Law — 소송 연표', url: 'https://www.thefashionlaw.com/hermes-vs-lvmh-a-timeline-of-the-drama/' }],
        note: 'AFP 원문(프랑스어) 앞부분을 직접 확인했다. 기사 뒷부분은 유료라 읽지 못했다.',
      },
      {
        date: "2013년 6월 4일", kind: "주주총회 발언", outlet: "에르메스 주주총회 — WWD",
        ctx: "악셀 뒤마가 이날 공동 경영자가 됐다. 사흘 전 금융감독원 청문회에서 LVMH 부회장은 지분 일부를 팔 수도 있다고 했다. 아르노는 \"지분이 예기치 않게 생겼다\"고 말해 왔다.",
        why: "\"아르노 해명을 어떻게 보느냐\"는 주주 질문에 답했다.",
        said: ["토마: LVMH가 처음 17.1%를 \"부정한 방법으로\" 모았다고 했다. 그 지분을 어떻게 모았는지 모를 만큼 LVMH가 엉망인 조직이거나, 아니면 아르노가 사실을 말하지 않은 것이라고 했다. LVMH가 지분 일부를 팔겠다는 말을 지키길 바란다고 했다.", "악셀 뒤마: LVMH의 투자는 \"원하지도, 바람직하지도 않다\"는 토마의 생각에 동의한다고 했다. 중국 소비 둔화에 맞춰 매장 확장을 늦추며 \"양보다 질\"이라고 했다."],
        q: [{ en: "either LVMH is disorganized … or [Arnault] did not tell the truth", ko: "LVMH가 엉망인 조직이거나 … 아니면 (아르노가) 진실을 말하지 않았다." }, { en: "Quality, not quantity.", ko: "양보다 질.(악셀 뒤마)" }],
        src: [{ label: "WWD 원문(2013-06-04, \"에르메스, 주주총회에서 LVMH 공격\")", url: "https://wwd.com/fashion-news/designer-luxury/feature/herms-lashes-out-at-lvmh-at-meeting-6966987-319728/" }],
        note: "WWD 원문에서 직접 확인했다. 이전 판에서 이 발언을 2011년 주주총회로 적었던 것을 바로잡았다.",
      },
      {
        date: "2013년 7월 17일(WWD 7월 18일자)", kind: "신문 인터뷰", outlet: "WWD — 2분기 매출(공동 경영자 첫 실적)",
        ctx: "공동 경영자가 된 지 한 달여. 프랑스 금융감독원이 LVMH의 지분 매입을 문제 삼는 의견을 냈다.",
        why: "첫 실적 발표 인터뷰.",
        said: ["모든 지역·모든 사업에서 강한 흐름이 이어진다고 했다. 보석 부문 출신답게 보석이 특히 잘 된다고 했다.", "손님이 원하는 물건을 못 찾아 실망하게 두는 게 정말 싫어 최대한 많이 만들려 한다고 했다. 프랑스에 400명 넘는 공방 두 곳을 여는 건 자신감의 표시지만, 최고 장인들이 가르쳐야 하는 일이기도 하다고 했다.", "LVMH 건은 \"금융감독원 발표가 스스로 말해 준다\"고 했다."],
        q: [{ en: "We are trying to produce as much as possible, because we really don't enjoy being unable to meet a request from a customer who may be disappointed not to find a product in our stores.", ko: "최대한 많이 만들려 한다. 매장에서 물건을 못 찾아 실망할 손님의 요청에 응하지 못하는 게 정말 싫기 때문이다." }, { en: "The AMF's statement spoke for itself.", ko: "금융감독원 발표가 스스로 말해 준다." }],
        src: [{ label: "WWD 원문(2013-07-18)", url: "https://wwd.com/business-news/financial/herms-sales-rise-118-in-q2-7058415/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: '2013년 10월 21일', kind: '강연', outlet: '프랑스 학술원(도덕정치과학 아카데미)',
        ctx: '은퇴를 몇 달 앞두고, 10년 동안 이끈 회사를 학계 앞에서 소개했다.',
        why: '"인간을 중심에 둔 회사"라는 에르메스 경영 철학을 설명하는 강연(인터뷰가 아니라 연설).',
        said: ['강연 제목은 "에르메스, 인간 중심의 회사". 장인과 시간을 중시하는 경영을 설명했다.'],
        src: [{ label: '아카데미 강연 기록', url: 'https://academiesciencesmoralesetpolitiques.fr/2013/10/21/hermes-entreprise-humaniste/' }],
      },
      {
        date: "2013년 11월 7일", kind: "신문 인터뷰", outlet: "WWD — 3분기 매출 발표",
        ctx: "악셀 뒤마와 공동 경영자이던 마지막 몇 달. 프랑스 부자 증세로 프랑스 고객이 지갑을 닫았다.",
        why: "3분기 실적 설명.",
        said: ["에르메스는 남성과 여성 매출이 고르게 균형 잡힌 드문 회사라고 했다.", "중국은 여전히 \"아주 잘\" 되고 있고, 관광객이 유럽 매출을 받친다고 했다. 프랑스 고객은 세금 때문에 \"넌더리가 났다\"고 했다."],
        q: [{ en: "It's one of the singularities about Hermès: We're one of the only companies equally balanced between men's and women's.", ko: "에르메스의 독특한 점 하나: 남성과 여성 매출이 고르게 균형 잡힌 거의 유일한 회사다." }],
        src: [{ label: "WWD 원문(2013-11-07)", url: "https://wwd.com/fashion-news/designer-luxury/herms-sees-strong-growth-in-us-china-7267380/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: '2013년 11월 22일', kind: '신문 인터뷰', outlet: '캐나다 「글로브 앤 메일」(토론토 점심 인터뷰)',
        ctx: '임기 마지막 몇 달. 이듬해 악셀 뒤마(43세)에게 자리를 넘길 예정이었다. LVMH와의 소송은 아직 진행 중이었다.',
        why: '가문 회사를 가문 밖 사람이 어떻게 이끌었나를 묻는 인터뷰.',
        said: [
          '디자인은 전문가에게 맡긴다며, 자기가 스카프를 디자인하면 회사가 망할 것이라고 웃으며 말했다.',
          '보석 박힌 여섯 자리 가격 가방은 "미쳤다"고 하면서, 자신은 사치하는 사람이 아니라 품질을 좋아하는 사람이라고 했다.',
          '갈등을 만드는 사람은 아니지만 필요하면 싸울 수 있고, LVMH를 상대로 그걸 보여 줬다고 했다.',
          '가문이 이익을 두 배로 늘리라고 하면 할 수 있다고 했다. 커다란 H 로고 가방을 1,500달러에 팔면 매출은 세 배가 되겠지만 5년 뒤엔 에르메스가 아니라 이름만 같은 다른 회사가 된다는 것. 그래서 중국에서 만들지도 않는다고 했다.',
        ],
        q: [
          { en: 'If you ask me to design the Hermès scarves, Hermès will go bankrupt.', ko: '나더러 에르메스 스카프를 디자인하라고 하면 에르메스는 파산할 것이다.' },
          { en: "I'm not a man of conflict. I'm ready to have a conflict if necessary – I showed it against LVMH, but I'm not creating conflict.", ko: '나는 갈등을 만드는 사람이 아니다. 필요하면 싸울 준비는 돼 있다 — LVMH를 상대로 보여 줬듯이. 하지만 갈등을 일으키지는 않는다.' },
          { en: "If the family tells me, 'We want to double the profit,' I can do it, I don't need LVMH. … in five years you don't have Hermès, you have another company.", ko: '가문이 이익을 두 배로 늘리자고 하면 할 수 있다. LVMH는 필요 없다. … (그렇게 하면) 5년 뒤엔 에르메스가 아니라 다른 회사가 된다.' },
        ],
        src: [{ label: '글로브 앤 메일 원문', url: 'https://www.theglobeandmail.com/report-on-business/careers/careers-leadership/hermes-patrick-thomas-a-high-fashion-balancing-act/article15574314/' }],
        note: '원문에서 직접 확인했다.',
      },
      {
        date: "2023년 5월 19일(퇴임 뒤)", kind: "팟캐스트 대담", outlet: "MycoWorks LIFE 「Talk 13: Luxury as Excellence」",
        ctx: "퇴임 9년 뒤. 2021년부터 균사체(버섯) 가죽을 만드는 미국 마이코웍스의 이사로 있다. 에르메스는 이 회사 소재로 「빅토리아」 가방을 냈다.",
        why: "마이코웍스 브랜드 담당자가 진행하는 대담에서 에르메스 시절과 럭셔리·지속 가능성에 대한 생각을 물었다.",
        said: ["처음부터 경영자로 온 게 아니었고, 전임자 장루이 뒤마 곁에서 8년을 일한 뒤 뒤를 이었다고 했다. 관리 방식과 절차는 바꿨지만 그의 비전은 한 번도 바꾸지 않았다고 했다.", "에르메스에서 20년 동안 비용을 줄이는 회의에는 한 번도 들어간 적이 없고, 제품에 가치를 더하는 회의에만 들어갔다고 했다.", "\"나는 럭셔리를 싫어한다\"고 했다. 라틴어 룩수스(luxus)는 화려함과 방탕을 뜻하니, 그 말을 \"탁월함\"과 \"품질 추구\"로 바꿔야 한다고 했다. \"나는 그럴 자격이 있으니까\"식의 주관적 럭셔리는 나쁜 동기이고, 일상의 몇몇 순간에 탁월함을 찾는 객관적 럭셔리가 의미 있다고 했다. 석 달마다 버리는 \"잇백\"은 지속 가능하지 않다고 했다.", "경영자가 된 해(2004년), 배우이자 승마인인 친구가 \"에르메스 품질이 떨어졌다\"며 안장을 들고 왔다. 장부를 찾아보니 그 안장은 그녀의 할머니가 1937년에 산 것이었고, 67년 동안 한 번도 수선하지 않았다. 공방은 수선해 돌려주며 사과 편지를 보냈고, 사장에게 \"친구분은 안장이 닳기 전에 말 타기를 그만두실 것\"이라는 쪽지를 붙였다고 했다.", "에르메스는 완벽에 가까운 걸 원해서 아주 까다로운 손님이지만, 일단 통과하면 아주 충실한 손님이라고 했다. 지속 가능성은 상식으로 돌아가 과소비를 멈추는 것이라고 했다."],
        q: [{ en: "In 20 years with Hermès I never attended a meeting to cut costs. I attended meetings to add value to the product.", ko: "에르메스에서 20년 동안 비용 줄이는 회의엔 한 번도 들어가지 않았다. 제품에 가치를 더하는 회의에만 들어갔다." }, { en: "I hate luxury … we should replace luxury by excellence, by quality.", ko: "나는 럭셔리를 싫어한다. 럭셔리라는 말을 탁월함과 품질로 바꿔야 한다." }, { en: "Your lady friend will stop riding horses before the saddle gets worn out.", ko: "친구분은 안장이 닳기 전에 말 타기를 그만두실 겁니다(공방의 쪽지)." }],
        src: [{ label: "유튜브 — MycoWorks", url: "https://www.youtube.com/watch?v=5TR21VeTWp4" }, { label: "팟캐스트 원본", url: "https://mycoworks.buzzsprout.com/1950169/12882480-talk-13-luxury-as-excellence-with-patrick-thomas" }],
        note: "유튜브 영상 자막(자동 생성)을 직접 읽고 옮겼다. 자동 자막이라 인용문은 뜻을 바꾸지 않는 선에서 맞춤법만 다듬었다. 공개일은 팟캐스트 목록에서 확인했다.",
      },
    ],
    letters: [
      { year: '2010년', pub: '2011년 봄', title: '"들려줄 이야기들(Tales to be told)"', by: '파트리크 토마·베르트랑 퓌에슈(감독이사회 의장)', ctx: '그해 10월 LVMH의 몰래 지분 매입이 드러났다. 보고서가 나오기 직전(2011년 3월 11일) 일본 대지진이 일어났다.', gist: ['2009년이 신중한 해였다면 2010년은 각 사업과 매장에 마음껏 표현할 자유를 준 해였다고 했다. 홈 컬렉션, 업사이클링 공방 "프티 아쉬", 중국 회사 샹샤를 새로 시작했다.', '"에르메스 역사상 가장 좋은 해"였다며, 좋은 실적이 **독립을 지키는 가장 좋은 보증**이라고 했다. LVMH를 이름으로 부르지 않고 "자본 구조의 움직임"에 맞서 가문이 회사를 계속 이끌 뜻을 다시 밝혔다고 적었다.', '별도 글로 일본 대지진 피해자를 위로하고 일본 시장에 대한 장기 약속을 재확인했다.'], q: { en: 'the finest year in Hermès\' history so far … the best possible guarantee of our independence', ko: '에르메스 역사상 가장 좋은 해 … 우리 독립의 가장 확실한 보증' }, url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2020-06/hermes_2010_rapportannuel_en.pdf' },
      { year: '2011년', pub: '2012년 봄', title: '"현대의 장인"', by: '파트리크 토마·베르트랑 퓌에슈', ctx: 'LVMH 지분이 20%를 넘었다. 12월 가문이 지분 50% 이상을 묶은 지주회사(H51)를 세웠다.', gist: ['장애물을 가볍게 넘는 말처럼 한 해를 지났다며, 역대 가장 생산적인 해 중 하나였다고 했다.', '가문이 회사 지분 50% 넘게를 가진 지주회사를 세워 독립을 지키려는 오랜 결심을 눈에 보이게 보여 줬다고 적었다. 2012년 주제는 "시간의 선물".'], q: { en: 'The Hermès family established a holding company that possesses over 50% … tangibly demonstrating its long-standing determination to preserve the Group\'s independence.', ko: '에르메스 가문은 지분 50% 이상을 가진 지주회사를 세워 회사의 독립을 지키려는 오랜 결심을 분명히 보여 줬다.' }, url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2020-06/hermes_2011_rapportannuel_en.pdf' },
      { year: '2012년', pub: '2013년 봄', title: '"필요한 시간을 들였다"', by: '파트리크 토마(마지막 편지)·에밀 에르메스 SARL', ctx: '중국·중동 같은 새 시장과 미국·유럽 모두 좋았다. 유로 위기가 이어졌다.', gist: ['새 매장을 여는 속도를 일부러 늦추고 기존 매장을 넓히는 데 집중했다고 했다.', '빠르게 변하는 시장에서도 뿌리를 지키며 깊이 변해 왔다고 했다.', '2013년은 경제·환율 여건이 어렵고 고객 기대가 더 높아지는 "스포츠 같은" 해가 될 것이라며 자신 있게 맞서겠다고 했다.'], q: { en: 'In 2012, Hermès continued to grow. Taking all the time it needed.', ko: '2012년 에르메스는 계속 성장했다. 필요한 시간을 모두 들이면서.' }, url: 'https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2020-06/hermes_2012_rapportannuel_en.pdf' },
    ],
    lettersNote: '2006~2009년 연차보고서는 에르메스 공식 투자자 사이트에서 찾지 못했다.',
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
        date: '2014년', kind: '신문 인터뷰', outlet: '영국 「파이낸셜타임스」',
        ctx: 'LVMH와의 법정 다툼이 이어지던 해. 그해 9월 법원 중재로 LVMH가 지분을 자기 주주들에게 나눠 주기로 하며 사건이 끝났다.',
        why: 'LVMH 사건의 의미를 묻는 인터뷰.',
        said: ['LVMH와의 싸움을 "우리 세대의 전투"라고 불렀다.'],
        q: [{ en: 'the battle of our generation', ko: '우리 세대의 전투' }],
        src: [{ label: '위키백과 — 악셀 뒤마(FT 인용)', url: 'https://en.wikipedia.org/wiki/Axel_Dumas' }],
        note: '정확한 게재일은 확인하지 못했다.',
      },
      {
        date: "2014년 2월경(추정)", kind: "영상 인터뷰", outlet: "유튜브 「Interview : Axel Dumas, CEO Hermès」",
        ctx: "2014년 1월 말 파트리크 토마가 물러나고 악셀 뒤마가 혼자 경영을 맡았다. 2013년 사상 최대 실적을 냈지만, LVMH가 지분 약 23%를 쥔 채 맞서고 있었다.",
        why: "가족이 직접 경영을 되찾은 뜻과 앞으로의 전략을 설명했다.",
        said: ["경영자가 바뀌어도 전략과 좋은 실적은 이어진다고 했다. 토마는 가문을 강하게 지켜 준 사람이라 크게 달라지는 건 없지만, 가족과 직원들은 가문이 회사에 헌신하는 모습을 반가워한다고 했다.", "가족 이사회는 일반 이사회보다 훨씬 솔직하고 때로 목소리가 큰 토론을 한다고 했다. 에르메스는 \"한 가족이 아니라 여러 가족(families)\"의 이야기이고, 입사하면 모두 그 가족이 된다고 했다.", "업계에선 \"더 커질 수는 있어도 더 살찌고 싶지는 않다\"고 말한다며, 윤리·제품의 진정성·품질을 지키며 조화롭게 커야 한다고 했다. 에르메스는 판매 목표에서 출발한 적이 없다고 했다.", "가문이 지키려는 것 세 가지를 꼽았다. 첫째, 회사의 독립(합자회사 구조라 지분과 상관없이 가족 이사회가 전략과 경영자를 정한다). 둘째, LVMH가 시장에서 거래되던 주식을 다 가져갔으니 유통 주식을 다시 만드는 것. 셋째, 다른 회사처럼 \"주주 명부에 경쟁사가 있는 걸 좋아하지 않는다\"는 것."],
        q: [{ en: "We can be bigger, but we don't want to be fatter.", ko: "더 커질 수는 있지만, 더 살찌고 싶지는 않다." }, { en: "We never start at Hermès with a sales target.", ko: "에르메스는 판매 목표에서 출발한 적이 없다." }, { en: "As many other companies in the world, we don't like to have a competitor in our shareholding.", ko: "세상의 많은 회사가 그렇듯, 우리도 주주 가운데 경쟁사가 있는 건 싫다." }],
        src: [{ label: "유튜브 영상", url: "https://www.youtube.com/watch?v=wU50ujPJr88" }],
        note: "유튜브 영상 자막(자동 생성)을 직접 읽고 옮겼다. 자동 자막이라 인용문은 뜻을 바꾸지 않는 선에서 맞춤법만 다듬었다. 날짜는 영상 속 내용(토마 퇴임 직후)으로 추정했다.",
      },
      {
        date: "2014년 3월 20일(WWD 3월 21일자)", kind: "실적 발표 설명회", outlet: "2013년 연간 실적 — 본점",
        ctx: "단독 경영자 한 달째 첫 연간 실적. 현금이 10억 유로를 넘었다. 중국은 반부패 운동 중이었다.",
        why: "현금 사용·중국·성장 계획에 대한 애널리스트 질문.",
        said: ["\"현금이 10억 있지만 우리는 아직 애플이 아니다\"라고 해 웃음을 샀다.", "중국 소비자는 로고가 아니라 장인 정신에서 나오는 품질로 옮겨 가고 있으며, 단속은 \"명품이 아니라 부패와의 싸움\"이라고 했다. 현지 고객 비중을 늘리는 게 목표라고 했다. 기성복·시계·보석을 키우겠다고 했다(기사 제목)."],
        q: [{ en: "We may have a billion in cash, but we're not Apple yet.", ko: "현금이 10억 유로 있을지 몰라도, 우리는 아직 애플이 아니다." }],
        src: [{ label: "WWD 원문(2014-03-21)", url: "https://wwd.com/fashion-news/designer-luxury/herms-to-push-rtw-watches-jewelry-7606406/" }],
        note: "WWD 원문에서 직접 확인했다.",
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
        date: "2014년 5월(뉴욕 행사, WWD 5월 22일자)", kind: "신문 인터뷰", outlet: "WWD — 뉴욕 여성복 행사 즈음",
        ctx: "단독 경영자 석 달째. LVMH가 아직 22%를 갖고 있었다. 중국은 반부패 운동으로 명품 소비가 흔들렸다.",
        why: "미국 시장, 중국, LVMH, 자신의 경력에 대해 길게 답한 인터뷰.",
        said: ["가문 지분을 지주회사(H51)에 묶은 것은 \"우리는 팔지 않는다\"는 강한 선언이라고 했다.", "숫자가 아니라 장인 정신과 품질을 지키는 게 원칙이며 \"우리의 진짜 북쪽은 품질\"이라고 했다. 버킨이 귀한 것은 일부러가 아니라 장인을 키우는 데 3년이 걸리기 때문이라고 했다.", "중국 반부패 운동은 \"명품과의 전쟁이 아니\"며, 중국인들이 로고 상품에서 품질과 장인 정신으로 옮겨 가 에르메스에 유리하다고 했다.", "솔직히 처음에는 에르메스에서 일하고 싶지 않았고, 중국에서 일하는 게 목표였다고 했다. 행사는 수익을 보고 하는 게 아니라 \"우리가 누구인지\" 보여 주는 선언이라고 했다."],
        q: [{ en: "Our true north is quality.", ko: "우리의 진짜 북쪽(나침반)은 품질이다." }, { en: "Quite frankly, when I started my career, I didn't want to work for Hermès.", ko: "솔직히, 처음 일을 시작할 때 나는 에르메스에서 일하고 싶지 않았다." }, { en: "The industry is quite challenging. Everything is fickle. The clientele is fickle, the desire is fickle.", ko: "이 업계는 꽤 어렵다. 모든 게 변덕스럽다. 고객도, 욕망도." }],
        src: [{ label: "WWD 원문(2014-05-22)", url: "https://wwd.com/fashion-news/designer-luxury/herms-fetes-the-feminine-side-7689745/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2014년 6월(주주총회, 보도)", kind: "주주총회 뒤 발언", outlet: "로이터",
        ctx: "LVMH가 최대 외부 주주로 남아 있었다.",
        why: "주주총회 뒤 LVMH 지분에 대한 질문.",
        said: ["LVMH가 지분을 팔지는 \"알지 못한다\"고 했고, 최대 외부 주주가 경쟁사라는 데 대한 불만을 드러냈다(보도)."],
        src: [{ label: "로이터 기사 재게재(블로그)", url: "https://www.goodreads.com/author_blog_posts/6397865-hermes-doesn-t-want-rival-lvmh-as-main-outside-shareholder" }],
        note: "검색으로 확인한 보도다(원문 사이트가 이 환경에서 막혀 있어 직접 읽지 못함).",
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
        date: "2014년 9월 12일(WWD 9월 12일자)", kind: "매장 개장 발언", outlet: "상하이 메종 개장 — WWD",
        ctx: "중국 정부의 반부패·선물 단속으로 중국 명품 시장이 식던 때다. 상하이 화이하이루의 1920년대 보호 건물을 6년 동안 고쳐 세계 다섯 번째 \"메종\"(대형 단독 건물 매장)을 열었다.",
        why: "개장 행사에서 중국 시장 둔화에 대한 질문을 받았다.",
        said: ["선물용 수요에 덜 기대기 때문에 중국에서 여전히 잘 되고 있다고 했다. 자기가 쓰려고 사는 사람이 늘고 있다고 봤다.", "중국 소비자가 명품이 무엇인지 알고 세련돼지고 있다고 했다.", "2008년 금융위기 한가운데 연 뉴욕 매디슨 애비뉴 메종도 결국 잘 됐다는 예를 들었다."],
        q: [{ en: "We are very, very confident about the Chinese market … we are seeing many people now buying for themselves, there is also a refinement, a knowledge of what is luxury.", ko: "우리는 중국 시장을 아주, 아주 믿는다. 이제 자기를 위해 사는 사람이 많이 보이고, 세련됨과 명품에 대한 안목도 생겼다." }],
        src: [{ label: "WWD 원문(2014-09-12)", url: "https://wwd.com/fashion-news/fashion-scoops/feature/herms-maison-opens-in-shanghai-7904507-1052711/" }],
        note: "WWD 원문에서 직접 확인했다.",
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
        date: "2015년 6월 2일", kind: "주주총회 발언", outlet: "에르메스 주주총회 — WWD",
        ctx: "유로화가 크게 약해져 같은 물건이 나라마다 값이 크게 달라졌다. 일본은 소비세를 올리고 있었다.",
        why: "가격 인상 계획에 대한 질문.",
        said: ["유로 약세에 맞춰 조정은 하겠지만 가격 정책 범위 안에서 할 것이며, 2015년 가격 인상은 약 4%(특히 스위스)라고 했다.", "브라질은 수입 관세 때문에 장사가 어렵지만 브랜드를 알리려 매장을 더 열 것이라며, 브라질 사람들이 꼭 브라질에서 살지는 모르겠다고 했다."],
        q: [{ en: "As long as these import duties exist, it will be difficult to have a more sustained business … I am not sure they will necessarily purchase in Brazil.", ko: "이 수입 관세가 있는 한 더 꾸준한 장사는 어렵다… 그들이 꼭 브라질에서 살지는 모르겠다." }],
        src: [{ label: "WWD 원문(2015-06-02)", url: "https://wwd.com/fashion-news/designer-luxury/hermes-ceo-axel-dumas-price-hedging-10138841/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2015년 8월 27일(WWD 8월 28일자)", kind: "기자·애널리스트 설명회", outlet: "2015년 상반기 실적 — 본점",
        ctx: "중국 반부패 운동, 홍콩 시위, 그해 여름 중국 증시 폭락이 이어졌다. 동물 보호 단체(PETA)가 악어 농장 영상을 공개했다.",
        why: "아시아 불안과 악어가죽 논란에 대한 질문.",
        said: ["2년 반 동안 아시아에서 작은 충격이 잇따랐지만, 명품을 보는 눈이 에르메스와 맞는 쪽으로 바뀌고 있다고 했다.", "경쟁력을 지키는 최선은 지역이든 상품이든 한 바구니에 달걀을 담지 않는 것이라고 했다. 해마다 장인을 250명까지 새로 키우겠다고 했다.", "PETA 영상에 \"슬프고 충격\"이라며, 에르메스와 부당하게 연결됐다고 했다."],
        q: [{ en: "That's a lot to handle for a single industry. But we have also seen an evolution towards a notion of luxury which corresponds with ours.", ko: "한 업계가 감당하기엔 많은 일이었다. 하지만 명품에 대한 생각이 우리 생각과 맞는 쪽으로 바뀌는 것도 봤다." }],
        src: [{ label: "WWD 원문(2015-08-28)", url: "https://wwd.com/business-news/financial/feature/hermes-h1-10207952/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2015년 11월(보도)", kind: "단독 인터뷰", outlet: "「비즈니스 오브 패션(BoF)」",
        ctx: "명품 업계 성장이 둔화되던 때.",
        why: "둔화된 시장에서 어떻게 성장할지 묻는 단독 인터뷰.",
        said: ["어려운 명품 시장에서 회사를 키울 전략을 이야기했다. 핸드백 생산의 병목은 장인 교육이라며, 장인을 가르치려면 다른 장인을 생산 라인에서 빼야 한다고 했다(보도)."],
        src: [{ label: "BoF 원문", url: "https://www.businessoffashion.com/articles/intelligence/how-will-hermes-find-growth-in-a-slowing-luxury-market" }],
        note: "검색으로 확인한 보도다(원문 사이트가 이 환경에서 막혀 있어 직접 읽지 못함).",
      },
      {
        date: "2016년 3월 23일(보도)", kind: "실적 발표 발언", outlet: "블룸버그 — 2015년 연간 실적",
        ctx: "2015년 11월 파리 테러 뒤 유럽 관광객이 줄었다.",
        why: "2016년 전망.",
        said: ["테러로 관광객 소비가 줄어 성장이 둔한 어려운 한 해가 될 것이라고 했다(보도)."],
        src: [{ label: "블룸버그 기사", url: "https://www.bloomberg.com/news/articles/2016-03-23/hermes-ceo-forecasts-difficult-year-as-terrorism-clouds-outlook" }],
        note: "검색으로 확인한 보도다(원문 사이트가 이 환경에서 막혀 있어 직접 읽지 못함).",
      },
      {
        date: "2016년 5월 31일", kind: "주주총회 발언", outlet: "에르메스 주주총회 — WWD",
        ctx: "동물 보호 단체 PETA 대변인이 주주총회에서 이국적 가죽(악어·타조 등) 사용을 따졌다.",
        why: "주주총회장에서 PETA의 질문에 답했다.",
        said: ["농장 환경은 국제 규정을 철저히 지키며, 에르메스는 늘 윤리와 동물 대우에 앞장서려 했다고 답했다."],
        q: [{ en: "Farming conditions strictly comply with international regulations because we want to apply the best practices in this field.", ko: "농장 환경은 국제 규정을 철저히 지킨다. 이 분야에서 가장 좋은 방식을 따르고 싶기 때문이다." }],
        src: [{ label: "WWD 원문(2016-05-31)", url: "https://wwd.com/fashion-news/designer-luxury/feature/peta-confronts-hermes-ceo-exotic-skins-10439851/" }],
        note: "WWD 원문에서 직접 확인했다.",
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
        date: "2017년 6월 6일", kind: "주주총회 발언", outlet: "에르메스 주주총회 — WWD",
        ctx: "프랑스 실업률이 높던 때. 악어가죽 논란이 이어졌다.",
        why: "일자리·온라인·동물 복지 질문에 답했다.",
        said: ["2016년 가죽 제품 성장이 \"놀라웠다\"며 공방 세 곳을 새로 열었고, 성장을 위해 계속 일자리를 만들겠다고 했다.", "2002년 가장 먼저 온라인 매장을 열었고 이제 매장과 이어지는 새 고객 플랫폼을 만든다고 했다.", "에르메스는 규칙을 지키는 회사이며, 악어 농장 덕에 이 종이 멸종을 면했다고 답해 박수를 받았다."],
        q: [{ en: "We were the first to launch our online store in 2002.", ko: "우리는 2002년 가장 먼저 온라인 매장을 열었다." }, { en: "Thanks to crocodile farms, this species has been saved from extinction and biodiversity preserved.", ko: "악어 농장 덕분에 이 종은 멸종을 면했고 생물 다양성이 지켜졌다." }],
        src: [{ label: "WWD 원문(2017-06-06)", url: "https://wwd.com/business-news/financial/feature/hermes-continues-to-ramp-up-french-manufacturing-10902861/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2017년 9월 13일(WWD 9월 14일자)", kind: "실적 발표 기자회견", outlet: "2017년 상반기 실적",
        ctx: "새 온라인 매장을 준비하던 때. 젊은 층에 인기 있는 향수 \"트윌리\"가 나왔다.",
        why: "온라인·중국·젊은 고객에 대한 질문.",
        said: ["온라인을 \"전부 다시 만들고 있다\"며 매장과 디지털을 가장 매끄럽게 잇는 경험을 주겠다고 했다. 온라인 성장은 그룹 평균보다 빠르다고 했다.", "중국 소비에 \"진짜 역동성\"이 있으며 고객이 더 젊어지고 있다고 했다.", "트윌리가 젊은 고객을 겨냥해 디자이너를 몰아붙인 결과냐는 질문에 \"우리는 마케팅 팀이 없다\"고 했다."],
        q: [{ en: "We do not have a marketing team.", ko: "우리는 마케팅 팀이 없다." }, { en: "There is real dynamism in consumption in China.", ko: "중국 소비에는 진짜 역동성이 있다." }],
        src: [{ label: "WWD 원문(2017-09-14)", url: "https://wwd.com/business-news/financial/hermes-international-net-profit-rises-h1-10986901/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2018년 3월 20일(WWD 3월 21일자)", kind: "실적 발표 발언", outlet: "2017년 연간 실적 발표",
        ctx: "새 온라인 매장을 미국·캐나다부터 열었다. 애플 워치 협업에도 시계 부문은 부진했다.",
        why: "온라인 전략과 중국 젊은 부자에 대한 설명.",
        said: ["이미 온·오프라인을 넘나드는 회사이며, 3~5년 뒤엔 구매의 80%가 사이트 방문을 거칠 것이라고 했다. 가장 좋은 고객은 온라인과 매장 모두에서 산다고 했다.", "업계가 양극화돼 \"같은 수단을 가져도 격차가 벌어졌다\"고 했다. 시계는 \"더 잘할 수 있다\"며 아직 진행 중이라고 인정했다.", "중국은 젊은 시장이며 부유한 중국 젊은이들이 비싼 물건을 산다며, 서양식 시각을 강요하지 말아야 한다고 했다."],
        q: [{ en: "We may have the same means as before, but the gap has widened.", ko: "같은 수단을 가져도 격차는 벌어졌다." }, { en: "We do not set [sales] objectives internally as I believe it creates rigidity.", ko: "(온라인) 매출 목표는 세우지 않는다. 경직성을 만든다고 믿기 때문이다." }],
        src: [{ label: "WWD 원문(2018-03-21)", url: "https://wwd.com/business-news/financial/hermes-net-profits-rise-1202632719/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: '2018년 3월 25일', kind: '단독 인터뷰', outlet: '아랍에미리트 「더 내셔널」(파리 본사 집무실)',
        ctx: '명품 업계가 몇몇 대기업 그룹으로 거의 다 묶인 상황. 에르메스는 가문 지분을 지주회사(H51)에 20년 동안 묶어 인수 가능성을 없앴다.',
        why: '두바이 행사 즈음 중동 독자에게 회사를 소개한 인터뷰.',
        said: ['성공도 있고 실패도 있다며, 실패가 하나도 없으면 충분히 밀어붙이지 않은 건 아닌지 생각한다고 했다 — 용감하되 안주하지 말자는 것.', '에르메스가 독립을 지키는 것은 가문을 위해서가 아니라 에르메스의 가치를 지키고 결정을 스스로 내리기 위해서라고 했다.'],
        q: [
          { en: "We have success and sometimes we have failure. And sometimes if I see no failure, I wonder if we didn't push it enough.", ko: '성공도 있고 가끔 실패도 있다. 실패가 하나도 안 보이면, 우리가 충분히 밀어붙이지 않은 건 아닌지 생각한다.' },
          { en: 'For me, it is very important that Hermès remain independent, not for the family, but to be the custodian of the values of Hermès and also for the decisions that we are making.', ko: '에르메스가 독립을 지키는 건 아주 중요하다. 가문을 위해서가 아니라, 에르메스의 가치를 지키는 사람이 되고 우리가 내리는 결정을 위해서다.' },
        ],
        src: [{ label: 'The National 원문', url: 'https://www.thenationalnews.com/business/material-gains-1.715188' }],
        note: '원문에서 직접 확인했다.',
      },
      {
        date: "2018년 4월 10일", kind: "공식 발표문", outlet: "알랑 가죽 공방 개장 — FashionUnited",
        ctx: "에르메스는 핸드백 대기 줄이 길어 가죽 공방을 계속 늘리고 있었다. 프랑스 동부 알랑 지역에 새 공방을 열고, 2023년까지 세 곳에 장인 최대 780명을 두기로 했다.",
        why: "새 공방 개장을 알리는 회사 발표문에 실린 말.",
        said: ["새 공방은 수작업 생산과 프랑스 일자리에 대한 회사의 의지를 보여 준다고 했다.", "장인들의 재능, 기술의 매력, 가죽 제품 디자인의 성공을 보여 준다고 했다."],
        q: [{ en: "The opening of the Manufacture de l'Allan demonstrates our dedication to artisanal production and the creation of jobs in France.", ko: "알랑 공방 개장은 수작업 생산과 프랑스 일자리 창출에 대한 우리의 헌신을 보여 준다." }],
        src: [{ label: "FashionUnited(2018-04-10)", url: "https://fashionunited.com/news/business/hermes-strengthens-in-house-leather-production-with-new-workshop-opening-in-france/2018041020606" }],
        note: "FashionUnited 원문에서 확인했다(회사 발표문 인용).",
      },
      {
        date: "2018년 5월(보도)", kind: "인터뷰", outlet: "「비즈니스 오브 패션」 — 샌프란시스코만 지역 확장",
        ctx: "미국 서부에 매장을 늘리던 때.",
        why: "미국 확장의 의미를 묻는 인터뷰.",
        said: ["세계가 \"캘리포니아화\"되고 있으며 에르메스가 그 흐름에 맞을 준비가 돼 있다는 취지로 말했다(기사 제목, 보도)."],
        src: [{ label: "BoF 원문", url: "https://www.businessoffashion.com/articles/luxury/hermes-is-primed-for-the-californication-of-the-world-says-ceo/" }],
        note: "검색으로 확인한 보도다(원문 사이트가 이 환경에서 막혀 있어 직접 읽지 못함).",
      },
      {
        date: "2018년 6월 5일", kind: "주주총회 발언", outlet: "에르메스 주주총회 — WWD",
        ctx: "명품 업계에서 잘 되는 회사와 안 되는 회사의 격차가 커졌다.",
        why: "주주들에게 업계 양극화를 설명.",
        said: ["잘 되는 회사와 아주 안 되는 회사 사이에 큰 격차가 있다며, 겸손하게 올바른 쪽에 서려 한다고 했다.", "에르메스의 생산 제약은 인위적인 게 아니라 \"거의 윤리적인\" 것이라고 했다."],
        q: [{ en: "There is real polarization and one has to be careful to be on the right side of the fence, and this is what we're trying to do, humbly.", ko: "진짜 양극화가 있다. 울타리의 올바른 쪽에 서도록 조심해야 하고, 우리는 겸손하게 그렇게 하려 한다." }, { en: "All these constraints, they are not artificial, but rather, I would say quasi-ethical.", ko: "이 모든 제약은 인위적인 게 아니다. 거의 윤리적인 것이라고 하겠다." }],
        src: [{ label: "WWD 원문(2018-06-05)", url: "https://wwd.com/business-news/financial/hermes-emerges-as-steady-force-as-gap-widens-in-luxury-sector-1202692736/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2018년 6월 18일", kind: "방송 인터뷰", outlet: "CNBC 「스쿼크 박스 유럽」",
        ctx: "2017년을 에르메스 스스로 \"예외적인 해\"라 부를 만큼 실적이 좋았고, 중국 손님이 큰 몫을 했다. 그런데 중국 경기 지표가 약해지고, 트럼프 대통령이 중국을 겨냥한 무역 전쟁 발언을 쏟아내던 때다. 몇몇 증권사는 명품 수요가 정점을 찍었다며 에르메스 주식 등급을 낮췄다. 인터뷰 첫머리의 \"함께하게 돼 자랑스럽다\"는 말은 그 무렵 에르메스가 프랑스 대표 주가지수(CAC 40)에 들어간 일을 두고 한 것으로 보인다(추정).",
        why: "CNBC가 중국 둔화·무역 전쟁·주식 등급 하향, 그리고 공방을 늘리면서도 귀함을 지킬 수 있는지 물었다.",
        said: ["회사가 단단하다는 뜻이라 자랑스럽지만, 창작하는 회사라 모든 것을 매일 새로 해야 하니 겸손하게 있겠다고 했다.", "2010년부터 중국은 경제 성장·소득 증가·인구 구성 덕에 꾸준히 컸고, 지금까지 흐름이 바뀌는 건 전혀 보이지 않는다고 했다. \"아직 큰 파도 위에 있다.\"", "등급 하향은 수요가 꺾여서가 아니라 주가가 비싸다는(주가수익비율) 문제였다고 봤다. 새로 생긴 건 잘 되는 브랜드와 못 되는 브랜드 사이의 \"양극화\"이고, 앞으로 회사마다 주가도 갈릴 것이라고 했다.", "에르메스는 자신을 명품 회사가 아니라 \"장인의 회사\"로 본다고 했다. 귀함은 생산량을 일부러 줄여서가 아니라 매번 가장 좋은 가방을 만드는 데서 나오고, 마케팅 계획이 아니라 제품 안에 있다고 했다."],
        q: [{ en: "We stayed humble because we are a creative company and everything needs to be redone every day.", ko: "우리는 창작하는 회사라 모든 것을 매일 다시 해야 하니 겸손하게 있다." }, { en: "We don't see ourselves as a luxury company, we see ourselves as a craftsmen company.", ko: "우리는 스스로를 명품 회사가 아니라 장인의 회사로 본다." }, { en: "Our exclusivity is not in restraining the output of the company, but it's by doing each time the best bag you can.", ko: "우리의 귀함은 생산을 억누르는 데서가 아니라, 매번 할 수 있는 가장 좋은 가방을 만드는 데서 나온다." }, { en: "The exclusivity is not in a marketing plan, it's in our product.", ko: "귀함은 마케팅 계획에 있지 않다. 제품 안에 있다." }],
        src: [{ label: "유튜브 — CNBC International", url: "https://www.youtube.com/watch?v=yvVMMNZeb6U" }, { label: "CNBC 영상(2018-06-18)", url: "https://www.cnbc.com/video/2018/06/18/hermes-ceo-great-demand-for-luxury-buying-long-term.html" }],
        note: "유튜브 영상 자막(자동 생성)을 직접 읽고 옮겼다. 자동 자막이라 인용문은 뜻을 바꾸지 않는 선에서 맞춤법만 다듬었다. 날짜는 CNBC 영상 주소(2018/06/18)로 확인했다.",
      },
      {
        date: "2018년 9월 11일(WWD 9월 12일자)", kind: "실적 발표 기자회견", outlet: "2018년 상반기 실적 — 본점",
        ctx: "중국 온라인 플랫폼(알리바바 티몰 등) 입점 여부가 관심사였다.",
        why: "온라인 판매 원칙과 중국 고객 변화를 설명.",
        said: ["온라인에는 팔 재고가 있는 물건만 올린다고 했다.", "중국 플랫폼에 간다면 진열·가격을 깐깐하게 따지는 만큼 아주 잘 협상해 물건 통제권을 지켜야 한다고 했다.", "원래 가장 젊던 중국 고객층이 더 젊어지고, 해외여행을 하지 않는 젊은 고객이 여러 도시에서 생긴다고 했다."],
        q: [{ en: "We only present products online that we have in stock to sell.", ko: "온라인에는 팔 재고가 있는 물건만 올린다." }, { en: "There is clearly a decrease in the age of our Chinese clientele — it was already our youngest clientele.", ko: "중국 고객 나이가 분명히 내려가고 있다 — 원래도 가장 젊은 고객층이었다." }],
        src: [{ label: "WWD 원문(2018-09-12)", url: "https://wwd.com/business-news/financial/feature/hermes-profit-rises-h1-asian-consumers-1202806567/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2019년 1월 29일", kind: "강연·질의응답", outlet: "경영대학원 ESSEC 「레 마르디 드 레섹」",
        ctx: "창립 181년째. 2018년 실적이 좋았고, 2018년 6월 프랑스 대표 주가지수(CAC 40)에 들어갔다. 2018년 10월 중국 자체 온라인몰을 열었다. LVMH는 2014년 합의로 지분을 약 8.5%로 줄인 뒤였다. 증권사에선 주가가 이익의 48배라는 말이 나왔다.",
        why: "학생들이 정체성·대기 명단·디지털·LVMH·장인·지속 가능성을 차례로 물었다. 약 1시간 반 분량이다.",
        said: ["어려서는 에르메스에서 일할 생각이 없었다고 했다. 꿈은 중국에서 일하는 것이었고, 1995년 그 일을 지원한 사람이 자기뿐이라 은행에 들어갔다. 어머니가 돌아가신 뒤 삼촌(장루이)의 권유로 입사했다.", "후계 원칙: 능력이 같으면 가족을 써도 되지만, 능력이 같을 때 가족을 쓰면 나중에 내보내기 더 어렵다며 원칙을 지키라고 했다. 감독이사회는 남녀 50대 50, 운영위원회는 여성 60%라고 했다.", "입사 때 컨설턴트가 회사 가치 다섯 개를 정하려 했는데, 에르메스에는 버릴 수 없는 가치가 82개 있었다고 했다. 자기가 가장 아끼는 건 \"자유\"라며, 마케팅 부서가 없는 창작의 자유와 매장 관리자가 직접 물건을 고르는 구매의 자유를 꼽았다. 1년에 두 번 49개국 800명이 와서 신상품을 고르고, 때로 최고 디자이너의 작품을 아무도 사지 않는다고 했다.", "생산의 85%를 프랑스에서 하고 판매의 85%는 프랑스 밖에서 한다. 처음 인턴을 할 때 장인이 250명이었는데 지금은 해마다 300명을 뽑는다. 공방은 250~300명을 넘기지 않아 프랑스 가죽 공방만 17곳이라고 했다. 가방 하나는 한 사람이 처음부터 끝까지 만들고 장인 번호를 새긴다.", "대기 명단은 \"발명\"한 게 아니라고 했다. 버킨이 처음 나왔을 때 장인이 250명뿐이라 주문이 넘쳤고, 어머니와 삼촌이 저녁 식탁에서 기계를 쓰자는 안을 물리쳤다. 프랑스는 그냥 물건이 없다고 했고, 거절을 어려워하는 나라는 5~7년 대기 명단이, 미국은 2년 명단이 생겼다고 했다.", "경영자가 된 직후 \"협업은 브랜드를 희석한다\"며 협업을 끊었는데, 애플과 패션위크 중 술집에서 만나 시계를 함께 만들었다. 강하게 단언하지 말라는 교훈이었다고 했다.", "처음 경영을 맡았을 때 페이스북 친구가 5만 명뿐이었다. 그래서 디지털을 홍보 부서에서 떼어 냈다. 2018년 10월 연 중국 온라인몰은 첫 시간에 주문이 쏟아져 물류 담당자가 놀랐다고 했다. 디지털 매출 목표는 일부러 주지 않는다며, 손님이 고르게 하면 된다고 했다.", "LVMH의 지분 매입은 규제 당국까지 놀란 \"기습\"이었다고 했다. 가문이 사적 이익보다 에르메스를 먼저 지켰다고 했다. 싸움 동안 일상 경영에는 영향을 주지 않으려 경영위원회와 거리를 두어 외로웠다고 했다.", "1929년 대공황 때 파산 직전까지 갔지만, 공급업체들이 \"갚을 수 있을 때 갚으라\"며 물건을 대 줘 살아났다. 그 공급업체 일부와 지금도 일한다. 그래서 빚을 지지 않고, 현금 흐름은 배당·투자·비축에 3분의 1씩 나눈다고 했다.", "2007년 금값이 치솟자 재무팀이 잠금쇠의 금을 줄이자고 했다. 금속 장인은 \"아무도 차이를 모르지만 12년 뒤 손때가 덜 예쁘다\"고 했고, 그래서 그대로 두었다고 했다."],
        q: [{ en: "We don't see ourselves as a luxury company. We think we are craftsmen.", ko: "우리는 스스로를 명품 회사로 보지 않는다. 장인이라고 생각한다." }, { en: "At the same level of competency, you should never take the guy from the family, because it would be harder to fire him.", ko: "능력이 같다면 가족을 뽑아선 안 된다. 나중에 내보내기가 더 어렵기 때문이다." }, { en: "I'm selling a product, I'm not selling an image.", ko: "나는 제품을 판다. 이미지를 파는 게 아니다." }, { en: "The lesson is to be true to yourself, try to be authentic, don't crank up the pressure.", ko: "교훈은 자기 자신에게 솔직하고, 진정성을 지키고, 일부러 압박을 키우지 말라는 것이다." }],
        src: [{ label: "유튜브 — Les Mardis de l'ESSEC", url: "https://www.youtube.com/watch?v=Htlh8IpER5g" }],
        note: "유튜브 영상 자막(자동 생성)을 직접 읽고 옮겼다. 자동 자막이라 인용문은 뜻을 바꾸지 않는 선에서 맞춤법만 다듬었다. 날짜는 영상 설명(2019-01-29)과 영상 속 내용(181년, 2018년 10월 중국 온라인몰)이 맞는다.",
      },
      {
        date: "2019년 3월 20일(수)", kind: "실적 발표 자리", outlet: "2018년 연간 실적 — FashionUnited 보도",
        ctx: "에르메스가 향수 말고는 화장품을 해 본 적이 없던 때, 2020년 립스틱부터 뷰티 사업을 시작하겠다고 밝혔다. 이미 큰 회사들이 꽉 잡은 시장이었다.",
        why: "새 사업(뷰티)에 뛰어드는 위험을 묻는 질문에 답했다.",
        said: ["새 사업이라 위험이 따르니 처음엔 주로 자기 매장에서, 좁게 팔며 배우겠다고 했다.", "강한 회사가 이미 가득한 큰 시장이라 겸손하고 조심스럽게 자리를 찾겠다고 했다.", "2018년 4월 르몽드 인터뷰에서는 길게 보면 향수·화장품·생활용품 세 분야에 모두 있어야 유통 기반이 생긴다고 말했다."],
        q: [{ en: "We are trying to do it humbly and cautiously, because it's a big market that's already full of strong players, and therefore we have to find our place in it.", ko: "겸손하고 조심스럽게 하려 한다. 이미 강한 회사들로 가득한 큰 시장이라 우리 자리를 찾아야 하기 때문이다." }],
        src: [{ label: "FashionUnited(2019-03-22)", url: "https://fashionunited.com/news/fashion/hermes-confirms-launch-of-cosmetics-skincare-and-personal-care-products/2019032226873" }],
        note: "FashionUnited 원문에서 확인했다. \"수요일\"에 한 말이라고 적혀 있어 실적 발표일(3월 20일)로 봤다(추정).",
      },
      {
        date: "2019년 6월 4일", kind: "주주총회 뒤 인터뷰", outlet: "에르메스 주주총회 — WWD",
        ctx: "화장품 진출을 준비하던 때(2020년 립스틱 출시). 다른 명품 회사들은 알리바바·징둥 같은 중국 플랫폼과 손잡았지만 에르메스는 혼자 온라인 매장을 열었다.",
        why: "화장품, 악어가죽, 가죽 대체재에 대한 질문.",
        said: ["화장품에서도 \"세계적인 회사\"가 되는 것이 목표이며, 상품 간 성장 균형을 맞추려는 것이라고 했다.", "악어 농장의 수의학 기준은 현지 규정보다 훨씬 엄격하다고 했다. 가죽에 \"근본적으로 애착\"이 있지만 공장식 축산 때문에 가죽 품질이 떨어지는 것을 봤다고 했다."],
        q: [{ en: "Our ambition is to be a global company also in this sector.", ko: "이 분야(화장품)에서도 세계적인 회사가 되는 것이 목표다." }, { en: "I am fundamentally attached to this material.", ko: "나는 이 재료(가죽)에 근본적으로 애착이 있다." }],
        src: [{ label: "WWD 원문(2019-06-04)", url: "https://wwd.com/business-news/business-features/hermes-ceo-talks-makeup-crocodile-skins-leather-alternatives-1203149160/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2019년 9월 11일", kind: "실적 발표 발언", outlet: "2019년 상반기 실적",
        ctx: "홍콩에서 대규모 시위가 이어져 명품 매장들이 문을 닫았다.",
        why: "홍콩 시위가 아시아 실적에 미칠 영향에 대한 질문.",
        said: ["일본을 뺀 아시아태평양에서 흐름이 꺾이는 것을 보지 못했다고 했다. 2분기 이 지역 매출은 18.6% 늘었다."],
        q: [{ en: "I don't see any reversal in trend in Asia-Pacific, excluding Japan.", ko: "일본을 뺀 아시아태평양에서 흐름이 꺾이는 건 보이지 않는다." }],
        src: [{ label: "WWD 원문(2019-09-11)", url: "https://wwd.com/business-news/financial/hermes-net-profit-gains-7-in-h1-1203274711/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2020년 2월 26일", kind: "실적 발표 기자회견", outlet: "2019년 연간 실적 발표",
        ctx: "코로나가 중국에서 퍼지던 때. 에르메스는 중국 매장을 한때 11곳(자료에 따라 15곳까지) 닫았다. 춘절 여행이 취소됐다.",
        why: "중국 매장과 공급망에 대한 질문에 답했다.",
        said: ["매장이 닫히면 \"다른 회사처럼 매출은 0\"이라고 했다. 1월 말까지 좋다가 춘절 여행 취소로 꺾였고, 다시 열어도 손님이 정상으로 돌아오지 않았다고 했다.", "열흘 전까지는 매장을 닫고 있었는데 이제는 다시 여는 단계라고 했다. 생산의 약 80%가 프랑스에 있어 공급 차질은 크지 않다고 했다.", "행사는 취소될 수 있어도 광고·홍보, 특히 화장품 홍보는 줄이지 않겠다고 했다."],
        q: [{ en: "When a store is closed we do zero business, like everyone else.", ko: "매장이 닫히면 다른 회사처럼 매출은 0이다." }, { en: "Until 10 days ago we were in a situation of closing stores, now we are in a situation of re-opening them.", ko: "열흘 전까지는 매장을 닫는 상황이었는데, 이제는 다시 여는 상황이다." }, { en: "At any rate, we won't reduce our communications, especially in cosmetics.", ko: "어쨌든 홍보는 줄이지 않을 것이다. 특히 화장품은." }],
        src: [{ label: "WWD 원문(2020-02-26)", url: "https://wwd.com/feature/hermes-q4-sales-rise-constant-rates-1203511150/" }, { label: "Yahoo(로이터)", url: "https://news.yahoo.com/birkin-bag-maker-hermes-starting-084829823.html" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2020년 3월 11일", kind: "발표 성명", outlet: "승마 대회 \"소 에르메스\"·런던 크루즈 쇼 취소 — WWD",
        ctx: "코로나가 유럽으로 번지며 대규모 행사가 잇달아 취소됐다.",
        why: "파리 그랑팔레 승마 대회와 런던 쇼를 취소하며 낸 성명.",
        said: ["상황 때문에 내린 결정이지만 승마 대회와 세계 최고 기수들에 대한 애착은 조금도 줄지 않으며, 2021년에 다시 보기를 바란다고 했다."],
        src: [{ label: "WWD 원문(2020-03-11)", url: "https://wwd.com/feature/hermes-cancels-resort-show-in-london-on-april-1203536697/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2020년 7월 30일", kind: "실적 발표 발언", outlet: "2020년 상반기 실적 — WWD",
        ctx: "코로나 봉쇄로 상반기 실적이 크게 줄어 주가가 약해졌다. 정부 지원 없이 직원 기본급을 지켰다.",
        why: "급여 유지 비용과 하반기 전망에 대한 질문.",
        said: ["좋은 고용주이자 공급업체의 좋은 동반자였다며 \"그건 비용이 든다\"고 했다.", "2020년 영향은 아직 판단하기 어렵지만 7월 흐름은 2분기처럼 달마다 나아지고 있다고 했다. 프랑스 공방 네 곳 투자는 그대로 하며, 2021년에는 평소 성장률로 돌아가길 바란다고 했다."],
        q: [{ en: "We have been, I think, a good employer and a good partner to our suppliers, and that has a cost.", ko: "우리는 좋은 고용주이자 공급업체의 좋은 동반자였다고 생각한다. 그리고 그건 비용이 든다." }],
        src: [{ label: "WWD 원문(2020-07-30)", url: "https://wwd.com/feature/hermes-net-profit-falls-in-first-half-as-coronavirus-hits-sales-1203690657" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2020년 12월 10일", kind: "발표 성명", outlet: "중국 브랜드 샹샤 지분 매각 — AFP",
        ctx: "에르메스가 2010년 세운 중국 브랜드 샹샤의 다수 지분을 아녤리 가문 투자회사 엑소르에 넘겼다(에르메스는 소수 주주로 남음).",
        why: "매각 이유를 설명한 성명.",
        said: ["엑소르와는 오랜 가족 기업 문화를 공유하며, 이를 바탕으로 샹샤의 새 성공을 만들 것이라고 했다."],
        q: [{ en: "Avec Exor, nous partageons une longue culture familiale et entrepreneuriale.", ko: "엑소르와 우리는 오랜 가족·기업가 문화를 함께한다." }],
        src: [{ label: "FashionNetwork 프랑스판(2020-12-10)", url: "https://fr.fashionnetwork.com/news/La-famille-agnelli-met-la-main-sur-la-griffe-chinoise-shang-xia-d-hermes,1266164.html" }],
        note: "원문에서 확인했다.",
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
        date: "2021년 4월 22일", kind: "실적 발표", outlet: "2021년 1분기 매출 — WWD",
        ctx: "중국이 이끌어 1분기 매출이 44% 뛰었다. 유럽은 아직 봉쇄 중이었다.",
        why: "분기 실적 발표 성명.",
        said: ["아직 불안정한 상황에서도 강한 성장이 지속 가능한 장인 모델의 견고함과 컬렉션의 매력을 확인해 준다고 했다."],
        q: [{ en: "In a still unstable context, our strong sales growth confirms the robustness of our sustainable artisanal model.", ko: "아직 불안정한 상황에서, 강한 매출 성장이 지속 가능한 장인 모델의 견고함을 확인해 준다." }],
        src: [{ label: "WWD 원문(2021-04-22)", url: "https://wwd.com/business-news/financial/feature/hermes-q1-revenue-jumps-44-with-boost-from-china-1234807885/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2021년 7월 30일", kind: "실적 발표 통화", outlet: "2021년 상반기 실적 발표",
        ctx: "코로나 뒤 \"보복 소비\". 상반기 아시아 매출이 2019년보다 58.5% 많았다.",
        why: "예상보다 좋은 실적을 설명.",
        said: ["반등을 예상했지만 결과가 기대를 넘었다고 \"고백\"했다. 2020년 쌓인 재고가 상반기에 빠르게 팔린 효과도 있다고 했다.", "가죽 제품은 생산 병목이 있어 하반기에는 같은 성장률을 기대하지 않는다고 했다.", "2020년 온라인으로 에르메스를 처음 알게 된 아주 젊은 새 고객이 미국에서 보인다고 했다."],
        q: [{ en: "We'd expected a rebound, a beautiful year, but I have to confess that the results have gone beyond our expectations.", ko: "반등, 멋진 한 해를 예상했지만, 결과가 기대를 넘었다고 고백해야겠다." }, { en: "We've got production bottlenecks.", ko: "우리에겐 생산 병목이 있다." }],
        src: [{ label: "WWD 원문(2021-07-30)", url: "https://wwd.com/feature/hermes-beats-estimates-for-first-half-1234891184" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2022년 2월 18일", kind: "실적 발표 통화", outlet: "2021년 연간 실적 발표 — WWD",
        ctx: "2021년 매출이 약 90억 유로로 \"예외적인\" 해였다. 오미크론으로 12월 미국 매장 일부가 닫혔다.",
        why: "이익률 전망과 2022년 흐름에 대한 애널리스트 질문.",
        said: ["\"우리는 남이 하는 걸 따라 하지 않는다\"고 했다.", "이익률을 묻자 \"이익률은 일을 잘한 결과\"라고 했다. 세계적으로 흐름이 바뀌는 건 보이지 않으며 미국은 걱정하지 않는다고 했다.", "유럽에서는 관광객 감소를 현지 고객이 메웠다고 했다."],
        q: [{ en: "We don't follow what others are doing.", ko: "우리는 남이 하는 걸 따라 하지 않는다." }, { en: "Margin is the result of work well done.", ko: "이익률은 일을 잘한 결과다." }],
        src: [{ label: "WWD 원문(2022-02-18)", url: "https://wwd.com/business-news/financial/hermes-logs-an-exceptional-year-as-revenues-approach-9b-euros-1235083778/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2022년 2월 18일(보도)", kind: "방송 인터뷰", outlet: "미국 CNBC",
        ctx: "2021년이 185년 역사상 최고의 해였다. 인플레이션이 시작되던 때.",
        why: "가격 인상과 인플레이션에 대한 질문.",
        said: ["손으로 만드는 생산 방식이라 다른 회사보다 인플레이션 압력을 덜 받으며, 불필요한 가격 인상으로 성장하려는 전략은 전혀 없다고 했다. 온라인 매출의 78%가 새 고객이라고 했다(보도)."],
        q: [{ en: "There is no strategy at all to create growth through unnecessary price increases.", ko: "불필요한 가격 인상으로 성장을 만들 전략은 전혀 없다." }],
        src: [{ label: "CNBC 기사", url: "https://www.cnbc.com/2022/02/18/hermes-ceo-no-strategy-to-increase-prices-despite-dim-fourth-quarter-.html" }],
        note: "검색으로 확인한 보도다(원문 사이트가 이 환경에서 막혀 있어 직접 읽지 못함).",
      },
      {
        date: "2022년 2월 18일(같은 날, CNBC 방송)", kind: "방송 인터뷰", outlet: "CNBC International",
        ctx: "2021년 매출이 2019년보다 약 3분의 1 늘어 창립 185년 만에 최고 실적을 냈다. 12월에는 오미크론 변이로 미국 매장 몇 곳을 닫았다. 중국은 제로 코로나 봉쇄와 \"공동부유\" 정책으로 명품 주가가 흔들렸고, 인플레이션·지정학 위험이 커지던 때다.",
        why: "연간 실적 발표 날 CNBC가 생산 전략, 2022년 전망, 중국 위험을 물었다.",
        said: ["해마다 물량은 7~8%, 여기에 가격 인상을 더해 크는 것이 오래된 전략이라고 했다. 장인을 길러야 하기 때문이다.", "가방 하나는 한 사람이 약 15시간 걸려 만든다. 공정을 나누면 생산은 늘겠지만 한 사람이 한 가방을 만드는 걸 지키겠다고 했다. 에르메스의 성공은 손님을 기다리게 하는 데 있는 게 아니라 에르메스만 만드는 제품에 있다고 했다.", "새 공방은 \"사람 크기\"로, 모두가 서로 이름을 알 수 있게 장인 300명 정도로만 짓는다고 했다.", "보통 큰 위기 때는 가죽만 잘 되고 다른 사업은 처지는데, 이번엔 가죽도 다른 사업도 모두 잘 됐다고 했다. 가족 회사로 독립을 지키는 이유는 생산 목표보다 장인의 기술과 품질을 지키는 게 더 중요하기 때문이라고 했다.", "1년 동안 늘어난 매출이 자신이 경영자가 됐을 때의 회사 전체 매출만큼이라며, \"직선이 아닌 세상\"이라 전망하기 어렵지만 흐름이 바뀐 건 없다고 했다.", "중국에서 젊고 부유한 중산층이 빠르게 늘고 있으며, 중국 손님의 80%가 40세 미만이라고 했다."],
        q: [{ en: "Part of the success of Hermès is not waiting for your bags. Part of the success of Hermès is having an incredible product that we are the only one to do.", ko: "에르메스의 성공은 가방을 기다리게 하는 데 있지 않다. 우리만 만드는 놀라운 제품에 있다." }, { en: "We try to have only 300 craftsmen so that everybody know by their first name.", ko: "공방마다 장인을 300명 정도로만 두려 한다. 모두가 서로 이름을 알도록." }, { en: "Who could have believed that after 185 years we'll have our best year?", ko: "185년 만에 최고의 해를 맞을 줄 누가 알았겠나?" }, { en: "We are not in a linear world right now.", ko: "지금 우리는 직선으로 움직이는 세상에 있지 않다." }, { en: "80% of our clients in China now are below 40.", ko: "지금 중국 손님의 80%가 40세 미만이다." }],
        src: [{ label: "유튜브 — CNBC International", url: "https://www.youtube.com/watch?v=dy0u_LX7NeA" }],
        note: "유튜브 영상 자막(자동 생성)을 직접 읽고 옮겼다. 자동 자막이라 인용문은 뜻을 바꾸지 않는 선에서 맞춤법만 다듬었다. 날짜는 2021년 연간 실적 발표일과 영상 속 내용(185년, 12월 오미크론, 연간 성장률)으로 맞췄다(추정).",
      },
      {
        date: "2022년 4월 20일", kind: "주주총회 발언", outlet: "에르메스 주주총회 — WWD",
        ctx: "2019년 이후 첫 대면 주주총회. 2021년 매출이 41.8% 뛰었다(가격 인상은 2% 미만). 메타버스·NFT 열풍이 한창이었다.",
        why: "메타버스 진출, 쌓인 현금에 대한 주주 질문에 답했다.",
        said: ["메타버스 계획을 묻자 \"모르겠다\"며 어떻게 변하는지 지켜보겠다고 했다. 언젠가 좋은 소통 수단이 \"될 수도 있다\"고 했다.", "지금도 가방 하나에 15시간을 들인다고 자랑했다.", "빚이 없고 재무 제약이 없는 것이 회복력의 핵심이며, 그래서 일자리와 급여를 지키며 투자를 이어 갈 수 있다고 했다."],
        q: [{ en: "I don't know. For the time being, we're interested to see how this world evolves and changes.", ko: "모르겠다. 지금은 이 세계가 어떻게 바뀌는지 지켜보는 데 관심이 있다." }, { en: "We still devote 15 hours to making each handbag.", ko: "우리는 지금도 가방 하나를 만드는 데 15시간을 쓴다." }],
        src: [{ label: "WWD 원문(2022-04-20)", url: "https://wwd.com/business-news/financial/hermes-touts-craftsmanship-over-metaverse-at-shareholders-meeting-1235162454/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2022년 4월 20일 뒤(추정)", kind: "공개 대담", outlet: "「성공의 도시」 2022(파리 판테온) — 사회 에티엔 제르넬(르푸앵)",
        ctx: "코로나 뒤 2022년 1분기 매출이 33% 늘어 27억 6,500만 유로였다. 우크라이나 전쟁이 터지고 인플레이션이 돌아오던 때다. 그해 행사 주제는 \"시간을 들이기(시간)\"였다.",
        why: "판테온에서 열린 경영·사회 토론 행사. 사회자와 대학생 패널, 청중이 에르메스와 \"시간\"을 주제로 물었다.",
        said: ["삼촌 장루이의 결정 기준은 \"손주들에게 혼나지 않는 것\"이었다고 했다. 자신은 에르메스의 주인이 아니라 6대와 7대 사이의 \"세입자\"이며, \"우리는 모두 2번이고 1번은 에르메스\"라고 했다.", "1차 대전 때 에밀모리스 에르메스가 미국에 갔다가 말 대신 자동차, 여성 운전사, 지퍼를 보고 충격을 받았다. 팔자는 형에게서 회사를 사들여 10년 만에 지금 사업 대부분을 만들었고, 테일러식 대량생산은 \"우리 집에선 안 된다\"고 했다는 이야기를 들려줬다. \"자기 시대에 속하면서도 그 시대의 무언가를 거부할 권리가 있다.\"", "에르메스는 \"시간을 판다\"고 했다. 약 16시간의 손바느질, 여러 세대 쓰는 시간, 그리고 \"좋은 시간\"이다. 올해 수선만 20만 건이 넘는다.", "중국이 생사를 직물로만 팔겠다며 좋은 실크를 내주지 않자, 교토 기모노 장인(12대째)의 소개로 브라질의 일본계 농가 실크를 찾았다고 했다.", "러시아 기자가 맨 촌스러운 에르메스 넥타이 일화를 들며 \"미학의 윤리\"를 말했다. 손님은 품질뿐 아니라 스타일도 믿으니 그 믿음에 걸맞아야 한다고 했다.", "스스로를 \"편집증적 낙관주의자\"라 불렀다. 21세기엔 2년마다 위기가 온다며 사업·지역 균형과 무차입으로 대비한다고 했다. 코로나 때 아무도 내보내지 않고 모두 월급을 주며 정부 지원을 한 푼도 받지 않았다고 했다.", "업계 평균 성장률은 그대로 6%인데, 예전엔 최고 +10%·최저 +3%였다면 이제 +30%와 -30%로 갈렸다며 \"양극화\"를 다시 말했다. 봉쇄 때는 집에 갇힌 사람들이 쿠션·식기를 사서 홈 사업이 폭발했다고 했다.", "중고 시장의 상당 부분은 사실 새 물건을 웃돈 붙여 되파는 투기라 반기지 않는다고 했다. 모든 값은 원가에 같은 마진을 붙여 정하니, 잘 팔린다고 값을 올리지 않는다고 했다.", "온라인 손님의 78%가 새 손님이고, 호주에선 온라인 손님의 90%가 매장 근처에 살면서도 매장에 온 적 없던 사람이었다고 했다.", "경영을 맡은 뒤 매출은 약 3배, 이익은 약 4배가 됐다며, 에르메스가 시대를 따라간 게 아니라 \"시대의 가치가 우리에게 다가왔다\"고 했다. 성공 속에서 자신에게 충실하기가 실패 때만큼 어렵다며 율리시스를 예로 들었다."],
        q: [{ en: "Je me sens un peu locataire. On est tous numéro 2 chez Hermès, le numéro 1 c'est Hermès.", ko: "나는 세입자 같은 느낌이다. 에르메스에선 모두가 2번이고, 1번은 에르메스다." }, { en: "Il faut à la fois être de son époque et on a le droit de refuser des choses de son époque.", ko: "자기 시대에 속하면서도, 그 시대의 무언가를 거부할 권리가 있다." }, { en: "Chez Hermès finalement on vend du temps.", ko: "에르메스는 결국 시간을 판다." }, { en: "Je suis plutôt paranoptimiste.", ko: "나는 편집증적 낙관주의자에 가깝다." }, { en: "Ce n'est pas nous qui avons été dans les valeurs du temps, ce sont les valeurs du temps qui se sont rapprochées de ce qu'on était.", ko: "우리가 시대의 가치를 따라간 게 아니라, 시대의 가치가 우리에게 다가왔다." }],
        src: [{ label: "유튜브 — Cité de la Réussite", url: "https://www.youtube.com/watch?v=0zDIuVOLOhw" }],
        note: "유튜브 영상 자막(프랑스어 자동 생성)을 직접 읽고 우리말로 옮겼다. 인용문은 뜻을 바꾸지 않는 선에서 다듬었다. 날짜는 영상 속 내용(1분기 +33%, 우크라이나 전쟁, 제목의 2022)으로 추정했다.",
      },
      {
        date: "2022년 7월 29일", kind: "실적 발표 통화", outlet: "2022년 상반기 실적 — 애널리스트 화상 회의",
        ctx: "상반기 매출 54.7억 유로(+29%), 영업이익률 42.1%로 사상 최고. 중국은 코로나 봉쇄 중이었다.",
        why: "수요 둔화 여부와 중국 반등에 대한 질문.",
        said: ["\"꽤 놀라운 반기\"였다며 세계 수요에서 둔화 신호를 전혀 보지 못했다고 했다. 매장을 다시 열면 늘 가죽 가방 수요가 아주 강하다고 했다.", "시간으로든 세계화로든 \"쪼개진 세상\"에서 사는 법을 배워야 한다고 했다. 아시아 새 도시와 미국에 매장을 늘려야 한다고 인정했다."],
        q: [{ en: "Il va falloir apprendre à vivre dans un monde fragmenté.", ko: "쪼개진 세상에서 사는 법을 배워야 할 것이다." }],
        src: [{ label: "FashionNetwork 프랑스판(2022-07-29)", url: "https://fr.fashionnetwork.com/news/Hermes-axel-dumas-analyse-le-rebond-en-chine-et-detaille-les-projets-du-groupe,1428692.html" }],
        note: "원문(프랑스어)에서 확인했다.",
      },
      {
        date: "2022년 7월 29일(같은 통화, 중고 시장)", kind: "실적 발표 통화", outlet: "2022년 상반기 실적 — WWD",
        ctx: "코로나 뒤 버킨 중고 웃돈이 치솟았다.",
        why: "중고 시장에 대한 질문.",
        said: ["중고 시장은 에르메스가 권하지도 인정하지도 않는다며, 진짜 손님이 훨씬 비싸게, 때로는 가짜가 섞인 물건을 사게 만든다고 했다. 중고 시장에는 \"어떤 위선\"이 있다고 했다."],
        q: [{ en: "It's a pity and this not something that is encouraged by Hermès, and this is in fact something that we don't approve of.", ko: "안타까운 일이며, 에르메스가 권하는 것이 아니고 사실 인정하지 않는 것이다." }],
        src: [{ label: "WWD 원문(2022-07-29)", url: "https://wwd.com/business-news/financial/hermes-growth-watches-ready-to-wear-1235265047/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2023년 2월 17일", kind: "실적 발표 통화", outlet: "2022년 연간 실적 — WWD",
        ctx: "중국이 제로 코로나 봉쇄를 막 풀었다. 러시아 사업은 우크라이나 침공으로 문을 닫았다.",
        why: "중국 회복과 유럽 관광객에 대한 질문.",
        said: ["브랜드의 \"보이지 않는 자본\"이 젊은 고객을 끌어당긴다고 했다.", "사람들이 중국 보건 위기를 \"가끔 지나치게 말한다\"며, 에르메스는 그 2년 동안에도 온라인·배달로 꾸준히 팔았으니 회복이라기보다 \"강한 상황\"이 이어지는 것이라고 했다.", "온라인 매출만 따로 떼어 보는 건 \"무의미하다\"고 했다."],
        q: [{ en: "sometimes people tend to overdo things in talking about the health crisis in China", ko: "사람들은 중국 보건 위기를 이야기할 때 가끔 지나치게 말한다." }],
        src: [{ label: "WWD 원문(2023-02-17)", url: "https://wwd.com/business-news/financial/hermes-q4-sales-up-23-percent-strong-global-demand-1235532660/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2023년 2월 17일(같은 날, 직원 보너스)", kind: "실적 발표 자리", outlet: "2022년 연간 실적 — FashionUnited·르몽드 보도",
        ctx: "매출이 20% 넘게 늘어 116억 유로로 사상 최대 이익을 냈다. 배당도 크게 올렸다.",
        why: "\"가치 나눔\" 원칙에 따라 직원 몫을 발표했다.",
        said: ["전 세계 직원 1만 9,700명 모두에게 이달 말 특별 보너스 4,000유로를 준다고 밝혔다.", "앞서 프랑스 직원 임금을 6% 올렸고, 2022년 1월과 7월에 월 100유로씩 올렸다(르몽드 보도)."],
        src: [{ label: "FashionUnited(2023-02-20)", url: "https://fashionunited.com/news/business/sharing-is-caring-hermes-pays-all-employees-4-000-bonus/2023022052379" }],
        note: "FashionUnited 원문에서 확인했다(직접 인용문은 없음).",
      },
      {
        date: "2023년 4월 20일", kind: "주주총회 발언", outlet: "에르메스 주주총회 — WWD",
        ctx: "중국이 봉쇄를 풀고 미국도 좋았다. 주주들은 공방 견학을 원했다.",
        why: "주주 질문에 답했다.",
        said: ["중국과 미국 모두 흐름이 좋다고 했다. 지정학 불안에도 독특한 사업 모델 덕에 한 해를 자신 있게 본다고 했다.", "공방을 견학 장소로 열어 달라는 요청에, 공방은 \"소통 도구가 아니라 생산 도구\"라 방해할 수 없다고 했다."],
        q: [{ en: "We see good momentum in China and we see good momentum in the U.S.", ko: "중국에서도 미국에서도 좋은 흐름이 보인다." }, { en: "a production tool, not a communication tool", ko: "(공방은) 소통 도구가 아니라 생산 도구다." }],
        src: [{ label: "WWD 원문(2023-04-20)", url: "https://wwd.com/fashion-news/designer-luxury/hermes-shareholders-meeting-1235621687/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2024년 2월 9일", kind: "실적 발표 통화", outlet: "2023년 연간 실적 — WWD",
        ctx: "2023년 매출 +21%(환율 제외). 다른 명품 회사들은 부진했다. 화장품 사업을 키우던 때.",
        why: "업계 양극화와 관광객 의존도에 대한 질문.",
        said: ["다른 명품 회사들에게는 그리 좋은 해가 아니었다며, 업계가 아주 잘 되는 회사와 덜한 회사로 양극화된 것 같다고 했다.", "화장품에 \"큰 기대\"가 있으며 새 고객을 데려온다고 했다. 관광객 흐름의 영향이 다른 회사만큼 크지 않다고 했다."],
        q: [{ en: "For other luxury companies, it was not such a good year. So there seems to be a polarization in our industry.", ko: "다른 명품 회사들에겐 그리 좋은 해가 아니었다. 업계에 양극화가 있는 것 같다." }],
        src: [{ label: "WWD 원문(2024-02-09)", url: "https://wwd.com/business-news/financial/businessnews-financial-hermes-international-q4-2023-ceo-axel-dumas-outlook-1236173377/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2024년 4월 30일", kind: "주주총회 발언", outlet: "에르메스 주주총회 — WWD",
        ctx: "명품 경기가 꺾이기 시작하고 중국 소비가 식던 때. 2023년 매출은 134.3억 유로였다.",
        why: "주주들에게 불확실한 시기의 전략을 설명.",
        said: ["세상이 불안정하니 회복력 있는 회사가 되는 것이 중요하다고 했다.", "\"어느 정도 규모\"가 있는 게 유리하다며, 규모가 있으면 생산·유통·소통에 크게 투자해 고객의 마음과 지갑을 더 얻을 수 있다고 했다."],
        q: [{ en: "We live in an unstable world, and therefore it is important to be a resilient company.", ko: "우리는 불안정한 세상에 산다. 그래서 회복력 있는 회사가 중요하다." }],
        src: [{ label: "WWD 원문(2024-04-30)", url: "https://wwd.com/business-news/financial/hermes-agm-axel-dumas-luxury-shareholders-1236346943/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: '2024년 9월', kind: '신문 인터뷰', outlet: '영국 「파이낸셜타임스」',
        ctx: '에르메스 시가총액(약 2,280억 유로)이 LVMH(약 3,310억 유로)를 쫓았고, "2027년쯤 LVMH를 넘어설 것"이라는 분석이 나왔다.',
        why: 'LVMH와 비교되는 것, 그리고 자신의 후계 문제를 묻는 인터뷰.',
        said: [
          '루이비통과 같은 물건을 팔지 않으니 LVMH보다 커지는 것은 그 자체로 목표가 아니며, 둘은 거의 비교할 게 없다고 했다.',
          '가문의 선대처럼 "재임 중에 죽고 싶지는 않다"고 했다. 자기가 만든 것에 빠져 바꾸지 못하게 되는 게 위험이며, 언젠가는 새로운 눈이 필요하다고 했다.',
        ],
        q: [
          { en: "We don't sell the same products [as Louis Vuitton], so surpassing their size is not a goal as such. There is very little comparison between us.", ko: '우리는 (루이비통과) 같은 물건을 팔지 않는다. 그러니 그들보다 커지는 것 자체가 목표는 아니다. 우리 둘은 거의 비교할 게 없다.' },
          { en: "I don't want to be like my predecessors in the family, that is to say, to die in office. The risk is falling in love with what one has made, and not being able to change. At some point, you need fresh eyes.", ko: '가문의 선대처럼 재임 중에 죽고 싶지는 않다. 위험은 자기가 만든 것과 사랑에 빠져 바뀌지 못하는 것이다. 언젠가는 새로운 눈이 필요하다.' },
        ],
        src: [{ label: 'Fortune(2025-01-08, FT 인터뷰 인용)', url: 'https://fortune.com/europe/article/hermes-boss-compared-lvmh-birkin-bag/' }],
        note: 'FT 원문은 유료라 읽지 못했다. Fortune 원문에서 FT 인용을 확인했다.',
      },
      {
        date: "2024년 10월 10일", kind: "강연", outlet: "Bpifrance 「BIG 2024」 — 파리 아코르 아레나",
        ctx: "경영 11년째. 3년 동안 일자리 약 5,400개를 만들고 공방을 잇달아 지었다. 프랑스 공공투자은행이 연 창업가 대회에서 짧게 연설했다.",
        why: "창업가들 앞에서 \"변하지 않는 회사\"가 190년을 버틴 이유를 이야기해 달라는 자리.",
        said: ["노르망디 루비에에 공방을 지으려고 땅을 파다 기원전 1만 5,000년 무렵 유목민 야영지를 발견했고, 가죽을 꿰매는 바늘이 나왔다고 했다. 그 바늘은 뼈이고 에르메스 것은 강철이라는 것만 다르다며, \"1만 7,000년째 같은 곳에서 같은 도구로 같은 일을 한다\"고 농담했다.", "좋은 생각을 갖고 자기 개성을 지키되, 특히 성공했을 때 지키라고 했다. \"잘 됐기 때문에 다시 하면 안 된다\"는 게 에르메스의 말이라고 했다.", "두 번째 비결로 독립을 꼽았다. 1880년 직영 매장으로 유통을, 그 뒤 은행에서의 독립을 지켰다. 1929년 초 뉴욕에 다 걸었다가 10월에 파산할 뻔했는데, 직원들이 퇴직기금을 내놓겠다고 했고 공급업체들은 1년 뒤에 갚으라고 했다며 \"성공은 개인이 아니라 생태계의 것\"이라고 했다.", "말이 자동차로 바뀌어 손님을 모두 잃었을 때, 형은 지분을 팔고 뇌이 부동산에 투자했고, 증조부는 모두를 데리고 10년 만에 지금의 사업들을 만들었다. 그래서 \"창업이 부동산 임대 수입보다 낫다\"고 했다.", "경영 11년 동안 판매가 줄어든 제품은 하나, 수첩(아장다)뿐이었다고 했다. 스마트폰 때문이며, 휴대폰 결제와 열쇠 없는 집이 오면 지갑 같은 소가죽 제품도 위험하니 지금부터 장인들이 할 새 일을 만들어야 한다고 했다. 소뮈르 기병학교 수석 기수의 말로 맺었다: \"전통을 숭배한다고 진보를 사랑하지 못하는 건 아니다.\""],
        q: [{ en: "Chez Hermès, c'est parce que ça a marché qu'il ne faut pas le refaire.", ko: "에르메스에서는, 잘 됐기 때문에 다시 하면 안 된다고 말한다." }, { en: "Le succès, c'est pas individuel, c'est collectif, c'est votre écosystème.", ko: "성공은 개인의 것이 아니라 함께 만든 것, 당신의 생태계의 것이다." }, { en: "Le culte de la tradition n'empêche pas l'amour du progrès.", ko: "전통을 숭배한다고 진보를 사랑하지 못하는 건 아니다(소뮈르 카드르 누아르 수석 기수의 말)." }],
        src: [{ label: "유튜브 — Bpifrance", url: "https://www.youtube.com/watch?v=Wde63p18KLc" }, { label: "BIG 2024 연사 소개", url: "https://evenements.bpifrance.fr/e/big-2024/en/speaker/b1aac49e-e112-ef11-96f5-000d3a29980a/axel-dumas" }],
        note: "유튜브 영상 자막(프랑스어 자동 생성)을 직접 읽고 우리말로 옮겼다. 인용문은 뜻을 바꾸지 않는 선에서 다듬었다. 날짜는 행사 연사 명단에서 확인했다.",
      },
      {
        date: "2025년 2월 14일", kind: "실적 발표 통화", outlet: "2024년 연간 실적 발표",
        ctx: "명품 업계 대부분이 역성장하는 가운데 에르메스는 매출 +15%(환율 제외). 월마트가 버킨을 닮은 가방(\"워킨\")을 팔아 인터넷에서 화제가 됐다. 미국 관세 이야기가 나오던 때.",
        why: "\"왜 에르메스만 잘 되나\", 짝퉁 가방, 관세에 대한 질문에 답했다.",
        said: ["일을 제대로, 진정성 있게 한다는 것 말고는 설명할 게 없다며, 에르메스는 마케팅을 하지 않고 \"세상이 우리에게 왔다\"고 했다(통화의 실시간 영어 통역 기준).", "에르메스를 조금 따라 하려는 회사들이 있지만 결국 잘 안 된다고 했다.", "\"워킨\" 같은 짝퉁과는 법을 아는 사람들과 모든 수단으로 싸우겠다는 게 공식 입장이지만, 개인적으로는 그 관심이 \"짜증 났다\"고 했다.", "미국 관세는 \"걱정거리\"이며, 관세가 오르면 그만큼 가격을 올릴 것이라고 했다. 전 직원에게 4,500유로 보너스를 준다고 밝혔다."],
        q: [{ en: "We don't do marketing … I also believe it's not the success of Hermès, but the world came to us.", ko: "우리는 마케팅을 하지 않는다… 에르메스가 성공했다기보다 세상이 우리에게 온 것이라고 믿는다." }, { en: "Some people want to do a bit like Hermès, but it doesn't work out at the end of the day.", ko: "에르메스를 조금 따라 하려는 사람들이 있지만, 결국 잘 안 된다." }],
        src: [{ label: "Fortune(2025-02-14)", url: "https://fortune.com/europe/2025/02/14/hermes-2024-q4-results-luxury/" }, { label: "WWD(2025-02-14)", url: "https://wwd.com/business-news/financial/hermes-q4-sales-up-18-percent-americas-europe-growth-1236930931/" }, { label: "Fortune — 보너스(2025-02-17)", url: "https://fortune.com/2025/02/17/hermes-bonus-revenue-sharing-social-policies-birkin-kelly-bags/" }, { label: "Fortune(2025-04-15)", url: "https://fortune.com/europe/2025/04/15/hermes-leapfrogs-lvmh-most-valuable-luxury-company/" }],
        note: "Fortune·WWD 원문에서 확인했다.",
      },
      {
        date: "2025년 4월 17일", kind: "실적 발표", outlet: "2025년 1분기 매출 발표",
        ctx: "미국이 유럽산 물건에 관세를 매기기 시작했다. 같은 주 에르메스 시가총액이 처음으로 LVMH를 넘었다.",
        why: "관세 대응과 미국 생산 가능성에 대한 질문.",
        said: ["5월부터 미국 가격을 올려 관세를 메우겠다고 했다(최고재무책임자 발표). 생산은 지금 있는 곳에 \"아주 애착\"이 있다며 미국으로 옮기지 않겠다고 했다(블룸버그 인용).", "발표문에서는 복잡한 지정학·경제 상황에서 회사가 어느 때보다 기초를 다지고 있다고 했다."],
        q: [{ en: "We're very attached to our production where it is.", ko: "우리는 지금 생산하는 곳에 아주 애착이 있다." }],
        src: [{ label: "Fortune(2025-04-17)", url: "https://fortune.com/europe/2025/04/17/hermes-hike-price-bags-u-s-tariffs/" }],
        note: "Fortune 원문에서 확인했다. \"애착\" 발언은 Fortune이 블룸버그를 인용한 것이다.",
      },
      {
        date: "2025년 4월 30일", kind: "주주총회 발언", outlet: "에르메스 주주총회 — WWD",
        ctx: "미국 관세 발표 직후. 에르메스 시가총액이 한때 LVMH를 넘어 프랑스 1위가 됐다. 가문 주주 니콜라 퓌에슈의 사라진 지분 문제가 불거졌다.",
        why: "관세·위조품·미국 생산·퓌에슈 지분 등 주주 질문에 답했다.",
        said: ["\"하루이틀일지 몰라도 지금은 프랑스 최대 시가총액\"이라고 했다.", "2008년 금융위기 때 \"품질로의 도피\"가 일어나 브랜드 가치가 올랐다며 \"에르메스는 일종의 금 본위\"라고 했다.", "에르메스도 다른 회사처럼 영향을 받지만 보통 남보다 늦게 받는다며, 위기라면 시간문제일 뿐이라고 했다.", "퓌에슈가 지분을 못 찾는다는 건 \"놀랍지 않다\"며 진행 중인 소송이 밝혀 주길 바란다고 했다. 버섯 가죽·배양 가죽에 열려 있지만 아직 에르메스 기준에 못 미친다고 했다."],
        q: [{ en: "There was a flight to quality. Hermès is the gold standard in a way.", ko: "품질로의 도피가 있었다. 에르메스는 말하자면 금 본위다." }, { en: "It just so happens that we are usually affected after the others. If there is a crisis, sometimes its just a matter of time.", ko: "우리는 보통 남들보다 늦게 영향을 받는다. 위기가 오면 때로는 시간문제일 뿐이다." }],
        src: [{ label: "WWD 원문(2025-04-30)", url: "https://wwd.com/business-news/financial/hermes-agm-tariffs-dupes-growth-craftsmanship-france-1237142332/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2025년 7월 30일", kind: "실적 발표 통화", outlet: "2025년 상반기 실적 발표",
        ctx: "3주 전 제인 버킨의 원조 버킨 백이 소더비 파리 경매에서 약 1,010만 달러에 팔렸다. 미국·유럽 관세 협상이 진행 중이었다. 에르메스는 5월부터 미국 가격을 올렸다.",
        why: "중고 시장, 관세, 중국·일본 시장에 대한 투자자 질문에 답했다.",
        said: ["되팔려고 매장에 오는 \"가짜 손님\" 때문에 진짜 손님을 제대로 대접하지 못한다며 \"정말 걱정\"이라고 했다. 새 가방이 곧바로 중고 시장으로 가는 것을 보면 얼굴이 찌푸려지고 기분이 좋지 않다고 했다.", "관세는 협상 결과를 기다리고 있으며, 5월에 값을 올린 뒤로 더 바꿀 계획은 없다고 했다.", "중국은 금융·부동산 위기로 \"지켜보자\"는 분위기이며 몇 년 전의 기세는 돌아오지 않았다고 했다. 일본은 엔화 약세로 싼값을 찾는 관광객보다 매장과 직원에게 충성하는 현지 고객 덕에 단단하다고 했다."],
        q: [{ en: "Sometimes we have false customers come to our stores to buy them, to resell them, and they prevent us from serving our real customers, and that is a real cause for concern for us.", ko: "가끔 되팔려고 사는 가짜 손님이 매장에 오는데, 그 때문에 진짜 손님을 대접하지 못한다. 정말 걱정이다." }, { en: "I pull a face, and I'm not happy, and it doesn't make me feel in a good mood.", ko: "얼굴이 찌푸려지고, 기쁘지 않고, 기분이 좋지 않다." }, { en: "The momentum of a few years ago is not back.", ko: "몇 년 전의 기세는 돌아오지 않았다." }],
        src: [{ label: "Fortune(2025-07-31)", url: "https://fortune.com/2025/07/31/hermes-ceo-birkin-bag-secondhand-market-bad-mood/" }, { label: "WWD(2025-07-30)", url: "https://wwd.com/business-news/financial/hermes-sales-up-9-percent-in-q2-driven-by-global-growth-1238016234/" }, { label: "NBC News — 버킨 백 경매", url: "https://www.nbcnews.com/pop-culture/pop-culture-news/jane-birkins-original-birkin-bag-sells-10-million-auction-rcna218077" }],
        note: "Fortune·WWD 원문에서 확인했다.",
      },
      {
        date: "2025년 7월 30일(같은 날, 퓌에시 지분)", kind: "실적 발표 기자회견", outlet: "2025년 상반기 실적 발표장 — AFP",
        ctx: "창업자 증손자 니콜라 퓌에시(82세)가 물려받은 에르메스 주식 600만 주(지분 5.76%, 약 145억 유로)가 사라졌다며 옛 자산관리인을 고소했다. 일주일 전 그 자산관리인이 스스로 목숨을 끊었다는 보도가 나왔다. LVMH가 몰래 지분을 모을 때 이 주식이 팔렸는지가 풀리지 않은 의문이다.",
        why: "실적 발표장 옆에서 기자들이 퓌에시 사건을 물었다.",
        said: ["자산관리인의 죽음을 \"비극\"이라 부르며 슬프고 안타깝다고 했다.", "퓌에시가 오래전에 주식을 갖고 있지 않다고 확신해 왔고, 그래서 회사가 법적 조치를 했다고 했다.", "그 주식을 되찾을 수 있다고는 보지 않는다고 했다.", "(뒷이야기) 그 뒤 퓌에시가 옛 자산관리인을 민사로도 걸었고, 이 소송이 베르나르 아르노의 지주회사(아가슈·피낭시에르 아가슈)까지 겨냥한 사실이 리베라시옹 보도로 드러났다. 르 카나르 앙셰네는 아르노가 2008년 이 자산관리인을 통해 에르메스 지분 4.8%를 사들였다고 보도했다. LVMH 회장은 주식을 빼돌린 적이 없다고 밝혔다. 경제 방송 BFM은 \"평소 그렇게 조용한\" 악셀 뒤마가 이례적으로 입을 연 장면으로 이 발언을 다시 소개했다."],
        q: [{ en: "I have long been convinced that Mr Puech no longer has his shares, and this is the reason why we have taken legal action.", ko: "퓌에시 씨가 더는 주식을 갖고 있지 않다고 오래전부터 확신했다. 그래서 법적 조치를 했다." }, { en: "I do not believe that these shares are recoverable.", ko: "그 주식을 되찾을 수 있다고 보지 않는다." }],
        src: [{ label: "FashionUnited·AFP(2025-07-30)", url: "https://fashionunited.com/news/people/hermes-ceos-long-held-conviction-regarding-missing-shares-of-an-heir/2025073067413" }, { label: "BFM Business — 뒷이야기(유튜브)", url: "https://www.youtube.com/watch?v=XO_6RIFGXjs" }],
        note: "FashionUnited에 실린 AFP 기사 원문에서 확인했다. 뒷이야기는 BFM Business 영상 자막(사용자 제공)으로 확인했고, 그 안의 아르노 관련 내용은 언론 보도를 옮긴 것이다(보도).",
      },
      {
        date: '2026년 2월 12일', kind: '실적 발표 기자회견', outlet: '2025년 연간 실적 발표(AFP 등)',
        ctx: '미국 법무부가 공개한 제프리 엡스타인 문서에 악셀 뒤마의 사진과 비서실 이메일이 나왔다. 실적은 매출 160억 유로(+9%, 환율 제외)를 넘었지만 중국 성장은 느려졌다.',
        why: '엡스타인과의 관계, 중국 시장에 대한 질문에 답했다.',
        said: [
          '엡스타인과는 2013년 3월 파리 근교 팡탱 공방 방문 때 단 한 번 만났다고 했다. 초대 명단에 없었는데 우디 앨런 부부 일행에 예고 없이 끼어 들어왔고, 그때 찍힌 사진을 그가 소중히 여겼던 것 같다고 했다.',
          '그 뒤 세 번 만나자는 요청을 모두 거절했다. 2012년에는 개인 비행기 내부를 꾸며 달라는 요청을 거절했고, 2016년 자선 경매에서 그가 에르메스 공방 체험권을 낙찰받자 거절하고 같은 금액을 자선 단체에 대신 냈다고 했다.',
          '그때 이미 평판이 "혐오스러웠다"며, LVMH 사건 한가운데 있어 수상한 금융가는 필요 없었다고 했다. 삼촌(니콜라 퓌에슈)과 자산관리인의 거래도 이미 의심하던 때였다는 것.',
          '중국에서는 예전보다 조금 느리지만 해마다 늘고 있으며, 상황이 나빠지고 있다고 보지는 않는다고 했다(보도).',
        ],
        q: [
          { en: 'I had only one contact with Jeffrey Epstein, which was in March 2013 during a visit to the Hermès workshops in Pantin, near Paris.', ko: '제프리 엡스타인과의 접촉은 단 한 번, 2013년 3월 파리 근교 팡탱 공방 방문 때였다.' },
          { en: 'Subsequently, he attempted to meet me on three occasions, all of which I declined.', ko: '그 뒤 그는 세 번 만나려 했고, 나는 모두 거절했다.' },
        ],
        src: [{ label: 'FashionUnited(AFP, 2026-02-12)', url: 'https://fashionunited.com/news/people/the-epstein-files-hermes-ceo-clarifies-2013-encounter-and-subsequent-rejections/2026021270551' }, { label: 'Inside Retail Asia — 중국', url: 'https://insideretail.asia/2026/02/20/inside-hermes-strategy-for-profitable-growth-in-a-slower-china/' }],
        note: '엡스타인 발언은 AFP 원문(영어 번역)에서 확인했다. 중국 발언은 검색으로 확인한 보도다.',
      },
      {
        date: "2026년 2월 12일(같은 기자회견)", kind: "실적 발표 기자회견", outlet: "2025년 연간 실적 — FashionNetwork 보도",
        ctx: "가격을 1월에 평균 5~6% 올렸다. 가죽 공방 24곳째를 열었다.",
        why: "에르메스가 어떻게 \"갖고 싶은 브랜드\"로 남는지 설명.",
        said: ["처음 경영자가 됐을 때 가죽 제품이 매출의 55%였는데 지금은 약 45%라며, 한 사업에만 기대지 않는 균형이 가장 중요하다고 했다.", "마케팅 부서가 없고 각 사업이 창작을 제안한다며, 사는 사람과 만드는 사람 사이에 \"즐거운 논쟁\"이 생긴다고 했다. 상품 종류가 약 5만 개인데 보통 권장은 7천 개라며 \"거기 갈 생각이 없다\"고 했다.", "에르메스 가방 하나는 손으로 16시간이 걸리는데 주 35시간 일하는 나라라 물량이 적고, 그것이 회사를 지킨다고 했다. 장인 기술·재료 품질·창의 세 기둥을 잘 지키면 매력은 남는다고 했다."],
        q: [{ en: "Nous n'avons pas de département marketing.", ko: "우리에겐 마케팅 부서가 없다." }, { en: "Un sac Hermès, c'est 16h de travail manuel. Dans un pays où on travaille 35 heures par semaine. Donc nos volumes sont assez faibles. Et ça, ça nous protège.", ko: "에르메스 가방 하나는 손으로 16시간 일한 결과다. 주 35시간 일하는 나라에서. 그래서 물량이 적고, 그게 우리를 지킨다." }],
        src: [{ label: "FashionNetwork 프랑스판(2026-02-13)", url: "https://fr.fashionnetwork.com/news/Hermes-comment-axel-dumas-protege-la-desirabilite-de-la-maison,1807060.html" }],
        note: "원문(프랑스어)에서 확인했다.",
      },
      {
        date: "2026년 2월 12일(같은 날, 실적 통화)", kind: "실적 발표 통화", outlet: "2025년 연간 실적 — WWD",
        ctx: "4분기 매출 +9.8%로 시장 예상을 넘었다. 프랑스가 대기업에 일회성 특별세를 매겼다.",
        why: "명품 수요의 원천, 매장 전략, 오트쿠튀르, 세금에 대한 질문.",
        said: ["명품 소비 욕구는 국내총생산(GDP)과 \"아무 상관이 없다\"며, 경제 성장보다 부의 창출(주식·부동산 가치)이 중요하다고 했다.", "중국은 예전보다 덜 빨리 컸지만 컸다고 했다. 열망 고객은 줄었지만 최상위 고객은 계속 늘었다.", "\"매장이 더 필요한 게 아니라 더 좋은 매장이 필요하다\"며, 모든 사업을 보여 줄 수 있게 큰 매장을 더 아름답게 하겠다고 했다.", "오트쿠튀르 준비 상황을 \"아주 멋졌다\", \"준비되면 낼 것\"이라고 했다. 프랑스 특별세가 몇 년 더 갈 수도 있다고 걱정했다."],
        q: [{ en: "The appetite for spending on luxury items has got nothing to do with GDP.", ko: "명품에 돈을 쓰려는 욕구는 GDP와 아무 상관이 없다." }, { en: "The idea is not to have more stores, but better stores.", ko: "매장을 더 많이가 아니라, 더 좋게 하자는 것이다." }, { en: "We'll be ready when we'll be ready.", ko: "준비되면 준비된 것이다." }],
        src: [{ label: "WWD 원문(2026-02-12)", url: "https://wwd.com/business-news/financial/hermes-q4-2025-sales-growth-luxury-market-1238562396/" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: '2026년 4월 2일(개장 행사, 4월 28일 기사)', kind: '신문 인터뷰', outlet: '「차이나데일리」 홍콩판',
        ctx: '베이징 싼리툰에 베이징 4번째이자 가장 큰 단독 매장을 열었다(중국 본토 31번째). 2020년에 구상해 거의 6년 만에 "말의 해"에 문을 열었다. 중국 명품 소비가 식은 상황에서 낸 매장이라 "중국에 대한 자신감"으로 해석됐다.',
        why: '새 매장 개장 행사에서 한 말. 사촌 피에르알렉시 뒤마(예술 감독)와 30년 가까이 이어 온 중국과의 인연도 이야기했다.',
        said: ['말(馬)은 에르메스의 상징이자 중국 문화의 중요한 요소로, 둘을 잇는 "다리"라고 했다. 말은 전통이 현대를 키운다는 것을 보여 주며 지금 중국에서 특히 강하게 울린다는 것.'],
        q: [{ en: 'The horse embodies the tradition that nourishes modernity — something that resonates particularly strongly in China today.', ko: '말은 현대를 키우는 전통을 담고 있다 — 지금 중국에서 특히 강하게 울리는 것이다.' }],
        src: [{ label: '차이나데일리 원문(2026-04-28)', url: 'https://www.chinadaily.com.cn/a/202604/28/WS69eff9dfa310d6866eb45d82.html' }, { label: 'CGTN — 개장 보도', url: 'https://news.cgtn.com/news/2026-04-03/French-luxury-giant-signals-confidence-in-China-1M2cCyJN4L6/share_amp.html' }],
        note: '차이나데일리 원문에서 확인했다.',
      },
      {
        date: "2026년 4월 17일", kind: "주주총회 발언", outlet: "에르메스 주주총회(파리) — WWD",
        ctx: "1분기 매출 +6%(환율 제외). 유로 강세와 중동 분쟁으로 3월 중동 매출이 줄었다. 미국 관세를 가격 인상으로 메웠다.",
        why: "주주들에게 불안정한 세계에서의 경영 원칙을 설명했다.",
        said: ["1분기에 \"솔직히 아주 만족한다\"고 했다.", "위기는 피할 수 없고 예측할 수도 없으며, 혼돈이 예외가 아니라 새로운 정상이 된 \"VUCA\"(변덕스럽고 불확실하고 복잡하고 모호한) 세상이라고 했다.", "중국의 문제는 부동산 하락에서 시작돼 일부 사람들이 덜 쓰고 더 저축하게 된 것이라고 했다.", "적은 물량, 희소성, 다른 데서 찾을 수 없는 품질 덕분에 모든 지역에서 관심이 아주 강하다고 했다. 미국 관세는 \"작은 장애물\"이었을 뿐이라고 했다.", "첫 번째 마케팅 수단은 물건의 가격이며, 물건이 스스로 말하길 바라서 마케팅 비용이 적다고 했다.", "인도는 가능성이 크지만 관세·현지 장인 경쟁 때문에 \"다소 신비로운 속도\"로 키울 것이라고 했다. 오트쿠튀르는 2027년에 \"준비됐을 때\" 내놓고, 화장품 진출은 \"반은 성공, 반은 실패\"라고 했다."],
        q: [{ en: "Crises are inevitable and unpredictable.", ko: "위기는 피할 수 없고 예측할 수 없다." }, { en: "I would say our first marketing tool is in the price of the product. We hope the product speaks for itself, and we therefore have lower marketing costs.", ko: "첫 번째 마케팅 수단은 물건의 가격이라고 하겠다. 물건이 스스로 말하길 바라고, 그래서 마케팅 비용이 적다." }, { en: "Tariffs have been a small obstacle, but not the biggest obstacle in Hermès' path.", ko: "관세는 작은 장애물이었을 뿐, 에르메스 앞의 가장 큰 장애물은 아니었다." }],
        src: [{ label: "WWD 원문(2026-04-17)", url: "https://wwd.com/business-news/financial/hermes-agm-axel-dumas-vuca-world-luxury-strategy-1238919767/" }, { label: "The Impression(2026-04-19)", url: "https://theimpression.com/hermes-agm-2026-strategy-growth-volatility/" }, { label: "Journal du Luxe 칼럼(2026-06-29)", url: "https://www.journalduluxe.fr/fr/mode/axel-dumas-art-fatalisme-enjoue-hermes" }],
        note: "WWD 원문에서 직접 확인했다.",
      },
      {
        date: "2026년 7월 29일", kind: "실적 발표 통화·발표문", outlet: "2026년 상반기 실적 발표",
        ctx: "상반기 매출 82억 유로(+6%, 환율 제외), 중동만 감소. 2분기 성장률이 시장 기대에 못 미쳐 주가가 떨어졌다.",
        why: "성장 둔화, 중국, 중동, 향수 사업에 대한 애널리스트 질문에 답했다.",
        said: ["\"열망 고객\"(무리해서 사는 중산층)이 부유한 고객보다 더 힘들어한다고 했다.", "중국은 안정됐지만 크게 좋아지지는 않았다며, 아직 부동산 하락을 소화하는 중이라고 했다. 중국 돼지고기 값으로 소비 심리를 가늠한다는 이야기도 했다(블룸버그 보도).", "중동 고객은 전쟁 때문에 집에 머물렀다고 했다. 한국은 \"아주 좋고\" 태국은 어렵다고 했다.", "향수는 \"더 잘했어야 할 게 있다\"며 매장 밖 판매가 어렵다고 했다. 축산의 \"공업화\"로 좋은 가죽이 줄어 직접 가죽 공장에 투자한다고 했다.", "발표문에서는 16개 사업의 강한 수요와 고객의 신뢰를 보여 준 견고한 성과였다며, 하반기를 자신 있게 본다고 했다."],
        q: [{ en: "We see that our aspirational customers are suffering more than the resistance of our more wealthy customers.", ko: "열망 고객이 부유한 고객보다 더 고통받는 것이 보인다." }, { en: "We have a situation that has stabilized in China, but I don't see a great improvement.", ko: "중국은 안정된 상황이지만 크게 좋아지는 건 보이지 않는다." }, { en: "we look to the second semester with confidence.", ko: "하반기를 자신 있게 본다." }],
        src: [{ label: "WWD 원문(2026-07-29)", url: "https://wwd.com/business-news/financial/hermes-q2-sales-growth-us-demand-leather-goods-1239086312/" }, { label: "2026년 상반기 실적 발표문(공식)", url: "https://assets-finance.hermes.com/s3fs-public/node/pdf_file/2026-07/1785260662/hermes_20260729_pr_firsthalfresults_va.pdf" }, { label: "블룸버그 — 돼지고기 값", url: "https://www.bloomberg.com/news/articles/2026-07-29/hermes-chief-tracks-china-s-pork-prices-to-gauge-handbag-market" }],
        note: "WWD 원문과 공식 발표문에서 확인했다. 돼지고기 이야기는 블룸버그 제목으로만 확인한 보도다.",
      },
      {
        date: '2026년 10월 22일', kind: '실적 발표', outlet: '2026년 3분기 매출 발표',
        ctx: '3분기 매출 41억 유로(+4.3%, 환율 제외)로 둔화. 일본 제외 아시아는 성장이 없었고 중국과 기성복이 약했다. 가죽 제품은 +10.8%.',
        why: '분기 실적 설명.',
        said: ['복잡한 환경에서도 수익성 있는 성장을 이어 가며 방향을 지킨다고 했다. 장인 모델의 힘을 믿으며 비전은 긴 안목에 뿌리를 두고 있고, 앞날을 자신 있게 본다고 했다.'],
        q: [{ en: 'Despite a complex environment, Hermès continues its profitable growth and maintains its course.', ko: '복잡한 환경에도 에르메스는 수익성 있는 성장을 이어 가며 방향을 지킨다.' }],
        src: [{ label: 'The Impression(2026-10-22)', url: 'https://theimpression.com/hermes-q3-2026-sales-growth-asia-leather-goods/' }],
        note: 'The Impression 원문에서 확인했다.',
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
  const videos = ERAS.reduce((s, e) => s + (e.videos?.length ?? 0), 0)
  const count = ERAS.reduce((s, e) => s + e.items.filter(i => !i.kind.includes('아님') && !i.kind.includes('일화') && !i.kind.includes('이양')).length, 0)

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="space-y-2">
          <Link href="/private/sp500?s=RMS" className="text-xs text-gray-500 hover:underline">← 에르메스 분석</Link>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">에르메스 역대 경영자 인터뷰 모음 (1837~2026)</h1>
          <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
            6대에 걸친 에르메스 경영자들이 신문·잡지·방송·기자회견·주주총회에서 한 말을 날짜순으로 모았다. 인터뷰마다 <b>그때 상황</b>, <b>왜 그 자리에서 말했나</b>, <b>무슨 말을 했나</b>를 적고, 핵심 문장은 원문과 함께 옮겼다. 해마다 연차보고서에 실린 경영자 편지도 함께 넣었다. 지금 확인한 기록은 언론·공개 발언 {count}건, 연차보고서·주주 서한 {letters}통, 영상 {videos}편이다.
          </p>
          <p className="text-xs leading-relaxed text-gray-500 dark:text-gray-400">
            읽는 법: 건마다 &ldquo;확인 수준&rdquo;을 적었다. <b>원문에서 직접 확인</b>한 것(WWD·르 피가로·AFP·글로브 앤 메일·더 내셔널·포천·차이나데일리·공식 발표문 등)과, 원문이 유료이거나 막혀 있어(FT·WSJ·포브스·SCMP) 다른 매체의 인용으로만 확인한 것<b>(보도)</b>을 구분했다. 방송·강연은 유튜브 영상 자막과 찰리 로즈 대본을 직접 읽고 옮겼고, 영상에 날짜가 없으면 영상 속 내용으로 맞춘 뒤 (추정)을 붙였다. 날짜가 자료마다 다르면 그 사실을 함께 적었다. 창업 가문과 로베르 뒤마 시대(1837~1978)는 언론 인터뷰 기록을 찾지 못해 회사 역사만 짧게 적었다.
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

            {e.videos && e.videos.length > 0 && (
              <details className="rounded-xl border border-sky-200 dark:border-sky-900/60 bg-sky-50/50 dark:bg-sky-950/20 p-3.5" open>
                <summary className="cursor-pointer text-sm font-semibold text-gray-900 dark:text-white">영상으로 남은 인터뷰·강연 {e.videos.length}편</summary>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">방송 아카이브(INA)와 유튜브에 남은 영상이다. 영상 속 말을 받아 적지는 못해서, 목록·설명에 나온 내용과 날짜만 옮겼다.</p>
                <ol className="mt-3 space-y-2">
                  {e.videos.map((v, i) => (
                    <li key={i} className="rounded-lg bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 p-3 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">{v.date}</span>
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200">영상</span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">{v.channel}</span>
                      </div>
                      <p className="text-xs font-medium text-gray-800 dark:text-gray-100">{v.title}</p>
                      <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-300">{v.what}</p>
                      {v.note && <p className="text-[11px] text-amber-700 dark:text-amber-300">확인 수준: {v.note}</p>}
                      <a href={v.url} target="_blank" rel="noopener noreferrer" className="text-[11px] text-blue-500 dark:text-blue-400 hover:underline">영상 보기 ↗</a>
                    </li>
                  ))}
                </ol>
              </details>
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
