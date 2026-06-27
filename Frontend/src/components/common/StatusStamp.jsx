const STYLES = {
  candidate: 'border-stamp-red text-stamp-red',
  review: 'border-stamp-amber text-stamp-amber',
  safe: 'border-stamp-sage text-stamp-sage',
}

const LABELS = {
  candidate: 'Candidate',
  review: 'Review',
  safe: 'Safe',
}

// A rotated, rubber-stamp style badge — the recurring visual motif
// tying the "sorting" theme together across every table and detail view.
export default function StatusStamp({ status, size = 'sm' }) {
  const style = STYLES[status] || STYLES.review
  const sizing = size === 'sm' ? 'text-[10px] px-2 py-0.5' : 'text-xs px-3 py-1'

  return (
    <span
      className={`inline-block select-none rounded-sm border-2 font-mono font-semibold uppercase tracking-wider -rotate-2 ${style} ${sizing}`}
    >
      {LABELS[status] || status}
    </span>
  )
}
