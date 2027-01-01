import { useState } from 'react'
import GlassPlate from './GlassPlate'

function ServiceList({ services }) {
  return (
    <>
      <h1>意見を送る</h1>
      <p className="feedback-note">どのサービスへの意見ですか？</p>
      <ul className="feedback-services">
        {services.map(s => (
          <li key={s.slug}>
            <a href={`/feedback/${s.slug}`} data-hover>
              {s.title}
              <span aria-hidden="true">→</span>
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}

function FeedbackForm({ service }) {
  const [state, setState] = useState('idle') // idle / sending / sent
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    const fields = Object.fromEntries(new FormData(e.currentTarget))
    setState('sending')
    setError('')
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, service: service.title }),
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
        <p className="feedback-note">{service.title} への意見、ありがとうございます。</p>
        <button type="button" className="text-link" data-hover onClick={() => setState('idle')}>
          もう一つ送る
        </button>
      </div>
    )
  }

  return (
    <>
      <h1>{service.title} への意見</h1>
      <p className="feedback-note">不具合、ほしい機能、感想など、なんでもどうぞ。</p>
      <form onSubmit={submit}>
        <label htmlFor="feedback-message">内容</label>
        <textarea id="feedback-message" name="message" rows={7} maxLength={4000} required />

        <label htmlFor="feedback-email">メールアドレス（返信がほしいときだけ）</label>
        <input id="feedback-email" name="email" type="email" maxLength={254} autoComplete="email" />
        <p className="feedback-hint">返信にだけ使います。</p>

        {/* 自動投稿よけ。人には見えない */}
        <input name="website" className="feedback-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />

        {error && <p role="alert" className="feedback-error">{error}</p>}
        <button type="submit" className="feedback-submit" disabled={state === 'sending'}>
          {state === 'sending' ? '送っています…' : '送る'}
        </button>
      </form>
      <a href="/feedback" className="text-link" data-hover>ほかのサービスへの意見</a>
    </>
  )
}

export default function FeedbackPage({ service, services }) {
  return (
    <main className="feedback">
      <GlassPlate className="plate-width" style={{ padding: 'clamp(1.6rem, 5vw, 3rem)' }}>
        {service ? <FeedbackForm service={service} /> : <ServiceList services={services} />}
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
        .feedback textarea,
        .feedback input[type='email'] {
          display: block;
          width: 100%;
          padding: 0.8rem;
          font: inherit;
          color: var(--text-primary);
          background: rgba(0, 0, 0, 0.35);
          border: 1px solid var(--text-muted);
          border-radius: var(--radius-md);
        }
        .feedback textarea {
          margin-bottom: 1.4rem;
          resize: vertical;
        }
        .feedback :is(a, button, textarea, input):focus-visible {
          outline: 2px solid var(--mocha);
          outline-offset: 2px;
        }
        .feedback-hint {
          margin-top: 0.4rem;
          font-size: 0.8rem;
          color: var(--text-secondary);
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
          margin: 1.6rem 0;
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
        .feedback-services a {
          display: flex;
          justify-content: space-between;
          padding: 1rem 0;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          transition: color 0.2s ease;
        }
        .feedback-services a:hover { color: var(--mocha); }
      `}</style>
    </main>
  )
}
