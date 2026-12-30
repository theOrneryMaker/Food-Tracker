import { useState, type FormEvent } from 'react'
import { Icon } from './Icon'
import { loadSync, useSyncState } from '../lib/syncStatus'

/** Family sharing: sign in so both phones keep the same plan, favorites and Eat Out lists. */
export function SharingView() {
  const state = useSyncState()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ text: string; ok?: boolean } | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMessage(null)
    const error = await (await loadSync()).signIn(email, password)
    setBusy(false)
    if (error) setMessage({ text: error })
    else setPassword('')
  }

  async function reset() {
    if (!email.trim()) return setMessage({ text: 'Type your email above first, then tap "Forgot password?" again.' })
    const text = await (await loadSync()).resetPassword(email)
    setMessage({ text, ok: /sent|on its way/i.test(text) })
  }

  if (state.kind === 'loading') return <p className="fine">Checking sign-in…</p>
  if (state.kind === 'unavailable') return <p className="warn">{state.reason}</p>

  if (state.kind === 'signed-in') {
    const when = state.lastSync ? new Date(state.lastSync).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) : null
    return (
      <div className="sharing">
        <p className="with-icon">
          <Icon name="check" className="ok-icon" />
          <span>
            Signed in as <strong>{state.email}</strong>. Your week plan, shopping list, favorites, liked and kept-out recipes and Eat Out lists are shared with the family.
          </span>
        </p>
        <p className="fine">
          {state.online ? `Up to date${when ? ` (checked ${when})` : ''}.` : "Offline right now. Changes are kept and sent when you're back online."}
        </p>
        <button type="button" className="secondary" onClick={() => void loadSync().then((m) => m.signOut())}>Sign out</button>
        <p className="fine">Signing out keeps everything on this phone but stops sharing.</p>
      </div>
    )
  }

  return (
    <form className="sharing" onSubmit={(e) => void submit(e)}>
      <p className="intro">
        Sign in to share the week plan, shopping list, favorites, liked and kept-out recipes and Eat Out lists with your family. Changes show up on everyone’s devices.
      </p>
      <p className="fine">
        Lists already shared replace the ones on this phone. Anything not shared yet (say, your tried list) is added from this phone.
      </p>
      <label className="field-label" htmlFor="share-email">Email</label>
      <input id="share-email" type="email" autoComplete="username" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <label className="field-label" htmlFor="share-password">Password</label>
      <input id="share-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      <div role="alert">{message && <p className={message.ok ? 'ok-note' : 'warn'}>{message.text}</p>}</div>
      <div className="button-row">
        <button type="submit" className="primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <button type="button" className="link" onClick={() => void reset()}>Forgot password?</button>
      </div>
    </form>
  )
}
