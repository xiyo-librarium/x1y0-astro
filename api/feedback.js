/*
 * 意見フォームの受け口（Vercel Functions）。届いた意見を Resend でメールにして送る。
 * このリポジトリは公開なので、宛先と鍵は Vercel の環境変数に置く。
 *   RESEND_KEY     Resend の API キー
 *   FEEDBACK_TO    受け取るメールアドレス
 * 差出人のドメイン x1y0.net は、Resend で認証済みである必要がある。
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

  const service = text(data?.service).replace(/\s+/g, ' ').slice(0, 60)
  const message = text(data?.message)
  if (!service) return reply(400, 'どのサービスへの意見か分かりませんでした。')
  if (!message) return reply(400, '内容を入力してください。')
  if (message.length > 4000) return reply(400, '内容は4000文字までにしてください。')

  // 人には見えない欄。ブラウザの自動入力で埋まることもあるので、捨てずに印を付けて届ける
  const mark = text(data?.trap) ? '[自動投稿かも] ' : ''
  // 同じ件名のメールは Gmail で1件にまとまって見落としやすいので、書き出しを入れて変える
  const line = message.replace(/\s+/g, ' ')
  const opening = line.length > 30 ? `${line.slice(0, 30)}…` : line

  const { RESEND_KEY, FEEDBACK_TO } = process.env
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
        from: 'x1y0.net <feedback@x1y0.net>',
        to: [FEEDBACK_TO],
        subject: `${mark}[意見] ${service}: ${opening}`,
        text: `${message}\n\n--\nサービス: ${service}`,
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
