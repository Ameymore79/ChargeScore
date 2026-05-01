'use client'

import { Confidence } from '@/types'

interface Filters {
  dcOnly: boolean
  minConfidence: Confidence
}

interface FilterSheetProps {
  open: boolean
  filters: Filters
  onClose: () => void
  onApply: (filters: Filters) => void
}

export default function FilterSheet({ open, filters, onClose, onApply }: FilterSheetProps) {
  if (!open) return null

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="bottom-sheet z-50 px-4 py-4">
        <div className="drag-handle" />
        <h2 className="text-base font-bold text-white mb-4">Filters</h2>

        <div className="space-y-4 mb-6">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.dcOnly}
              onChange={(e) => {
                onApply({ ...filters, dcOnly: e.target.checked })
              }}
              className="w-4 h-4 rounded border-neutral-700 text-emerald-500"
            />
            <span className="text-sm text-neutral-200">DC Fast Charging Only</span>
          </label>

          <div>
            <p className="text-sm font-medium text-neutral-200 mb-2">Confidence Level</p>
            <div className="space-y-2">
              {(['LOW', 'MEDIUM', 'HIGH'] as Confidence[]).map((level) => (
                <label key={level} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="confidence"
                    checked={filters.minConfidence === level}
                    onChange={() => {
                      onApply({ ...filters, minConfidence: level })
                    }}
                    className="w-4 h-4 border-neutral-700 text-emerald-500"
                  />
                  <span className="text-sm text-neutral-200">{level}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 
                     font-medium rounded-xl active:bg-emerald-500/30 transition-colors"
        >
          Apply Filters
        </button>
      </div>
    </>
  )
}
