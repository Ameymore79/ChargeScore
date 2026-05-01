import { Tier, TIER_CONFIG } from '@/types'

interface ScoreChipProps {
  index: number
  tier: Tier
  compact?: boolean
}

export default function ScoreChip({ index, tier, compact }: ScoreChipProps) {
  const config = TIER_CONFIG[tier]
  return (
    <div className={`chip shrink-0 ${config.bgColor} border ${config.borderColor}`}>
      <span className={`font-bold ${config.color} ${compact ? 'text-xs' : 'text-sm'}`}>
        {config.label}
      </span>
      <span className={`${config.color} opacity-60 ${compact ? 'text-xs' : 'text-sm'}`}>
        {index}
      </span>
    </div>
  )
}
