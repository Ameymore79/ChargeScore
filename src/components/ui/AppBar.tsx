interface AppBarProps {
  title: string
  subtitle?: string
  onFilterPress?: () => void
  filterActive?: boolean
}

export default function AppBar({
  title,
  subtitle,
  onFilterPress,
  filterActive,
}: AppBarProps) {
  return (
    <div className="bg-neutral-950 border-b border-neutral-900 px-4 py-3 flex items-center justify-between">
      <div className="flex-1">
        <h1 className="text-base font-bold text-white">{title}</h1>
        {subtitle && <p className="text-xs text-neutral-500">{subtitle}</p>}
      </div>
      {onFilterPress && (
        <button
          onClick={onFilterPress}
          className={`ml-4 p-2 rounded-lg transition-colors ${
            filterActive
              ? 'bg-emerald-500/20 text-emerald-400'
              : 'bg-neutral-900 text-neutral-500 active:bg-neutral-800'
          }`}
          aria-label="Open filters"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M3 3a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-.293.707L13 9.414V17a1 1 0 01-1.447.894l-4-2A1 1 0 007 15V9.414L3.293 5.707A1 1 0 013 5V3z"
            />
          </svg>
        </button>
      )}
    </div>
  )
}
