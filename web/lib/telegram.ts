// 텔레그램 신호 알림 채널 (공개 채널이라 주소를 코드에 둔다. Vercel 환경 변수 NEXT_PUBLIC_TELEGRAM_URL이 있으면 그 값이 우선)
export const TELEGRAM_URL = process.env.NEXT_PUBLIC_TELEGRAM_URL || 'https://t.me/jkstqqq'
