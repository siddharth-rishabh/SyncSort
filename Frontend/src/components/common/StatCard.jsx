export default function StatCard({ label, value, hint, icon: Icon, accent = 'ink' }) {
  const accentMap = {
    ink: 'text-ink bg-ink/5',
    red: 'text-stamp-red bg-stamp-red/10',
    amber: 'text-stamp-amber bg-stamp-amber/10',
    sage: 'text-stamp-sage bg-stamp-sage/10',
    blue: 'text-stamp-blue bg-stamp-blue/10',
  }

  return (
    <div className="rounded-lg border border-ink/10 bg-white/60 p-5 shadow-card">
      <div className="flex items-start justify-between">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/50">{label}</p>
        {Icon && (
          <span className={`flex h-8 w-8 items-center justify-center rounded-md ${accentMap[accent]}`}>
            <Icon size={16} />
          </span>
        )}
      </div>
      <p className="mt-3 font-display text-3xl font-semibold text-ink">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink/50">{hint}</p>}
    </div>
  )
}
