export default function LoadingState({ label = 'Loading' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-ink-light/70">
      <div className="relative h-10 w-10">
        <div className="absolute inset-0 rounded-full border-2 border-ink/10" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-stamp-blue animate-spin" />
      </div>
      <p className="font-mono text-xs uppercase tracking-[0.2em]">{label}</p>
    </div>
  )
}
