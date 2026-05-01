'use client'

import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { LatLngExpression } from 'leaflet'
import L from 'leaflet'
import { StationWithScore } from '@/types'
import 'leaflet/dist/leaflet.css'

interface MapViewProps {
  stations: StationWithScore[]
  center: { lat: number; lng: number }
  onStationSelect?: (station: StationWithScore) => void
  selectedStation?: StationWithScore | null
}

const getTierColor = (tier: string) => {
  const colors: Record<string, string> = {
    TRUSTED: '#10b981',
    RELIABLE: '#22c55e',
    MIXED: '#eab308',
    RISKY: '#f97316',
    UNCLEAR: '#ef4444',
  }
  return colors[tier] || '#6b7280'
}

export default function MapView({
  stations,
  center,
  onStationSelect,
  selectedStation,
}: MapViewProps) {
  const mapRef = useRef(null)

  useEffect(() => {
    // Fix for Leaflet marker icons in Next.js
    delete (L.Icon.Default.prototype as any)._getIconUrl
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    })
  }, [])

  const createMarkerIcon = (tier: string, isSelected: boolean) => {
    const color = getTierColor(tier)
    const html = `
      <div style="
        width: ${isSelected ? '36px' : '28px'};
        height: ${isSelected ? '36px' : '28px'};
        background-color: ${color};
        border: 3px solid white;
        border-radius: 50%;
        box-shadow: 0 2px 8px rgba(0,0,0,0.4);
        transition: all 0.2s;
      "></div>
    `
    return L.divIcon({
      html,
      className: 'charger-marker',
      iconSize: [isSelected ? 36 : 28, isSelected ? 36 : 28],
    })
  }

  return (
    <MapContainer
      center={[center.lat, center.lng] as LatLngExpression}
      zoom={13}
      scrollWheelZoom={true}
      className="w-full h-full"
      ref={mapRef}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; OpenStreetMap contributors'
      />
      {stations.map((station) => (
        <Marker
          key={station.id}
          position={[station.lat, station.lng]}
          icon={createMarkerIcon(station.tier, selectedStation?.id === station.id)}
          eventHandlers={{
            click: () => onStationSelect?.(station),
          }}
        >
          <Popup>
            <div className="text-sm">
              <p className="font-bold">{station.name}</p>
              <p className="text-xs text-gray-600">{station.operator}</p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
