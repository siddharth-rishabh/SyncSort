import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Users, ChevronRight } from 'lucide-react'
import { getSenderAnalysis } from '../api/emails.js'
import PageHeader from '../components/layout/PageHeader.jsx'
import LoadingState from '../components/common/LoadingState.jsx'
import ErrorState from '../components/common/ErrorState.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import SenderStackedBarChart from '../components/charts/SenderStackedBarChart.jsx'

export default function SenderAnalysis() {
  const navigate = useNavigate()
  const [senders, setSenders] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getSenderAnalysis()
      setSenders(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load sender analysis.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(
    () => senders.filter((s) => s.sender.toLowerCase().includes(query.toLowerCase())),
    [senders, query]
  )

  if (loading) return <LoadingState label="Loading senders" />
  if (error) return <ErrorState message={error} onRetry={load} />

  return (
    <div className="animate-fadeIn">
      <PageHeader
        eyebrow="By sender"
        title="Sender analysis"
        description="Every sender in your inbox, broken down by how their emails scored."
      />

      {senders.length === 0 ? (
        <EmptyState icon={Users} title="No senders yet" description="Sync your inbox from the Dashboard to see sender data here." />
      ) : (
        <>
          <div className="rounded-lg border border-ink/10 bg-white/60 p-5 shadow-card mb-6">
            <h2 className="font-display text-sm font-semibold text-ink mb-1">Top senders by candidate count</h2>
            <p className="text-xs text-ink/50 mb-3">Senders whose emails most often score as safe to clear out.</p>
            <div className="h-72">
              <SenderStackedBarChart senders={senders} />
            </div>
          </div>

          <div className="relative mb-4 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/35" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by sender domain…"
              className="w-full rounded-md border border-ink/15 bg-white py-2 pl-9 pr-3 text-sm focus:border-stamp-blue outline-none"
            />
          </div>

          <div className="rounded-lg border border-ink/10 bg-white/60 shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wider text-ink/40 font-mono border-b border-ink/10">
                    <th className="px-5 py-3 font-medium">Sender</th>
                    <th className="px-5 py-3 font-medium text-right">Total</th>
                    <th className="px-5 py-3 font-medium text-right">Candidate</th>
                    <th className="px-5 py-3 font-medium text-right">Review</th>
                    <th className="px-5 py-3 font-medium text-right">Safe</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s) => (
                    <tr
                      key={s.sender}
                      onClick={() => navigate(`/senders/${encodeURIComponent(s.sender)}`)}
                      className="border-b border-ink/5 last:border-0 hover:bg-ink/[0.03] cursor-pointer transition-colors"
                    >
                      <td className="px-5 py-3 text-ink/85 font-medium">{s.sender}</td>
                      <td className="px-5 py-3 text-right font-mono text-ink/60">{s.totalEmails}</td>
                      <td className="px-5 py-3 text-right font-mono text-stamp-red">{s.candidate}</td>
                      <td className="px-5 py-3 text-right font-mono text-stamp-amber">{s.review}</td>
                      <td className="px-5 py-3 text-right font-mono text-stamp-sage">{s.safe}</td>
                      <td className="px-5 py-3 text-right text-ink/30">
                        <ChevronRight size={16} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filtered.length === 0 && <p className="text-center text-sm text-ink/50 py-10">No senders match "{query}"</p>}
          </div>
        </>
      )}
    </div>
  )
}
