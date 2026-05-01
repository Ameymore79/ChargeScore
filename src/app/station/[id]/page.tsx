import { notFound } from 'next/navigation'
import { createClient } from '@supabase/supabase-js'
import { TIER_CONFIG, CONFIDENCE_CONFIG } from '@/types'
import { explainScore } from '@/lib/scoring'
import BackButton from '@/components/ui/BackButton'
import ScoreHero from '@/components/ui/ScoreHero'
import MetricCard from '@/components/ui/MetricCard'

// Server-side Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!
)

export default async function StationDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const { data: station, error } = await supabase
    .from('stations')
    .select(`
      *,
      station_scores (
        index, tier, coverage_score, uptime_score, confidence, computed_at
      )
    `)
    .eq('id', params.id)
    .single()

  if (error || !station) notFound()

  const score = station.station_scores?.[0]
  const tierConfig = score ? TIER_CONFIG[score.tier as keyof typeof TIER_CONFIG] : null
  const confConfig = score ? CONFIDENCE_CONFIG[score.confidence as keyof typeof CONFIDENCE_CONFIG] : null

  const bullets = score
    ? explainScore({
        name: station.name,
        tier: score.tier,
        index: score.index,
        coverage_score: score.coverage_score,
        uptime_score: score.uptime_score,
        confidence: score.confidence,
        dc_connectors: station.dc_connectors,
        max_kw: station.max_kw,
        data_age_months: station.data_age_months,
      })
    : []

  const lastVerified = station.last_verified
    ? new Date(station.last_verified).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric',
      })
    : 'Unknown'

  return (
    <div className="flex flex-col h-full bg-neutral-950 overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-neutral-950/95 backdrop-blur-sm 
                      border-b border-neutral-900 px-4 py-3 flex items-center gap-3">
        <BackButton />
        <div className="min-w-0">
          <h1 className="text-sm font-semibold text-white truncate">{station.name}</h1>
          <p className="text-xs text-neutral-500 truncate">{station.city} · {station.operator}</p>
        </div>
      </div>

      <div className="flex-1 px-4 pb-8 space-y-4 pt-4">
        {/* Score Hero */}
        {score && tierConfig && (
          <ScoreHero
            index={score.index}
            tier={score.tier}
            tierConfig={tierConfig}
            coverageScore={score.coverage_score}
            uptimeScore={score.uptime_score}
            confidence={score.confidence}
            confConfig={confConfig!}
          />
        )}

        {/* What This Means */}
        {bullets.length > 0 && (
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4">
            <h2 className="text-xs font-semibold text-neutral-400 uppercase tracking-wide mb-3">
              What this means
            </h2>
            <ul className="space-y-2">
              {bullets.map((bullet, i) => (
                <li key={i} className="flex gap-2 text-sm text-neutral-300">
                  <span className="text-emerald-500 mt-0.5 shrink-0">→</span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Supporting Metrics */}
        {score && (
          <div className="grid grid-cols-2 gap-3">
            <MetricCard
              label="Coverage Score"
              value={`${score.coverage_score}/100`}
              subtext="On-paper setup quality"
              barValue={score.coverage_score}
            />
            <MetricCard
              label="Uptime Score"
              value={`${score.uptime_score}/100`}
              subtext="Availability proxy"
              barValue={score.uptime_score}
            />
          </div>
        )}

        {/* Hardware & Access */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4">
          <h2 className="text-xs font-semibold text-neutral-400 uppercase tracking-wide mb-3">
            Hardware & Access
          </h2>
          <div className="space-y-3">
            <DetailRow label="AC Connectors" value={`${station.ac_connectors}`} />
            <DetailRow label="DC Connectors" value={`${station.dc_connectors}`} />
            <DetailRow label="Max Power" value={`${station.max_kw} kW`} />
            {station.connector_types?.length > 0 && (
              <DetailRow label="Types" value={station.connector_types.join(', ')} />
            )}
            <DetailRow label="Usage" value={station.usage || 'Public'} />
            <DetailRow label="Status" value={station.status || 'Unknown'} />
            {station.address && (
              <DetailRow label="Address" value={station.address} />
            )}
          </div>
        </div>

        {/* Data Note */}
        <p className="text-xs text-neutral-600 text-center pb-2">
          Based on public/open data only. Actual experience may differ.{' '}
          Last updated: {lastVerified}.
        </p>
      </div>
    </div>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-start gap-4">
      <span className="text-xs text-neutral-500 shrink-0">{label}</span>
      <span className="text-xs text-neutral-200 text-right">{value}</span>
    </div>
  )
}
