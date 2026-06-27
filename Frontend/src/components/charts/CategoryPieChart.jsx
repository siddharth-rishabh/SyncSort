import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const PALETTE = ['#2F5DA6', '#C1432F', '#D98E2B', '#4F7A5C', '#7A5C9E', '#8C8268']

export default function CategoryPieChart({ categories }) {
  const data = Object.entries(categories || {})
    .map(([name, value]) => ({ name, value }))
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value)

  if (data.length === 0) {
    return <div className="flex h-full items-center justify-center text-sm text-ink/40">No emails synced yet</div>
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" outerRadius="80%" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          labelLine={false}>
          {data.map((d, i) => (
            <Cell key={d.name} fill={PALETTE[i % PALETTE.length]} stroke="#F7F4EC" strokeWidth={2} />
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
