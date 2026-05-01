interface MetricCardProps {
  label: string
  value: string
  subtext?: string
  barValue?: number
  large?: boolean
}

export default function MetricCard({ label, value, subtext, barValue, large }: MetricCardProps) {
  return (
    <div className="metric-card">
      <div className="flex justify-between items-start gap-2 mb-2">
        <p className="text-xs text-neutral-500">{label}</p>
        {subtext && <p className="text-xs text-neutral-600">{subtext}</p>}
      </div>
      <p className={`font-bold text-white ${large ? 'text-2xl' : 'text-lg'}`}>{value}</p>
      {barValue !== undefined && (
        <div className="score-bar mt-2">
          <div
            className="score-bar-fill bg-emerald-500"
            style={{ width: `${barValue}%` }}
          />
        </div>
      )}
    </div>
  )
}
