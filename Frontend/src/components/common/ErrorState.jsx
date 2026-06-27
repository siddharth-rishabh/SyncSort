import { AlertTriangle, RotateCw } from 'lucide-react'

export default function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-stamp-red/30 bg-stamp-red/5 px-6 py-16 text-center">
      <AlertTriangle className="text-stamp-red" size={28} />
      <p className="max-w-sm text-sm text-ink/80">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-1 inline-flex items-center gap-1.5 rounded-md border border-ink/15 bg-paper px-3 py-1.5 text-sm font-medium text-ink hover:border-stamp-blue hover:text-stamp-blue transition-colors"
        >
          <RotateCw size={14} /> Try again
        </button>
      )}
    </div>
  )
}
