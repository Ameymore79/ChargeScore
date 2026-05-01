import { createClient } from '@supabase/supabase-js'
import { TIER_CONFIG, Tier } from '@/types'
import BackButton from '@/components/ui/BackButton'
import MetricCard from '@/components/ui/MetricCard'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!
)

const DEFAULT_LAT = 28.6315
const DEFAULT_LNG = 77.2167
const DEFAULT_RADIUS = 30

export default async function AreaPage({
  searchParams,
}: {
  searchParams: { lat?: string; lng?: string; radius_km?: string }
}) {
  const lat = parseFloat(searchParams.lat || String(DEFAULT_LAT))
  const lng = parseFloat(searchParams.lng || String(DEFAULT_LNG))
  const radius = parseFloat(searchParams.radius_km || String(DEFAULT_RADIUS))

  const { data: summary, error } = await supabase.rpc('get_area_summary', {
    center_lat: lat,
    center_lng: lng,
    radius_km: radius,
  })

  const tierOrder: Tier[] = ['TRUSTED', 'RELIABLE', 'MIXED', 'RISKY', 'UNCLEAR']

  return (
    <div className="flex flex-col h-full bg-neutral-950 overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-neutral-950/95 backdrop-blur-sm 
                      border-b border-neutral-900 px-4 py-3 flex items-center gap-3">
        <BackButton />
        <div>
          <h1 className="text-sm font-semibold text-white">Connaught Place · {radius}km</h1>
          <p className="text-xs text-neutral-500">
            {summary?.total_stations ?? '—'} stations · public data only
          </p>
        </div>
      </div>

      <div className="flex-1 px-4 pb-8 space-y-4 pt-4">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-3">
          <MetricCard
            label="Avg ChargerScore"
            value={summary?.avg_index ? `${Math.round(summary.avg_index)}/100` : '—'}
            subtext="Area average"
            barValue={summary?.avg_index ?? 0}
            large
          />
          <MetricCard
            label="Total Stations"
            value={String(summary?.total_stations ?? '—')}
            subtext={`${radius}km radius`}
          />
          <MetricCard
            label="Median Data Age"
            value={summary?.median_data_age ? `${Math.round(summary.median_data_age)}mo` : '—'}
            subtext="Freshness indicator"
          />
          <MetricCard
            label="High Confidence"
            value={summary?.confidence_counts?.HIGH ? String(summary.confidence_counts.HIGH) : '0'}
            subtext="Fresh data stations"
          />
        </div>

        {/* Tier Distribution */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4">
          <h2 className="text-xs font-semibold text-neutral-400 uppercase tracking-wide mb-4">
            Score Distribution
          </h2>
          <div className="space-y-3">
            {tierOrder.map((tier) => {
              const config = TIER_CONFIG[tier]
              const count = summary?.tier_counts?.[tier] ?? 0
              const total = summary?.total_stations ?? 1
              const pct = Math.round((count / total) * 100)

              return (
                <div key={tier} className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${config.dotColor} shrink-0`} />
                  <span className="text-xs text-neutral-400 w-16 shrink-0">{config.label}</span>
                  <div className="flex-1 h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${config.dotColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-xs text-neutral-400 w-8 text-right shrink-0">{count}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* AI Explanation Block (placeholder) */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4">
          <h2 className="text-xs font-semibold text-neutral-400 uppercase tracking-wide mb-3">
            Area Intelligence
          </h2>
          <p className="text-sm text-neutral-400 mb-4">
            Get an AI-generated explanation of charging reliability in this area.
          </p>
          <button
            className="w-full py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 
                       text-emerald-400 text-sm font-medium active:bg-emerald-500/20 
                       transition-colors"
          >
            ⚡ Explain this area
          </button>
          <p className="text-xs text-neutral-600 text-center mt-3">
            AI explanations coming in the next release.
          </p>
        </div>

        {/* Data Note */}
        <p className="text-xs text-neutral-600 text-center">
          Scores based on public/open data only. Does not reflect real-world charge success.
        </p>
      </div>
    </div>
  )
}
