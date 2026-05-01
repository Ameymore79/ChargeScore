'use client'

import { useState, useEffect, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { supabase } from '@/lib/supabase'
import { StationWithScore, Tier, Confidence } from '@/types'
import StationCard from '@/components/ui/StationCard'
import SegmentedControl from '@/components/ui/SegmentedControl'
import FilterSheet from '@/components/ui/FilterSheet'
import AppBar from '@/components/ui/AppBar'
import ScoreChip from '@/components/ui/ScoreChip'

// Dynamic import for map (no SSR)
const MapView = dynamic(() => import('@/components/map/MapView'), {
  ssr: false,
  loading: () => (
    <div className="flex-1 bg-neutral-900 flex items-center justify-center">
      <div className="text-neutral-500 text-sm">Loading map...</div>
    </div>
  ),
})

// Default center: Connaught Place, Delhi
const DEFAULT_CENTER = { lat: 28.6315, lng: 77.2167 }
const DEFAULT_RADIUS = 30

interface Filters {
  dcOnly: boolean
  minConfidence: Confidence
}

export default function HomePage() {
  const [view, setView] = useState<'map' | 'list'>('map')
  const [stations, setStations] = useState<StationWithScore[]>([])
  const [loading, setLoading] = useState(true)
  const [filterOpen, setFilterOpen] = useState(false)
  const [selectedStation, setSelectedStation] = useState<StationWithScore | null>(null)
  const [filters, setFilters] = useState<Filters>({
    dcOnly: false,
    minConfidence: 'LOW',
  })
  const [center] = useState(DEFAULT_CENTER)

  const fetchStations = useCallback(async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase.rpc('get_nearby_stations', {
        center_lat: center.lat,
        center_lng: center.lng,
        radius_km: DEFAULT_RADIUS,
        limit_count: 100,
        dc_only: filters.dcOnly,
        min_confidence: filters.minConfidence,
      })

      if (error) throw error
      setStations(data || [])
    } catch (err) {
      console.error('Failed to fetch stations:', err)
    } finally {
      setLoading(false)
    }
  }, [center, filters])

  useEffect(() => {
    fetchStations()
  }, [fetchStations])

  const areaLabel = 'Near Connaught Place'

  return (
    <div className="flex flex-col h-full bg-neutral-950">
      {/* App Bar */}
      <AppBar
        title={areaLabel}
        subtitle={`${stations.length} stations · ${DEFAULT_RADIUS}km radius`}
        onFilterPress={() => setFilterOpen(true)}
        filterActive={filters.dcOnly || filters.minConfidence !== 'LOW'}
      />

      {/* View Toggle */}
      <div className="px-4 py-2 bg-neutral-950 border-b border-neutral-900">
        <SegmentedControl
          options={[
            { value: 'map', label: 'Map' },
            { value: 'list', label: 'List' },
          ]}
          value={view}
          onChange={(v) => setView(v as 'map' | 'list')}
        />
      </div>

      {/* Content */}
      {view === 'map' ? (
        <div className="flex-1 relative overflow-hidden">
          <MapView
            stations={stations}
            center={center}
            onStationSelect={setSelectedStation}
            selectedStation={selectedStation}
          />

          {/* Bottom sheet — top stations */}
          <div className="absolute bottom-0 inset-x-0 bg-neutral-900/95 backdrop-blur-sm 
                          border-t border-neutral-800 rounded-t-2xl max-h-[45%] overflow-y-auto">
            <div className="drag-handle mt-3" />
            <div className="px-4 pb-2">
              <p className="text-xs text-neutral-500 mb-3 font-medium tracking-wide uppercase">
                Top Rated Nearby
              </p>
              <div className="space-y-2 pb-4">
                {loading ? (
                  <StationListSkeleton count={3} />
                ) : (
                  stations.slice(0, 5).map((station) => (
                    <StationCard
                      key={station.id}
                      station={station}
                      compact
                      href={`/station/${station.id}`}
                    />
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {/* Area summary pill */}
          <div className="px-4 py-3 border-b border-neutral-900">
            <AreaSummaryPill stations={stations} />
          </div>

          {/* Station list */}
          <div className="px-4 py-3 space-y-3 pb-8">
            {loading ? (
              <StationListSkeleton count={8} />
            ) : stations.length === 0 ? (
              <EmptyState />
            ) : (
              stations.map((station) => (
                <StationCard
                  key={station.id}
                  station={station}
                  href={`/station/${station.id}`}
                />
              ))
            )}
          </div>
        </div>
      )}

      {/* Filter Sheet */}
      <FilterSheet
        open={filterOpen}
        filters={filters}
        onClose={() => setFilterOpen(false)}
        onApply={(newFilters) => {
          setFilters(newFilters)
          setFilterOpen(false)
        }}
      />
    </div>
  )
}

function AreaSummaryPill({ stations }: { stations: StationWithScore[] }) {
  if (stations.length === 0) return null
  const avg = Math.round(stations.reduce((s, st) => s + st.score_index, 0) / stations.length)
  const dcCount = stations.filter((s) => s.dc_connectors > 0).length

  return (
    <div className="flex items-center gap-3 text-sm">
      <div className="flex items-center gap-1.5">
        <span className="text-neutral-400">Avg score</span>
        <span className="font-bold text-white">{avg}/100</span>
      </div>
      <div className="w-px h-4 bg-neutral-800" />
      <div className="flex items-center gap-1.5">
        <span className="text-neutral-400">DC capable</span>
        <span className="font-bold text-white">{dcCount}</span>
      </div>
      <div className="w-px h-4 bg-neutral-800" />
      <div className="flex items-center gap-1.5">
        <span className="text-neutral-400">Total</span>
        <span className="font-bold text-white">{stations.length}</span>
      </div>
    </div>
  )
}

function StationListSkeleton({ count }: { count: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 animate-pulse">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="h-4 bg-neutral-800 rounded w-3/4 mb-2" />
              <div className="h-3 bg-neutral-800 rounded w-1/2" />
            </div>
            <div className="h-8 w-20 bg-neutral-800 rounded-xl" />
          </div>
        </div>
      ))}
    </>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-4xl mb-4">⚡</div>
      <p className="text-neutral-400 text-sm">No stations match your filters.</p>
      <p className="text-neutral-600 text-xs mt-1">Try relaxing your filter settings.</p>
    </div>
  )
}
