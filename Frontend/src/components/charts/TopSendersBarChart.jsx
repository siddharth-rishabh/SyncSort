import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

function truncate(str, n = 22) {
  if (!str) return str
  return str.length > n ? `${str.slice(0, n - 1)}…` : str
}

export default function TopSendersBarChart({ senders }) {
  const data = [...(senders || [])]
    .sort((a, b) => b.totalEmails - a.totalEmails)
    .slice(0, 8)
    .map((s) => ({ sender: s.sender, count: s.totalEmails }))
    .reverse()

  if (data.length === 0) {
    return <div className="flex h-full items-center justify-center text-sm text-ink/40">No emails synced yet</div>
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16, top: 4, bottom: 4 }}>
        <CartesianGrid horizontal={false} stroke="#161F2B0f" />
        <XAxis type="number" tick={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fill: '#161F2B80' }} allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="sender"
          width={150}
          tickFormatter={(v) => truncate(v)}
          tick={{ fontFamily: 'Inter, sans-serif', fontSize: 12, fill: '#161F2B' }}
        />
        <Tooltip
          formatter={(value) => [`${value} emails`, 'Volume']}
          contentStyle={{ fontFamily: 'Inter, sans-serif', fontSize: 13, borderRadius: 8, border: '1px solid #161F2B1a' }}
        />
        <Bar dataKey="count" fill="#2F5DA6" radius={[0, 4, 4, 0]} barSize={16} />
      </BarChart>
    </ResponsiveContainer>
  )
}
