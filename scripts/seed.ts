#!/usr/bin/env node
// ChargerScore — Seed Script
// Loads pan-India OCM station data into Supabase
// Run: npx tsx scripts/seed.ts
import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })
import { createClient } from '@supabase/supabase-js'
import { parse } from 'csv-parse/sync'
import { readFileSync } from 'fs'
import { resolve } from 'path'
import { computeScore } from '../src/lib/scoring'
import { getTierFromIndex, getConfidenceFromAge } from '../src/types'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_SECRET = process.env.SUPABASE_SECRET_KEY!

if (!SUPABASE_URL || !SUPABASE_SECRET) {
  console.error('❌ Missing env vars: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY required')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SECRET)

async function seed() {
  console.log('🌱 ChargerScore — Seeding database...\n')

  // Load CSV
  const csvPath = resolve(__dirname, '../data/pan_india_scored.csv')
  const raw = readFileSync(csvPath, 'utf-8')
  const records = parse(raw, { columns: true, skip_empty_lines: true })

  console.log(`📊 Loaded ${records.length} stations from CSV\n`)

  let inserted = 0
  let scored = 0
  let errors = 0

  for (const row of records) {
    try {
      // ── Upsert station ──────────────────────────────────────────────────────
      const stationData = {
        external_id:      row['Station ID'],
        name:             row['Station Name'],
        operator:         row['Operator'] || null,
        area:             row['Town/Area'] || null,
        town:             row['Town/Area'] || null,
        city:             row['City'],
        address:          row['Address'] || null,
        lat:              parseFloat(row['Latitude']),
        lng:              parseFloat(row['Longitude']),
        usage:            'PUBLIC',
        status:           row['Operational'] === 'Yes' ? 'OPERATIONAL' : 'UNKNOWN',
        ac_connectors:    parseInt(row['AC Connectors']) || 0,
        dc_connectors:    parseInt(row['DC Connectors']) || 0,
        max_kw:           parseFloat(row['Max Power (kW)']) || 0,
        connector_types:  row['Connector Types']
                            ? row['Connector Types'].split(',').map((s: string) => s.trim())
                            : [],
        data_age_months:  parseFloat(row['Data Age (mo)']) || null,
        last_verified:    row['Last Verified'] && row['Last Verified'] !== 'Not recorded'
                            ? new Date(row['Last Verified']).toISOString()
                            : null,
        data_source:      row['Data Source'] || 'Open Charge Map',
      }

      const { data: station, error: stErr } = await supabase
        .from('stations')
        .upsert(stationData, { onConflict: 'external_id' })
        .select('id')
        .single()

      if (stErr || !station) {
        console.error(`  ❌ Station error [${row['Station Name']}]:`, stErr?.message)
        errors++
        continue
      }

      inserted++

      // ── Compute and upsert score ────────────────────────────────────────────
      const scoreInput = {
        ac_connectors:    stationData.ac_connectors,
        dc_connectors:    stationData.dc_connectors,
        max_kw:           stationData.max_kw,
        open_24h:         true,
        operator:         stationData.operator || '',
        data_age_months:  stationData.data_age_months || 99,
        payment_modes:    2,
      }

      const scoreOutput = computeScore(scoreInput)

      const { error: scErr } = await supabase
        .from('station_scores')
        .upsert({
          station_id:     station.id,
          index:          scoreOutput.index,
          tier:           scoreOutput.tier,
          coverage_score: scoreOutput.coverage_score,
          uptime_score:   scoreOutput.uptime_score,
          confidence:     scoreOutput.confidence,
          score_version:  '1.0',
        }, { onConflict: 'station_id,score_version' })

      if (scErr) {
        console.error(`  ❌ Score error [${row['Station Name']}]:`, scErr.message)
        errors++
        continue
      }

      scored++

      if (scored % 50 === 0) {
        console.log(`  ✓ ${scored} stations seeded...`)
      }

    } catch (err) {
      console.error(`  ❌ Unexpected error:`, err)
      errors++
    }
  }

  console.log(`\n✅ Seeding complete!`)
  console.log(`   Stations inserted/updated: ${inserted}`)
  console.log(`   Scores computed: ${scored}`)
  console.log(`   Errors: ${errors}`)
}

seed().catch(console.error)
