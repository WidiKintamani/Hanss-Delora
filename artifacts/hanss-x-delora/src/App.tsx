import { useState, useEffect } from 'react'
import { useChainId } from 'wagmi'
import { Sidebar } from './components/Sidebar'
import { MobileNav } from './components/MobileNav'
import { MobileHeader } from './components/MobileHeader'
import { DisclaimerModal } from './components/DisclaimerModal'
import { DashboardPage } from './pages/DashboardPage'
import { SwapPage } from './pages/SwapPage'
import { BridgePage } from './pages/BridgePage'
import { QuotePage } from './pages/QuotePage'
import { HistoryPage } from './pages/HistoryPage'
import { SettingsPage } from './pages/SettingsPage'
import { fetchChains } from './services/delora'

interface AppProps {
  isDark: boolean
  setIsDark: (v: boolean) => void
}

export default function App({ isDark, setIsDark }: AppProps) {
  const [page, setPage] = useState('dashboard')
  const [slippage, setSlippage] = useState(() => {
    const saved = localStorage.getItem('hanss-slippage')
    return saved ? parseFloat(saved) : 0.005
  })
  const [chainName, setChainName] = useState('')
  const chainId = useChainId()

  useEffect(() => {
    fetchChains().then(chains => {
      const c = chains.find(ch => ch.id === chainId)
      if (c) setChainName(c.name)
    })
  }, [chainId])

  const handleSlippageChange = (v: number) => {
    setSlippage(v)
    localStorage.setItem('hanss-slippage', String(v))
  }

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <DashboardPage chainName={chainName} />
      case 'swap': return <SwapPage slippage={slippage} />
      case 'bridge': return <BridgePage slippage={slippage} />
      case 'quote': return <QuotePage />
      case 'history': return <HistoryPage />
      case 'settings': return <SettingsPage isDark={isDark} onToggleTheme={() => setIsDark(!isDark)} slippage={slippage} onSlippageChange={handleSlippageChange} />
      default: return <DashboardPage chainName={chainName} />
    }
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--background)' }}>
      <DisclaimerModal />

      {/* Desktop sidebar */}
      <Sidebar
        activePage={page}
        onNavigate={setPage}
        isDark={isDark}
        onToggleTheme={() => setIsDark(!isDark)}
      />

      {/* Mobile header */}
      <MobileHeader isDark={isDark} onToggleTheme={() => setIsDark(!isDark)} />

      {/* Main content */}
      <main
        className="md:ml-[240px] min-h-screen px-4 md:px-8 py-6 pb-20 md:pb-8"
        style={{ paddingTop: 'calc(56px + 24px)' }}
      >
        <div className="max-w-6xl mx-auto" style={{ paddingTop: '0' }}>
          {/* Override padding top for desktop */}
          <style>{`@media (min-width: 768px) { main { padding-top: 24px !important; } }`}</style>
          {renderPage()}
        </div>
      </main>

      {/* Mobile bottom nav */}
      <MobileNav activePage={page} onNavigate={setPage} />
    </div>
  )
}
