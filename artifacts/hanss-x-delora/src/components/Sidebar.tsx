import { useState } from 'react'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useAccount } from 'wagmi'
import { DashboardIcon, SwapIcon, BridgeIcon, QuoteIcon, HistoryIcon, SettingsIcon, SunIcon, MoonIcon } from './Icons'
import { TokenLogo } from './TokenLogo'

interface NavItem {
  id: string
  label: string
  icon: (active: boolean) => JSX.Element
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: (a) => <DashboardIcon active={a} size={18} /> },
  { id: 'swap', label: 'Swap', icon: (a) => <SwapIcon active={a} size={18} /> },
  { id: 'bridge', label: 'Bridge', icon: (a) => <BridgeIcon active={a} size={18} /> },
  { id: 'quote', label: 'Quote Checker', icon: (a) => <QuoteIcon active={a} size={18} /> },
  { id: 'history', label: 'History', icon: (a) => <HistoryIcon active={a} size={18} /> },
  { id: 'settings', label: 'Settings', icon: (a) => <SettingsIcon active={a} size={18} /> },
]

interface SidebarProps {
  activePage: string
  onNavigate: (page: string) => void
  isDark: boolean
  onToggleTheme: () => void
  balances?: { symbol: string; balance: string; logoURI?: string; chainName?: string }[]
  balancesLoading?: boolean
}

export function Sidebar({ activePage, onNavigate, isDark, onToggleTheme, balances, balancesLoading }: SidebarProps) {
  const [assetsOpen, setAssetsOpen] = useState(true)
  const { isConnected } = useAccount()

  return (
    <aside
      className="hidden md:flex flex-col h-screen fixed left-0 top-0 z-30 w-[240px] shrink-0"
      style={{ background: 'var(--sidebar-bg)', borderRight: '1px solid var(--sidebar-border)' }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2 px-5 py-6">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg" style={{ background: '#7f77dd' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M4 6 L12 4 L20 6 L20 12 C20 17 12 21 12 21 C12 21 4 17 4 12 Z" stroke="white" strokeWidth="1.5" fill="none"/>
            <path d="M8 12 L11 15 L16 9" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div>
          <div className="font-semibold text-sm leading-tight" style={{ color: 'var(--foreground)' }}>
            Hanss <span style={{ color: '#7f77dd' }}>X</span> Delora
          </div>
          <div className="font-mono text-[10px] leading-tight" style={{ color: '#6b6b8a' }}>
            powered by delora
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto scrollbar-thin">
        {NAV_ITEMS.map(item => {
          const active = activePage === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left"
              style={{
                color: active ? '#7f77dd' : '#6b6b8a',
                background: active ? 'rgba(127,119,221,0.1)' : 'transparent',
              }}
            >
              {item.icon(active)}
              {item.label}
              {active && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full" style={{ background: '#7f77dd' }} />
              )}
            </button>
          )
        })}

        {/* Assets */}
        {isConnected && (
          <div className="mt-4">
            <button
              onClick={() => setAssetsOpen(v => !v)}
              className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold uppercase tracking-wider"
              style={{ color: '#6b6b8a' }}
            >
              <span>Assets</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" style={{ transform: assetsOpen ? 'rotate(180deg)' : '', transition: 'transform 0.2s' }}>
                <path d="M6 9 L12 15 L18 9" stroke="#6b6b8a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            {assetsOpen && (
              <div className="space-y-0.5 mt-1">
                {balancesLoading ? (
                  <div className="px-3 py-2 text-xs" style={{ color: '#6b6b8a' }}>Loading...</div>
                ) : balances && balances.length > 0 ? (
                  balances.slice(0, 8).map((b, i) => (
                    <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: 'rgba(127,119,221,0.04)' }}>
                      <TokenLogo symbol={b.symbol} logoURI={b.logoURI} size={22} />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium truncate" style={{ color: 'var(--foreground)' }}>{b.symbol}</div>
                        {b.chainName && <div className="text-[10px] truncate" style={{ color: '#6b6b8a' }}>{b.chainName}</div>}
                      </div>
                      <div className="text-xs font-mono" style={{ color: '#6b6b8a' }}>
                        {parseFloat(b.balance).toFixed(4)}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="px-3 py-2 text-xs" style={{ color: '#6b6b8a' }}>No assets found</div>
                )}
              </div>
            )}
          </div>
        )}
      </nav>

      {/* Bottom */}
      <div className="p-4 border-t space-y-3" style={{ borderColor: 'var(--sidebar-border)' }}>
        <ConnectButton
          chainStatus="icon"
          accountStatus="avatar"
          showBalance={false}
        />
        <button
          onClick={onToggleTheme}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all hover:opacity-80"
          style={{ background: 'var(--input-bg)', color: 'var(--muted-foreground)', border: '1px solid var(--border)' }}
        >
          {isDark ? <SunIcon size={14} /> : <MoonIcon size={14} />}
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </button>
      </div>
    </aside>
  )
}
