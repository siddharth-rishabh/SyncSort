import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine, Cell } from 'recharts'

export default function ScoreBreakdownChart({ reasons }) {
  const data = (reasons || []).map((r) => ({ type: r.type, points: r.points }))

  if (data.length === 0) {
    return <div className="flex h-full items-center justify-center text-sm text-ink/40">No scoring signals fired for this email</div>
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 24, top: 4, bottom: 4 }}>
        <CartesianGrid horizontal={false} stroke="#161F2B0f" />
        <XAxis type="number" tick={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fill: '#161F2B80' }} />
        <YAxis
          type="category"
          dataKey="type"
          width={170}
          tick={{ fontFamily: 'Inter, sans-serif', fontSize: 12, fill: '#161F2B' }}
        />
        <ReferenceLine x={0} stroke="#161F2B33" />
        <Tooltip
          formatter={(value) => [`${value > 0 ? '+' : ''}${value} pts`, 'Score impact']}
          contentStyle={{ fontFamily: 'Inter, sans-serif', fontSize: 13, borderRadius: 8, border: '1px solid #161F2B1a' }}
        />
        <Bar dataKey="points" radius={[0, 4, 4, 0]} barSize={16}>
          {data.map((d, i) => (
            <Cell key={i} fill={d.points >= 0 ? '#C1432F' : '#4F7A5C'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
