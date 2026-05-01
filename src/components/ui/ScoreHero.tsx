import { Tier, TierConfig, Confidence } from '@/types'

interface ScoreHeroProps {
  index: number
  tier: Tier
  tierConfig: TierConfig
  coverageScore: number
  uptimeScore: number
  confidence: Confidence
  confConfig: { label: string; color: string; bgColor: string }
}

export default function ScoreHero({
  index,
  tier,
  tierConfig,
  coverageScore,
  uptimeScore,
  confidence,
  confConfig,
}: ScoreHeroProps) {
  return (
    <div className={`${tierConfig.bgColor} border ${tierConfig.borderColor} rounded-2xl p-6`}>
      <div className="mb-6 text-center">
        <div className={`text-5xl font-bold ${tierConfig.color} mb-2`}>{index}</div>
        <div className={`text-sm font-semibold ${tierConfig.color} mb-1`}>{tierConfig.label}</div>
        <div className="text-xs text-neutral-500">{tierConfig.description}</div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-white/5 rounded-xl p-3">
          <p className="text-xs text-neutral-500 mb-1">Coverage</p>
          <p className="text-lg font-bold text-white">{coverageScore}</p>
          <div className="score-bar mt-2">
            <div
              className="score-bar-fill bg-emerald-500"
              style={{ width: `${coverageScore}%` }}
            />
          </div>
        </div>
        <div className="bg-white/5 rounded-xl p-3">
          <p className="text-xs text-neutral-500 mb-1">Availability</p>
          <p className="text-lg font-bold text-white">{uptimeScore}</p>
          <div className="score-bar mt-2">
            <div
              className="score-bar-fill bg-emerald-500"
              style={{ width: `${uptimeScore}%` }}
            />
          </div>
        </div>
      </div>

      <div className={`${confConfig.bgColor} rounded-lg px-3 py-2 text-center`}>
        <p className={`text-xs font-medium ${confConfig.color}`}>{confConfig.label}</p>
      </div>
    </div>
  )
}
