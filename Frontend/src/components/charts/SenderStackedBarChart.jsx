import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts'

function truncate(str, n = 16) {
  if (!str) return str
  return str.length > n ? `${str.slice(0, n - 1)}…` : str
}

export default function SenderStackedBarChart({ senders }) {
  const data = [...(senders || [])]
    .sort((a, b) => b.candidate - a.candidate)
    .slice(0, 8)
    .map((s) => ({ sender: truncate(s.sender), full: s.sender, candidate: s.candidate, review: s.review, safe: s.safe }))

  if (data.length === 0) {
    return <div className="flex h-full items-center justify-center text-sm text-ink/40">No data yet</div>
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ left: 0, right: 8, top: 4, bottom: 4 }}>
        <CartesianGrid vertical={false} stroke="#161F2B0f" />
        <XAxis dataKey="sender" tick={{ fontFamily: 'Inter, sans-serif', fontSize: 11, fill: '#161F2B99' }} interval={0} angle={-20} textAnchor="end" height={55} />
        <YAxis tick={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fill: '#161F2B80' }} allowDecimals={false} />
        <Tooltip
          labelFormatter={(_, payload) => payload?.[0]?.payload?.full || ''}
          contentStyle={{ fontFamily: 'Inter, sans-serif', fontSize: 13, borderRadius: 8, border: '1px solid #161F2B1a' }}
        />
        <Legend wrapperStyle={{ fontFamily: 'Inter, sans-serif', fontSize: 12 }} />
        <Bar dataKey="candidate" name="Candidate" stackId="a" fill="#C1432F" radius={[3, 3, 0, 0]} />
        <Bar dataKey="review" name="Review" stackId="a" fill="#D98E2B" />
        <Bar dataKey="safe" name="Safe" stackId="a" fill="#4F7A5C" radius={[0, 0, 3, 3]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
