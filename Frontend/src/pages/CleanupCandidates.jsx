import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldAlert, Trash2, Eye } from 'lucide-react'
import { getCleanupCandidates, trashSender } from '../api/emails.js'
import { useToast } from '../context/ToastContext.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import LoadingState from '../components/common/LoadingState.jsx'
import ErrorState from '../components/common/ErrorState.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import ConfirmDialog from '../components/common/ConfirmDialog.jsx'

function scoreColor(score) {
  if (score >= 85) return 'text-stamp-red'
  if (score >= 80) return 'text-stamp-amber'
  return 'text-ink/70'
}

export default function CleanupCandidates() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [candidates, setCandidates] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [busySender, setBusySender] = useState(null)
  const [target, setTarget] = useState(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getCleanupCandidates()
      setCandidates(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load cleanup candidates.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleTrash = async () => {
    const sender = target
    setTarget(null)
    setBusySender(sender)
    try {
      const res = await trashSender(sender)
      showToast(`Moved ${res.trashedCount} emails from ${sender} to trash.`, 'success')
      await load()
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not trash this sender.', 'error')
    } finally {
      setBusySender(null)
    }
  }

  if (loading) return <LoadingState label="Loading candidates" />
  if (error) return <ErrorState message={error} onRetry={load} />

  return (
    <div className="animate-fadeIn">
      <PageHeader
        eyebrow="Known offenders"
        title="Cleanup candidates"
        description="Senders flagged ahead of time as low-value mail — promotions, job-board digests, listing alerts."
      />

      {candidates.length === 0 ? (
        <EmptyState
          icon={ShieldAlert}
          title="Nothing flagged"
          description="None of your synced senders matched the known cleanup list right now."
        />
      ) : (
        <div className="rounded-lg border border-ink/10 bg-white/60 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-ink/40 font-mono border-b border-ink/10">
                  <th className="px-5 py-3 font-medium">Sender</th>
                  <th className="px-5 py-3 font-medium text-right">Emails</th>
                  <th className="px-5 py-3 font-medium text-right">Garbage score</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {candidates.map((c) => (
                  <tr key={c.sender} className="border-b border-ink/5 last:border-0 hover:bg-ink/[0.03] transition-colors">
                    <td className="px-5 py-3 text-ink/85 font-medium">{c.sender}</td>
                    <td className="px-5 py-3 text-right font-mono text-ink/60">{c.count}</td>
                    <td className={`px-5 py-3 text-right font-mono font-semibold ${scoreColor(c.garbageScore)}`}>{c.garbageScore}</td>
                  <td className="px-5 py-3 text-right">
  <div className="flex justify-end gap-2">

    <button
      onClick={() =>
        navigate(
          `/senders/${encodeURIComponent(
            c.sender
          )}`
        )
      }
      className="inline-flex items-center gap-1.5 rounded-md border border-ink/15 px-2.5 py-1.5 text-xs font-medium text-ink hover:border-sky-500 hover:text-sky-600 transition-colors"
    >
      <Eye size={13} />
      View Emails
    </button>

    <button
      disabled={busySender === c.sender}
      onClick={() => setTarget(c.sender)}
      className="inline-flex items-center gap-1.5 rounded-md border border-ink/15 px-2.5 py-1.5 text-xs font-medium text-ink hover:border-stamp-red hover:text-stamp-red transition-colors disabled:opacity-40"
    >
      <Trash2 size={13} />
      Trash All
    </button>

  </div>
</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title={`Trash all emails from ${target}?`}
        description="These will be moved to Gmail trash."
        confirmLabel="Trash all"
        danger
        onConfirm={handleTrash}
        onCancel={() => setTarget(null)}
      />
    </div>
  )
}
