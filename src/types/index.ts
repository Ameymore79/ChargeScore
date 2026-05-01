// ChargerScore — TypeScript types

export type Tier = 'TRUSTED' | 'RELIABLE' | 'MIXED' | 'RISKY' | 'UNCLEAR'
export type Confidence = 'LOW' | 'MEDIUM' | 'HIGH'
export type StationStatus = 'OPERATIONAL' | 'PLANNED' | 'UNKNOWN'

export interface Station {
  id: string
  external_id: string
  name: string
  operator: string | null
  area: string | null
  town: string | null
  city: string | null
  address: string | null
  lat: number
  lng: number
  usage: string
  status: StationStatus
  ac_connectors: number
  dc_connectors: number
  max_kw: number
  connector_types: string[]
  data_age_months: number | null
  last_verified: string | null
  data_source: string
  created_at: string
  updated_at: string
}

export interface StationScore {
  id: string
  station_id: string
  index: number
  tier: Tier
  coverage_score: number
  uptime_score: number
  confidence: Confidence
  score_version: string
  computed_at: string
}

export interface StationWithScore extends Station {
  score_index: number
  tier: Tier
  coverage_score: number
  uptime_score: number
  confidence: Confidence
  distance_km?: number
}

export interface AreaSummary {
  total_stations: number
  avg_index: number
  median_data_age: number
  tier_counts: Record<Tier, number>
  confidence_counts: Record<Confidence, number>
}

export interface TierConfig {
  label: string
  range: string
  description: string
  color: string
  bgColor: string
  borderColor: string
  dotColor: string
}

export const TIER_CONFIG: Record<Tier, TierConfig> = {
  TRUSTED: {
    label: 'Trusted',
    range: '80–100',
    description: 'Strong on public data. Good coverage and relatively fresh information.',
    color: 'text-emerald-700',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    dotColor: 'bg-emerald-500',
  },
  RELIABLE: {
    label: 'Reliable',
    range: '65–79',
    description: 'Generally solid. Some weaknesses but likely a good choice.',
    color: 'text-green-700',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    dotColor: 'bg-green-400',
  },
  MIXED: {
    label: 'Mixed',
    range: '50–64',
    description: 'Mixed signals. On paper it works but data quality is mediocre.',
    color: 'text-yellow-700',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200',
    dotColor: 'bg-yellow-400',
  },
  RISKY: {
    label: 'Risky',
    range: '35–49',
    description: 'Weak coverage or stale data. Treat with caution.',
    color: 'text-orange-700',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200',
    dotColor: 'bg-orange-400',
  },
  UNCLEAR: {
    label: 'Unclear',
    range: '0–34',
    description: 'Very sparse or outdated information.',
    color: 'text-red-700',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    dotColor: 'bg-red-400',
  },
}

export const CONFIDENCE_CONFIG: Record<Confidence, { label: string; color: string; bgColor: string }> = {
  HIGH: { label: 'High Confidence', color: 'text-emerald-700', bgColor: 'bg-emerald-100' },
  MEDIUM: { label: 'Medium Confidence', color: 'text-yellow-700', bgColor: 'bg-yellow-100' },
  LOW: { label: 'Low Confidence', color: 'text-red-700', bgColor: 'bg-red-100' },
}

export function getTierFromIndex(index: number): Tier {
  if (index >= 80) return 'TRUSTED'
  if (index >= 65) return 'RELIABLE'
  if (index >= 50) return 'MIXED'
  if (index >= 35) return 'RISKY'
  return 'UNCLEAR'
}

export function getConfidenceFromAge(ageMonths: number): Confidence {
  if (ageMonths <= 3) return 'HIGH'
  if (ageMonths <= 12) return 'MEDIUM'
  return 'LOW'
}
