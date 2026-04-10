import { DashboardIcon, SwapIcon, BridgeIcon, HistoryIcon, SettingsIcon } from './Icons'

interface MobileNavProps {
  activePage: string
  onNavigate: (page: string) => void
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Home', icon: (a: boolean) => <DashboardIcon active={a} size={20} /> },
  { id: 'swap', label: 'Swap', icon: (a: boolean) => <SwapIcon active={a} size={20} /> },
  { id: 'bridge', label: 'Bridge', icon: (a: boolean) => <BridgeIcon active={a} size={20} /> },
  { id: 'history', label: 'History', icon: (a: boolean) => <HistoryIcon active={a} size={20} /> },
  { id: 'settings', label: 'Settings', icon: (a: boolean) => <SettingsIcon active={a} size={20} /> },
]

export function MobileNav({ activePage, onNavigate }: MobileNavProps) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden flex items-center"
      style={{ height: '60px', background: 'var(--card)', borderTop: '1px solid var(--border)', paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {NAV_ITEMS.map(item => {
        const active = activePage === item.id
        return (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className="flex-1 flex flex-col items-center justify-center gap-1 h-full transition-all"
            style={{ color: active ? '#a09af0' : '#6b6b8a' }}
          >
            {item.icon(active)}
            <span className="text-[10px] font-medium">{item.label}</span>
            {active && (
              <span className="absolute bottom-1 w-1 h-1 rounded-full" style={{ background: '#a09af0' }} />
            )}
          </button>
        )
      })}
    </nav>
  )
}
