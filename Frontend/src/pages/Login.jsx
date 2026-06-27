import { startGoogleLogin } from '../api/auth.js'

export default function Login() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-ink px-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="flex h-9 w-9 items-center justify-center rounded-sm -rotate-3">
            <span className="font-display text-sm font-bold text-paper">
              <img src="/logo2.png" alt="logo" />
            </span>
          </div>
          <p className="font-display text-xl font-semibold text-paper">SyncSort</p>
        </div>

        <div className="rounded-lg bg-paper shadow-stamp p-8">
          <svg viewBox="0 0 64 48" className="mx-auto mb-6 h-16 w-20" aria-hidden="true">
            <rect x="2" y="2" width="60" height="44" rx="3" fill="none" stroke="#161F2B" strokeWidth="2.5" />
            <path d="M2 6 L32 28 L62 6" fill="none" stroke="#161F2B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="48" cy="34" r="11" fill="#F7F4EC" stroke="#4F7A5C" strokeWidth="2.5" />
            <path d="M43.5 34 L47 37.5 L53 30.5" fill="none" stroke="#4F7A5C" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>

          <h1 className="text-center font-display text-2xl font-semibold text-ink">Welcome to SyncSort</h1>
          <p className="mt-2 text-center text-sm text-ink/60">
            Connect Gmail to see what's piling up in your inbox, sorted by what actually deserves your attention.
          </p>

          <button
            onClick={startGoogleLogin}
            className="mt-7 flex w-full items-center justify-center gap-3 rounded-md border border-ink/15 bg-white py-3 text-sm font-semibold text-ink shadow-card hover:border-stamp-blue hover:shadow-md transition-all"
          >
            <svg width="18" height="18" viewBox="0 0 18 18">
              <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84c-.21 1.13-.84 2.08-1.8 2.71v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.61z" />
              <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.81.54-1.84.87-3.04.87-2.34 0-4.32-1.58-5.03-3.71H.96v2.33C2.44 15.98 5.48 18 9 18z" />
              <path fill="#FBBC05" d="M3.97 10.72A5.41 5.41 0 0 1 3.69 9c0-.6.1-1.18.27-1.72V4.95H.96A8.96 8.96 0 0 0 0 9c0 1.45.35 2.82.96 4.04z" />
              <path fill="#EA4335" d="M9 3.58c1.32 0 2.51.46 3.44 1.35l2.59-2.59C13.46.89 11.42 0 9 0 5.48 0 2.44 2.02.96 4.95l3 2.33C4.68 5.16 6.66 3.58 9 3.58z" />
            </svg>
            Connect with Google
          </button>

          <p className="mt-5 text-center font-mono text-[11px] uppercase tracking-[0.15em] text-ink/35">
            read · modify access · gmail
          </p>
        </div>
      </div>
    </div>
  )
}
