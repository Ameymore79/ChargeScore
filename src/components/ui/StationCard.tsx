import Link from 'next/link'
import { StationWithScore } from '@/types'
import ScoreChip from './ScoreChip'

interface StationCardProps {
  station: StationWithScore
  compact?: boolean
  href?: string
}

export default function StationCard({ station, compact, href }: StationCardProps) {
  const content = (
    <div className={`station-card ${compact ? 'p-3' : 'p-4'}`}>
      <div className="flex justify-between items-start gap-2 mb-2">
        <div className="min-w-0 flex-1">
          <h3 className={`font-semibold text-white truncate ${compact ? 'text-sm' : 'text-base'}`}>
            {station.name}
          </h3>
          <p className={`text-neutral-500 truncate ${compact ? 'text-xs' : 'text-sm'}`}>
            {station.operator} · {station.city}
          </p>
        </div>
        <ScoreChip index={station.score_index} tier={station.tier} compact={compact} />
      </div>
      {!compact && (
        <div className="flex gap-2 text-xs text-neutral-400 mb-2">
          {station.dc_connectors > 0 && <span>⚡ {station.dc_connectors} DC</span>}
          {station.max_kw > 0 && <span>{station.max_kw}kW</span>}
        </div>
      )}
    </div>
  )

  if (href) {
    return <Link href={href}>{content}</Link>
  }
  return content
}
