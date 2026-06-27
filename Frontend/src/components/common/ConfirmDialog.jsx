export default function ConfirmDialog({ open, title, description, confirmLabel = 'Confirm', danger, onConfirm, onCancel }) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/40 backdrop-blur-sm p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-sm rounded-lg bg-paper border border-ink/10 shadow-stamp p-6 animate-fadeIn">
        <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
        {description && <p className="mt-2 text-sm text-ink/65">{description}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="rounded-md px-3.5 py-2 text-sm font-medium text-ink/70 hover:bg-ink/5 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`rounded-md px-3.5 py-2 text-sm font-semibold text-paper transition-colors ${
              danger ? 'bg-stamp-red hover:bg-stamp-red/90' : 'bg-stamp-blue hover:bg-stamp-blue/90'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
