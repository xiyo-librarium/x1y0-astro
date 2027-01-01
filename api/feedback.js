/*
 * 意見フォームの受け口（Vercel Functions）。届いた意見を Resend でメールにして送る。
 * このリポジトリは公開なので、宛先と鍵は Vercel の環境変数に置く。
 *   RESEND_KEY     Resend の API キー
 *   FEEDBACK_TO    受け取るメールアドレス
 *   FEEDBACK_FROM  差出人（省略可）。省略時の resend.dev は、Resend に登録した本人宛てにだけ送れる
 */
const LIMIT = 5
const WINDOW = 10 * 60 * 1000
// 実行環境ごとの記録なので厳密ではない。連打を抑えるためのもの
const recent = new Map()

const reply = (status, error) =>
  Response.json(error ? { error } : { ok: true }, { status })

function tooMany(ip) {
  const now = Date.now()
  for (const [key, times] of recent) {
    if (now - times.at(-1) > WINDOW) recent.delete(key)
  }
  const times = (recent.get(ip) ?? []).filter(t => now - t < WINDOW)
  if (times.length >= LIMIT) return true
  recent.set(ip, [...times, now])
  return false
}

const text = value => (typeof value === 'string' ? value.trim() : '')

export async function POST(request) {
  const origin = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) {
    return reply(403, 'このページからは送れません。')
  }

  let data
  try {
    data = await request.json()
  } catch {
    return reply(400, '送信内容を読み取れませんでした。')
  }

  // 人には見えない欄。埋まっていたら自動投稿とみなし、成功したふりをして捨てる
  if (text(data?.website)) return reply(200)

  const service = text(data?.service).replace(/\s+/g, ' ').slice(0, 60)
  const message = text(data?.message)
  const email = text(data?.email)
  if (!service) return reply(400, 'どのサービスへの意見か分かりませんでした。')
  if (!message) return reply(400, '内容を入力してください。')
  if (message.length > 4000) return reply(400, '内容は4000文字までにしてください。')
  if (email && (email.length > 254 || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email))) {
    return reply(400, 'メールアドレスの形を確認してください。')
  }

  const { RESEND_KEY, FEEDBACK_TO, FEEDBACK_FROM } = process.env
  if (!RESEND_KEY || !FEEDBACK_TO) {
    console.error('feedback: RESEND_KEY か FEEDBACK_TO が設定されていません')
    return reply(503, 'いまは受け付けを準備中です。')
  }

  const ip = request.headers.get('x-real-ip') ?? 'unknown'
  if (tooMany(ip)) return reply(429, '続けて送れる回数を超えました。10分ほど待ってからお願いします。')

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FEEDBACK_FROM || 'x1y0.net <onboarding@resend.dev>',
        to: [FEEDBACK_TO],
        subject: `[意見] ${service}`,
        text: `${message}\n\n--\nサービス: ${service}\n返信先: ${email || 'なし'}`,
        ...(email && { reply_to: email }),
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`)
  } catch (error) {
    console.error('feedback:', error)
    return reply(502, '送れませんでした。時間をおいてもう一度お願いします。')
  }
  return reply(200)
}
