import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { ArrowLeft, Trash2, Mail } from 'lucide-react'
import { getSenderReview, trashSelected, trashSender } from '../api/emails.js'
import { useToast } from '../context/ToastContext.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import LoadingState from '../components/common/LoadingState.jsx'
import ErrorState from '../components/common/ErrorState.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import StatusStamp from '../components/common/StatusStamp.jsx'
import ConfirmDialog from '../components/common/ConfirmDialog.jsx'

export default function SenderReview() {
  const { sender } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [emails, setEmails] = useState([])
  const [selected, setSelected] = useState(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [confirmAll, setConfirmAll] = useState(false)
  const [confirmSelected, setConfirmSelected] = useState(false)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getSenderReview(sender)
      setEmails(data)
      setSelected(new Set())
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load emails for this sender.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sender])

  const allSelected = emails.length > 0 && selected.size === emails.length

  const toggleAll = () => {
    setSelected(allSelected ? new Set() : new Set(emails.map((e) => e._id)))
  }

  const toggleOne = (id) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleTrashSelected = async () => {
    setConfirmSelected(false)
    setBusy(true)
    try {
      await trashSelected(Array.from(selected))
      showToast(`Moved ${selected.size} email${selected.size === 1 ? '' : 's'} to trash.`, 'success')
      await load()
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not trash selected emails.', 'error')
    } finally {
      setBusy(false)
    }
  }

  const handleTrashAll = async () => {
    setConfirmAll(false)
    setBusy(true)
    try {
      const res = await trashSender(sender)
      showToast(`Moved ${res.trashedCount} emails from ${sender} to trash.`, 'success')
      navigate('/senders')
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not trash this sender.', 'error')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <LoadingState label="Loading emails" />
  if (error) return <ErrorState message={error} onRetry={load} />

 return (
  <div className="animate-fadeIn">
    <Link
      to="/senders"
      className="inline-flex items-center gap-1 text-sm font-medium text-ink/55 hover:text-stamp-blue mb-4"
    >
      <ArrowLeft size={15} /> All senders
    </Link>

    <PageHeader
      eyebrow="Sender"
      title={sender}
      description={`${emails.length} email${
        emails.length === 1 ? "" : "s"
      } from this sender, newest first.`}
      actions={
        <>
          <button
            disabled={selected.size === 0 || busy}
            onClick={() => setConfirmSelected(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-ink/15 bg-white px-3.5 py-2 text-sm font-medium text-ink hover:border-stamp-red hover:text-stamp-red transition-colors disabled:opacity-40"
          >
            <Trash2 size={15} />
            Trash selected ({selected.size})
          </button>

          <button
            disabled={busy || emails.length === 0}
            onClick={() => setConfirmAll(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-stamp-red px-3.5 py-2 text-sm font-semibold text-paper hover:bg-stamp-red/90 transition-colors disabled:opacity-40"
          >
            <Trash2 size={15} />
            Trash all from sender
          </button>
        </>
      }
    />

    {emails.length === 0 ? (
      <EmptyState
        icon={Mail}
        title="Nothing here"
        description="This sender has no emails left to review."
      />
    ) : (
      <>
        <div className="grid gap-4 sm:grid-cols-3 mb-6">
          <div className="rounded-lg border border-ink/10 bg-white/60 p-4">
            <div className="text-xs text-ink/50">Total Emails</div>
            <div className="text-2xl font-bold">
              {emails.length}
            </div>
          </div>

          <div className="rounded-lg border border-ink/10 bg-white/60 p-4">
            <div className="text-xs text-ink/50">
              Candidate Emails
            </div>
            <div className="text-2xl font-bold text-stamp-red">
              {
                emails.filter(
                  (e) =>
                    e.analysis.status ===
                    "candidate"
                ).length
              }
            </div>
          </div>

          <div className="rounded-lg border border-ink/10 bg-white/60 p-4">
            <div className="text-xs text-ink/50">
              Review Emails
            </div>
            <div className="text-2xl font-bold text-stamp-amber">
              {
                emails.filter(
                  (e) =>
                    e.analysis.status ===
                    "review"
                ).length
              }
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-ink/10 bg-white/60 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-ink/40 font-mono border-b border-ink/10">
                  <th className="px-4 py-3 w-10">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleAll}
                      className="accent-stamp-blue"
                    />
                  </th>

                  <th className="px-2 py-3 font-medium">
                    Subject
                  </th>

                  <th className="px-2 py-3 font-medium hidden sm:table-cell">
                    Date
                  </th>

                  <th className="px-2 py-3 font-medium">
                    Reason
                  </th>

                  <th className="px-2 py-3 font-medium text-right">
                    Score
                  </th>

                  <th className="px-4 py-3 font-medium text-right">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {emails.map((email) => (
                  <tr
                    key={email._id}
                    className="border-b border-ink/5 last:border-0 hover:bg-ink/[0.03] transition-colors"
                  >
                    <td
                      className="px-4 py-3"
                      onClick={(e) =>
                        e.stopPropagation()
                      }
                    >
                      <input
                        type="checkbox"
                        checked={selected.has(
                          email._id
                        )}
                        onChange={() =>
                          toggleOne(email._id)
                        }
                        className="accent-stamp-blue"
                      />
                    </td>

                    <td
                      className="px-2 py-3 max-w-[260px] truncate text-ink/85 cursor-pointer"
                      onClick={() =>
                        navigate(
                          `/emails/${email._id}`
                        )
                      }
                    >
                      {email.subject ||
                        "(no subject)"}
                    </td>

                    <td className="px-2 py-3 text-ink/50 hidden sm:table-cell whitespace-nowrap">
                      {email.date}
                    </td>

                    <td className="px-2 py-3 text-xs text-ink/55">
                      {email.analysis.reasons?.[0]
                        ?.type || "-"}
                    </td>

                    <td
                      className="px-2 py-3 text-right font-mono text-ink/70 cursor-pointer"
                      onClick={() =>
                        navigate(
                          `/emails/${email._id}`
                        )
                      }
                    >
                      {email.analysis.score}
                    </td>

                    <td className="px-4 py-3 text-right">
                      <StatusStamp
                        status={
                          email.analysis.status
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </>
    )}

    <ConfirmDialog
      open={confirmSelected}
      title="Trash selected emails?"
      description={`${selected.size} email${
        selected.size === 1 ? "" : "s"
      } will be moved to Gmail trash. This can be undone from Gmail directly.`}
      confirmLabel="Trash selected"
      danger
      onConfirm={handleTrashSelected}
      onCancel={() =>
        setConfirmSelected(false)
      }
    />

    <ConfirmDialog
      open={confirmAll}
      title={`Trash all emails from ${sender}?`}
      description={`All ${emails.length} emails from this sender will be moved to Gmail trash.`}
      confirmLabel="Trash all"
      danger
      onConfirm={handleTrashAll}
      onCancel={() => setConfirmAll(false)}
    />
  </div>
)
}