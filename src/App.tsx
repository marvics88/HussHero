import { useState, type FormEvent } from 'react'
import { CHAIN_LABEL, SITE_TITLE, TELEGRAM_URL, X_POST_URL } from './config'

type Submission = { walletAddress: string; xUsername: string; submittedAt: string }
const walletPattern = /^0x[a-fA-F0-9]{40}$/
const maskWallet = (wallet: string) => `${wallet.slice(0, 6)}...${wallet.slice(-4)}`

function Mark() { return <span className="mark" aria-hidden="true">H<span>.</span></span> }

function Registration() {
  const [wallet, setWallet] = useState('')
  const [username, setUsername] = useState('')
  const [liked, setLiked] = useState(false)
  const [joined, setJoined] = useState(false)
  const [result, setResult] = useState<Submission | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const validWallet = walletPattern.test(wallet.trim())
  const normalizedUser = username.trim() ? `@${username.trim().replace(/^@+/, '')}` : ''
  const validUser = normalizedUser.length > 1
  const ready = validWallet && liked && joined && validUser && !busy

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!ready) return
    setBusy(true); setError('')
    try {
      const response = await fetch('/api/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ walletAddress: wallet.trim(), xUsername: normalizedUser, timestamp: new Date().toISOString() }) })
      const data = await response.json() as { error?: string; submission?: Submission }
      if (!response.ok || !data.submission) throw new Error(data.error || 'Could not record your submission. Please try again.')
      setResult(data.submission)
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.') }
    finally { setBusy(false) }
  }

  return <main className="page"><header className="topbar"><a className="brand" href="/"><Mark/><span>HUSSHERO <i>AIRDROP</i></span></a><span className="live"><b/> LIVE CAMPAIGN</span><a className="back-link" href="https://HussHero.online">← HussHero.online</a></header><section className="hero"><div className="eyebrow"><span/> JAN 1 - JAN 17 . 120M $HUSS POOL</div><h1>Claim your spot in the <br/><em>$HUSS Airdrop.</em></h1><p className="intro">Register your Robinhood chain wallet before JAN 17 for the JAN 20 Fair Launch snapshot. First 100 founding OGs lock a 1.5x airdrop boost.</p></section>
    {result ? <section className="card success-card"><div className="success-icon">✓</div><div className="eyebrow">REGISTRATION COMPLETE</div><h2>Submission Recorded</h2><p>Your wallet is on the list. Keep an eye on our channels for updates.</p><div className="receipt"><span>REGISTERED WALLET</span><code>{maskWallet(result.walletAddress)}</code></div><button className="text-button" onClick={() => { setResult(null); setWallet(''); setUsername(''); setLiked(false); setJoined(false) }}>Register another wallet <span>↗</span></button></section> : <form className="card" onSubmit={submit}>
      <div className="card-head"><div><span className="eyebrow">YOUR REGISTRATION</span><h2>Complete the steps</h2></div><span className="step-count">0{Number(validWallet) + Number(liked && validUser) + Number(joined)} <small>/ 03</small></span></div>
      <div className="step"><div className={`step-number ${validWallet ? 'done' : ''}`}>{validWallet ? '✓' : '01'}</div><div className="step-content"><label htmlFor="wallet">Wallet address <span className="required">REQUIRED</span></label><p>Enter your {CHAIN_LABEL} EVM wallet.</p><div className={`input-wrap ${wallet && !validWallet ? 'invalid' : ''} ${validWallet ? 'valid' : ''}`}><span className="input-prefix">0x</span><input id="wallet" autoComplete="off" spellCheck={false} placeholder="Paste your wallet address" value={wallet} onChange={e => setWallet(e.target.value)} aria-describedby="wallet-hint"/><span className="field-state">{validWallet ? '✓' : wallet ? '!' : ''}</span></div><span id="wallet-hint" className={`hint ${wallet && !validWallet ? 'error-hint' : ''}`}>{wallet && !validWallet ? 'Enter a valid 42-character EVM address.' : 'Your address is used to identify your registration.'}</span></div></div>
      <div className="step"><div className={`step-number ${liked && validUser ? 'done' : ''}`}>{liked && validUser ? '✓' : '02'}</div><div className="step-content"><label>Like X post & share your username <span className="required">REQUIRED</span></label><p>Help spread the word and tell us where to find you.</p><a className="action-link" href={X_POST_URL} target="_blank" rel="noreferrer">Like &amp; Repost on X <span>↗</span></a><label className="check-row"><input type="checkbox" checked={liked} onChange={e => setLiked(e.target.checked)}/><span className="checkmark"/>I have liked the X post</label><label className="sub-label" htmlFor="username">X username</label><div className={`input-wrap username-wrap ${username && !validUser ? 'invalid' : ''} ${validUser ? 'valid' : ''}`}><span className="input-prefix">@</span><input id="username" autoComplete="off" placeholder="yourusername" value={username} onChange={e => setUsername(e.target.value.replace(/^@/, ''))}/><span className="field-state">{validUser ? '✓' : ''}</span></div></div></div>
      <div className="step last-step"><div className={`step-number ${joined ? 'done' : ''}`}>{joined ? '✓' : '03'}</div><div className="step-content"><label>Join Telegram for updates <span className="required">REQUIRED</span></label><p>Be first to hear important airdrop announcements.</p><a className="action-link" href={TELEGRAM_URL} target="_blank" rel="noreferrer">Join Telegram <span>↗</span></a><label className="check-row"><input type="checkbox" checked={joined} onChange={e => setJoined(e.target.checked)}/><span className="checkmark"/>I have joined the Telegram channel</label></div></div>
      {error && <div className="form-error" role="alert">{error}</div>}<button className="submit-button" disabled={!ready}>{busy ? 'Recording your entry…' : 'Submit registration'}<span>→</span></button><div className="secure-note"><span>◇</span> One registration per wallet · No fees required</div>
    </form>}
    <footer><span>© 2027 HUSSHERO</span><span>BUILT FOR THE COMMUNITY <b>✳</b></span></footer></main>
}

function Admin() {
  const [password, setPassword] = useState(''); const [rows, setRows] = useState<Submission[] | null>(null); const [error, setError] = useState(''); const [copied, setCopied] = useState(false)
  async function load(e: FormEvent) { e.preventDefault(); setError(''); try { const r = await fetch('/api/submissions', { headers: { 'x-admin-password': password } }); const data = await r.json() as { submissions?: Submission[]; error?: string }; if (!r.ok) throw new Error(data.error || 'Unable to load submissions.'); setRows(data.submissions || []) } catch (x) { setError(x instanceof Error ? x.message : 'Unable to load submissions.') } }
  function csv() { if (!rows) return; const content = 'walletAddress,xUsername,submittedAt\n' + rows.map(r => [r.walletAddress, r.xUsername, r.submittedAt].map(v => `"${v.replaceAll('"', '""')}"`).join(',')).join('\n'); const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' })); link.download = 'Husshero-airdrop-wallets.csv'; link.click(); URL.revokeObjectURL(link.href) }
  return <main className="page admin-page"><header className="topbar"><a className="brand" href="/"><Mark/><span>HUSSHERO <i>AIRDROP</i></span></a><a className="back-link" href="/">← Back to registration</a></header><section className="hero admin-hero"><div className="eyebrow"><span/> PRIVATE ACCESS</div><h1>Campaign<br/><em>dashboard.</em></h1><p className="intro">Manage and export airdrop registrations.</p></section><section className="card admin-card">{rows === null ? <form onSubmit={load}><div className="eyebrow">ADMIN SIGN IN</div><h2>Enter your password</h2><p className="admin-copy">Use the ADMIN_PASSWORD configured in your Vercel environment.</p><label className="sub-label" htmlFor="admin-password">Password</label><input className="admin-input" type="password" id="admin-password" value={password} onChange={e => setPassword(e.target.value)} required/>{error && <div className="form-error" role="alert">{error}</div>}<button className="submit-button" type="submit">View submissions <span>→</span></button></form> : <><div className="admin-summary"><div><div className="eyebrow">ALL REGISTRATIONS</div><h2>Submissions</h2></div><div className="total">{rows.length}<small>TOTAL</small></div></div><div className="admin-actions"><button className="action-link" onClick={() => { void navigator.clipboard.writeText(rows.map(r => r.walletAddress).join('\n')); setCopied(true); setTimeout(() => setCopied(false), 1800) }}>{copied ? 'Copied wallets ✓' : 'Copy all wallets ↗'}</button><button className="action-link" onClick={csv}>Download CSV ↓</button></div>{rows.length ? <div className="table-wrap"><table><thead><tr><th>WALLET</th><th>X USERNAME</th><th>SUBMITTED</th></tr></thead><tbody>{rows.map((r, i) => <tr key={`${r.walletAddress}-${i}`}><td><code>{maskWallet(r.walletAddress)}</code></td><td>{r.xUsername}</td><td>{new Date(r.submittedAt).toLocaleDateString()}</td></tr>)}</tbody></table></div> : <p className="empty-state">No registrations yet.</p>}<button className="text-button" onClick={() => setRows(null)}>Sign out <span>↗</span></button></>}</section><footer><span>© 2025 HUSSHERO</span><span>ADMIN CONSOLE <b>✳</b></span></footer></main>
}

export default function App() { document.title = SITE_TITLE; const isAdmin = window.location.pathname.replace(/\/+$/, '') === '/admin' || window.location.hash.replace(/^#\/?/, '') === '#/admin'; return isAdmin ? <Admin/> : <Registration/> }
