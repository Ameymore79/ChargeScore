// ChargerScore — Scoring Module v1.0
// Matches logic used in the Master Data Bank Excel

import { Tier, Confidence, getTierFromIndex, getConfidenceFromAge } from '@/types'

interface ScoringInput {
  ac_connectors: number
  dc_connectors: number
  max_kw: number
  open_24h: boolean
  operator: string
  data_age_months: number
  payment_modes?: number
}

interface ScoreOutput {
  index: number
  tier: Tier
  coverage_score: number
  uptime_score: number
  confidence: Confidence
}

// ── COVERAGE SCORE ────────────────────────────────────────────────────────────
// "How well-served is this site on paper?"
export function computeCoverageScore(input: ScoringInput): number {
  let score = 0
  const totalConnectors = input.ac_connectors + input.dc_connectors

  // Connector count (max 25)
  score += Math.min(totalConnectors * 3, 25)

  // DC presence (max 25)
  if (input.dc_connectors >= 2) score += 25
  else if (input.dc_connectors === 1) score += 15

  // Max power level (max 25)
  if (input.max_kw >= 100) score += 25
  else if (input.max_kw >= 50) score += 20
  else if (input.max_kw >= 22) score += 12
  else if (input.max_kw >= 7) score += 6

  // 24h access (max 15)
  if (input.open_24h) score += 15

  // Payment flexibility (max 10)
  const modes = input.payment_modes ?? 2
  score += Math.min(modes * 3, 10)

  return Math.min(Math.round(score), 100)
}

// ── UPTIME SCORE ─────────────────────────────────────────────────────────────
// "Proxy for reported availability"
export function computeUptimeScore(input: ScoringInput): number {
  const operatorScores: Record<string, number> = {
    chargezone: 15, statiq: 14, 'tata power': 12,
    'jio bp': 13, sunfuel: 10, eesl: 5,
    terra: 9, powerbank: 9, ather: 11,
    bolt: 11, kazam: 10, 'charge+': 10,
    zeon: 10, fortum: 11, delta: 10,
    exicom: 9, magenta: 10,
  }

  let score = 60
  const opLower = (input.operator || '').toLowerCase()
  const match = Object.entries(operatorScores).find(([k]) => opLower.includes(k))
  score += match ? match[1] : 4

  // Data freshness
  if (input.data_age_months <= 2) score += 10
  else if (input.data_age_months <= 5) score += 5
  else if (input.data_age_months > 12) score -= 10

  // 24h access
  if (input.open_24h) score += 5

  return Math.min(Math.max(Math.round(score), 0), 100)
}

// ── MAIN SCORING FUNCTION ─────────────────────────────────────────────────────
export function computeScore(input: ScoringInput): ScoreOutput {
  const coverage_score = computeCoverageScore(input)
  const uptime_score = computeUptimeScore(input)
  const index = Math.round(coverage_score * 0.5 + uptime_score * 0.5)
  const tier = getTierFromIndex(index)
  const confidence = getConfidenceFromAge(input.data_age_months)

  return { index, tier, coverage_score, uptime_score, confidence }
}

// ── SCORE EXPLANATION ─────────────────────────────────────────────────────────
export function explainScore(station: {
  name: string
  tier: Tier
  index: number
  coverage_score: number
  uptime_score: number
  confidence: Confidence
  dc_connectors: number
  max_kw: number
  data_age_months: number | null
}): string[] {
  const bullets: string[] = []

  if (station.coverage_score >= 70) {
    bullets.push(`Good on-paper setup — ${station.dc_connectors > 0 ? 'has DC fast charging' : 'AC charging available'} up to ${station.max_kw}kW.`)
  } else if (station.dc_connectors === 0) {
    bullets.push('AC-only station — no fast charging available at this site.')
  } else {
    bullets.push(`Limited coverage — ${station.dc_connectors} DC connector(s), max ${station.max_kw}kW.`)
  }

  if (station.uptime_score >= 70) {
    bullets.push('Operated by a network with a generally strong reliability track record.')
  } else if (station.uptime_score < 50) {
    bullets.push('Operated by a network with limited public reliability data.')
  }

  const age = station.data_age_months ?? 99
  if (age <= 3) {
    bullets.push('Data is recent — verified within the last 3 months.')
  } else if (age <= 12) {
    bullets.push(`Data is ${Math.round(age)} months old — may not reflect current status.`)
  } else {
    bullets.push(`Data is ${Math.round(age)} months old — treat with caution. Verify before visiting.`)
  }

  return bullets
}
