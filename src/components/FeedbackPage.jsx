import { useEffect, useState } from 'react'
import GlassPlate from './GlassPlate'
import { UPDATE_TAG, updatesUrl } from '../lib/updates'

function FeedbackForm({ services }) {
  const [slug, setSlug] = useState('')
  const [state, setState] = useState('idle') // idle / sending / sent
  const [error, setError] = useState('')
  const [ready, setReady] = useState(false) // 画面の準備が済む前に送ると内容が消えるため

  // 各サービスからは /feedback?s=<slug> で、選んだ状態で開く
  useEffect(() => {
    setReady(true)
    const s = new URLSearchParams(window.location.search).get('s')
    if (services.some(x => x.slug === s)) setSlug(s)
  }, [services])

  const title = services.find(s => s.slug === slug)?.title

  const submit = async (e) => {
    e.preventDefault()
    const fields = Object.fromEntries(new FormData(e.currentTarget))
    setState('sending')
    setError('')
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, service: title }),
      })
      if (res.ok) return setState('sent')
      const body = await res.json().catch(() => null)
      setError(body?.error ?? '送れませんでした。時間をおいてもう一度お願いします。')
    } catch {
      setError('送れませんでした。通信の状態を確認してください。')
    }
    setState('idle')
  }

  if (state === 'sent') {
    return (
      <div role="status">
        <h1>送りました</h1>
        <p className="feedback-note">{title} への意見、ありがとうございます。</p>
        <button type="button" className="text-link" data-hover onClick={() => setState('idle')}>
          もう一つ送る
        </button>
      </div>
    )
  }

  return (
    <>
      <h1>意見を送る</h1>
      <p className="feedback-note">不具合、ほしい機能、感想など、なんでもどうぞ。</p>
      <form onSubmit={submit}>
        <label htmlFor="feedback-service">サービス</label>
        <select id="feedback-service" value={slug} onChange={e => setSlug(e.target.value)} required>
          <option value="" disabled>選んでください</option>
          {services.map(s => <option key={s.slug} value={s.slug}>{s.title}</option>)}
        </select>

        <label htmlFor="feedback-message">内容</label>
        <textarea id="feedback-message" name="message" rows={7} maxLength={4000} required />

        <p className="feedback-hint">
          個別の返信はしていません。直したことは Diary の
          <a href={updatesUrl} data-hover>「{UPDATE_TAG}」</a>に書きます。
        </p>

        {/* 自動投稿よけ。人には見えない */}
        <input name="trap" className="feedback-trap" tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" aria-hidden="true" />

        {error && <p role="alert" className="feedback-error">{error}</p>}
        <button type="submit" className="feedback-submit" disabled={!ready || state === 'sending'}>
          {state === 'sending' ? '送っています…' : '送る'}
        </button>
      </form>
    </>
  )
}

export default function FeedbackPage({ services }) {
  return (
    <main className="feedback">
      <GlassPlate className="plate-width" style={{ padding: 'clamp(1.6rem, 5vw, 3rem)' }}>
        <FeedbackForm services={services} />
      </GlassPlate>

      <style>{`
        .feedback {
          min-height: 100vh;
          padding: var(--page-pad-top) 1.5rem var(--page-pad-bottom);
        }
        .feedback h1 {
          font-size: 1.3rem;
          font-weight: 700;
          line-height: 1.4;
        }
        .feedback-note {
          margin: 0.5rem 0 1.8rem;
          font-size: 0.9rem;
          color: var(--text-secondary);
        }
        .feedback label {
          display: block;
          margin-bottom: 0.4rem;
          font-size: 0.85rem;
        }
        .feedback select,
        .feedback textarea {
          display: block;
          width: 100%;
          padding: 0.8rem;
          font: inherit;
          color: var(--text-primary);
          background: rgba(0, 0, 0, 0.35);
          border: 1px solid var(--text-muted);
          border-radius: var(--radius-md);
        }
        .feedback select { margin-bottom: 1.4rem; }
        .feedback textarea { resize: vertical; }
        .feedback option { background: var(--bg-secondary); }
        .feedback :is(button, select, textarea):focus-visible {
          outline: 2px solid var(--mocha);
          outline-offset: 2px;
        }
        .feedback-hint {
          margin-top: 0.4rem;
          font-size: 0.8rem;
          color: var(--text-secondary);
        }
        .feedback-hint a {
          color: var(--mocha);
          text-decoration: underline;
        }
        .feedback-trap {
          position: absolute;
          left: -9999px;
        }
        .feedback-error {
          margin-top: 1.2rem;
          font-size: 0.9rem;
          color: var(--accent-3);
        }
        .feedback-submit {
          display: block;
          width: 100%;
          margin-top: 1.6rem;
          padding: 0.8rem;
          font: inherit;
          font-weight: 600;
          color: var(--bg-primary);
          background: var(--mocha);
          border: none;
          border-radius: var(--radius-md);
          cursor: pointer;
        }
        .feedback-submit:disabled { opacity: 0.6; }
        .feedback .text-link { color: var(--text-secondary); }
      `}</style>
    </main>
  )
}
