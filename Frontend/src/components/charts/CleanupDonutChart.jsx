import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const COLORS = { candidate: '#C1432F', review: '#D98E2B', safe: '#4F7A5C' }
const LABELS = { candidate: 'Candidates', review: 'Needs review', safe: 'Safe' }

export default function CleanupDonutChart({ summary }) {
  const data = ['candidate', 'review', 'safe']
    .map((key) => ({ key, name: LABELS[key], value: summary?.[key] || 0 }))
    .filter((d) => d.value > 0)

  if (data.length === 0) {
    return <div className="flex h-full items-center justify-center text-sm text-ink/40">No emails synced yet</div>
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="85%" paddingAngle={3}>
          {data.map((d) => (
            <Cell key={d.key} fill={COLORS[d.key]} stroke="#F7F4EC" strokeWidth={2} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value, name) => [`${value} emails`, name]}
          contentStyle={{ fontFamily: 'Inter, sans-serif', fontSize: 13, borderRadius: 8, border: '1px solid #161F2B1a' }}
        />
        <Legend
          iconType="circle"
          formatter={(value) => <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#161F2B' }}>{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
