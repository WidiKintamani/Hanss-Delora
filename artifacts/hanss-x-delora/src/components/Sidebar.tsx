import { useState } from 'react'
import { useAccount } from 'wagmi'
import { DashboardIcon, SwapIcon, BridgeIcon, QuoteIcon, HistoryIcon, SettingsIcon } from './Icons'
import { TokenLogo } from './TokenLogo'

interface NavItem {
  id: string
  label: string
  icon: (active: boolean) => React.ReactNode
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: (a) => <DashboardIcon active={a} size={20} /> },
  { id: 'swap', label: 'Swap', icon: (a) => <SwapIcon active={a} size={20} /> },
  { id: 'bridge', label: 'Bridge', icon: (a) => <BridgeIcon active={a} size={20} /> },
  { id: 'quote', label: 'Quote Checker', icon: (a) => <QuoteIcon active={a} size={20} /> },
  { id: 'history', label: 'History', icon: (a) => <HistoryIcon active={a} size={20} /> },
  { id: 'settings', label: 'Settings', icon: (a) => <SettingsIcon active={a} size={20} /> },
]

interface SidebarProps {
  activePage: string
  onNavigate: (page: string) => void
  balances?: { symbol: string; balance: string; logoURI?: string; chainName?: string }[]
  balancesLoading?: boolean
  isOpen?: boolean
  onClose?: () => void
}

export function Sidebar({ activePage, onNavigate, balances, balancesLoading, isOpen, onClose }: SidebarProps) {
  const [assetsOpen, setAssetsOpen] = useState(true)
  const { isConnected } = useAccount()

  return (
    <>
      {/* Mobile Backdrop Overlay - strictly glassmorphism backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden transition-all"
          onClick={onClose}
        />
      )}

      {/* Actual Sidebar Window */}
      <aside
        className={`fixed left-0 z-50 flex flex-col w-[240px] shrink-0 transform transition-transform duration-300 ease-in-out shadow-xl ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}
        style={{ top: '64px', height: 'calc(100vh - 64px)', background: 'var(--sidebar-bg)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderRight: '1px solid var(--sidebar-border)' }}
      >
      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-thin">
        {NAV_ITEMS.map((item, i) => {
          const active = activePage === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-[15px] font-medium text-left"
              style={{
                color: active ? '#7f77dd' : 'var(--text-secondary)',
                background: active ? 'rgba(127,119,221,0.1)' : 'transparent',
              }}
            >
              {item.icon(active)}
              {item.label}
            </button>
          )
        })}

        {/* Assets */}
        {isConnected && (
          <div className="mt-6">
            <button
              onClick={() => setAssetsOpen(v => !v)}
              className="w-full flex items-center justify-between px-3 py-2 text-[13px] font-bold uppercase tracking-wider transition-opacity hover:opacity-80"
              style={{ color: 'var(--text-secondary)' }}
            >
              <span>Assets</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ transform: assetsOpen ? 'rotate(180deg)' : '', transition: 'transform 0.2s' }}>
                <path d="M6 9 L12 15 L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            {assetsOpen && (
              <div className="space-y-1 mt-2">
                {balancesLoading ? (
                  <div className="px-3 py-2 text-[14px]" style={{ color: 'var(--text-secondary)' }}>Loading...</div>
                ) : balances && balances.length > 0 ? (
                  balances.slice(0, 8).map((b, i) => (
                    <div key={i} className="flex items-center gap-3 px-3 py-2 rounded-lg" style={{ background: 'rgba(127,119,221,0.04)' }}>
                      <TokenLogo symbol={b.symbol} logoURI={b.logoURI} size={24} />
                      <div className="flex-1 min-w-0">
                        <div className="text-[14px] font-medium truncate" style={{ color: 'var(--foreground)' }}>{b.symbol}</div>
                        {b.chainName && <div className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>{b.chainName}</div>}
                      </div>
                      <div className="text-[14px] font-mono" style={{ color: 'var(--text-secondary)' }}>
                        {parseFloat(b.balance).toFixed(4)}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="px-3 py-2 text-[14px]" style={{ color: 'var(--text-secondary)' }}>No assets found</div>
                )}
              </div>
            )}
          </div>
        )}
      </nav>
    </aside>
    </>
  )
}
