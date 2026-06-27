import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Trash2, Tag } from 'lucide-react'
import { getEmailDetail, trashSelected } from '../api/emails.js'
import { useToast } from '../context/ToastContext.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import LoadingState from '../components/common/LoadingState.jsx'
import ErrorState from '../components/common/ErrorState.jsx'
import StatusStamp from '../components/common/StatusStamp.jsx'
import ConfirmDialog from '../components/common/ConfirmDialog.jsx'
import ScoreBreakdownChart from '../components/charts/ScoreBreakdownChart.jsx'

export default function EmailDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [email, setEmail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getEmailDetail(id)
      setEmail(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load this email.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const handleTrash = async () => {
    setConfirmOpen(false)
    setBusy(true)
    try {
      await trashSelected([id])
      showToast('Email moved to trash.', 'success')
      navigate(-1)
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not trash this email.', 'error')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <LoadingState label="Loading email" />
  if (error) return <ErrorState message={error} onRetry={load} />
  if (!email) return null

  return (
    <div className="animate-fadeIn max-w-3xl">
      <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1 text-sm font-medium text-ink/55 hover:text-stamp-blue mb-4">
        <ArrowLeft size={15} /> Back
      </button>

      <PageHeader
        eyebrow={email.category}
        title={email.subject || '(no subject)'}
        description={`From ${email.sender} · ${email.date}`}
        actions={
          !email.isTrashed && (
            <button
              disabled={busy}
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-stamp-red px-3.5 py-2 text-sm font-semibold text-paper hover:bg-stamp-red/90 transition-colors disabled:opacity-40"
            >
              <Trash2 size={15} /> Move to trash
            </button>
          )
        }
      />

      <div className="flex flex-wrap items-center gap-2 mb-6">
        <StatusStamp status={email.analysis.status} size="md" />
        <span className="font-mono text-xs text-ink/45">score: {email.analysis.score} · {email.analysis.confidence} confidence</span>
        {email.isTrashed && (
          <span className="font-mono text-xs uppercase tracking-wider text-stamp-red/80">already trashed</span>
        )}
      </div>

      <div className="rounded-lg border border-ink/10 bg-white/60 p-5 shadow-card mb-5">
        <h2 className="font-display text-sm font-semibold text-ink mb-2">Snippet</h2>
        <p className="text-sm text-ink/70 leading-relaxed">{email.snippet || 'No preview available.'}</p>
      </div>
<div className="rounded-lg border border-ink/10 bg-white/60 p-5 shadow-card mb-5">
  <h2 className="font-display text-sm font-semibold text-ink mb-2">
    Email Content
  </h2>

  <div className="text-sm text-ink/70 whitespace-pre-wrap leading-relaxed max-h-[500px] overflow-y-auto">
    {email.body || "Full email body not available."}
  </div>
</div>
      {email.labels?.length > 0 && (
        <div className="rounded-lg border border-ink/10 bg-white/60 p-5 shadow-card mb-5">
          <h2 className="font-display text-sm font-semibold text-ink mb-3 flex items-center gap-1.5">
            <Tag size={14} /> Gmail labels
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {email.labels.map((label) => (
              <span key={label} className="rounded-full bg-ink/5 px-2.5 py-1 text-xs font-mono text-ink/65">
                {label}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-lg border border-ink/10 bg-white/60 p-5 shadow-card">
        <h2 className="font-display text-sm font-semibold text-ink mb-1">Why this score?</h2>
        <p className="text-xs text-ink/50 mb-3">
          Red bars push toward "safe to clear out". Sage bars protect the email from cleanup.
        </p>
        <div className="h-64">
  <ScoreBreakdownChart reasons={email.analysis.reasons} />
</div>

<div className="mt-6 border-t border-ink/10 pt-4">
  <h3 className="font-display text-sm font-semibold mb-3">
    Score Breakdown
  </h3>

  <div className="space-y-2">
    {email.analysis.reasons?.map((reason, index) => (
      <div
        key={index}
        className="flex justify-between items-center text-sm"
      >
        <span>{reason.type}</span>

        <span
          className={`font-semibold ${
            reason.points > 0
              ? "text-stamp-red"
              : "text-green-600"
          }`}
        >
          {reason.points > 0 ? "+" : ""}
          {reason.points}
        </span>
      </div>
    ))}
  </div>
</div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Trash this email?"
        description="It will be moved to Gmail trash."
        confirmLabel="Move to trash"
        danger
        onConfirm={handleTrash}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
