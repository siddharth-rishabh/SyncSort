import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-paper text-center px-4">
      <p className="font-mono text-sm uppercase tracking-[0.2em] text-stamp-red mb-2">404 — undeliverable</p>
      <h1 className="font-display text-3xl font-semibold text-ink">This page bounced back</h1>
      <p className="mt-2 text-ink/60">There's nothing sorted at this address.</p>
      <Link
        to="/dashboard"
        className="mt-6 rounded-md bg-stamp-blue px-4 py-2.5 text-sm font-semibold text-paper hover:bg-stamp-blue/90 transition-colors"
      >
        Back to dashboard
      </Link>
    </div>
  )
}
